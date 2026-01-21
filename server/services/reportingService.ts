import { getDb } from '../db/client';
import { masterclasses, masterclassSessions, masterclassRegistrations, stripePayments, ebookDownloads, ebooks } from '../../drizzle/schema';
import { eq, and, gte, lte, count, sql, desc } from 'drizzle-orm';
import { sendNotificationEmail, EMAIL_FOOTER } from '../email';

// Interface pour les données du rapport
export interface MonthlyReportData {
  period: {
    startDate: Date;
    endDate: Date;
    month: string;
    year: number;
  };
  revenue: {
    total: number;
    byType: {
      masterclass: number;
      appointment: number;
      ebook: number;
      other: number;
    };
  };
  masterclasses: {
    total: number;
    details: Array<{
      id: number;
      title: string;
      date: Date;
      registrations: number;
      revenue: number;
    }>;
  };
  ebooks: {
    totalDownloads: number;
    bySource: {
      email: number;
      instagram: number;
      whatsapp: number;
      direct: number;
      other: number;
    };
    details: Array<{
      id: number;
      title: string;
      downloads: number;
    }>;
  };
}

/**
 * Génère les données du rapport pour une période donnée
 */
export async function generateReportData(startDate: Date, endDate: Date): Promise<MonthlyReportData> {
  const db = await getDb();

  // Période
  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  
  const period = {
    startDate,
    endDate,
    month: monthNames[startDate.getMonth()],
    year: startDate.getFullYear(),
  };

  // ===== REVENUS =====
  // Revenu total
  const totalRevenueResult = await db
    .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
    .from(stripePayments)
    .where(and(
      gte(stripePayments.createdAt, startDate),
      lte(stripePayments.createdAt, endDate),
      eq(stripePayments.status, 'completed')
    ));
  const totalRevenue = parseFloat(totalRevenueResult[0]?.total || '0');

  // Revenu par type (le type est stocké dans le champ metadata en JSON)
  const masterclassRevenueResult = await db
    .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
    .from(stripePayments)
    .where(and(
      gte(stripePayments.createdAt, startDate),
      lte(stripePayments.createdAt, endDate),
      eq(stripePayments.status, 'completed'),
      sql`JSON_EXTRACT(metadata, '$.type') = 'masterclass'`
    ));
  const masterclassRevenue = parseFloat(masterclassRevenueResult[0]?.total || '0');

  const appointmentRevenueResult = await db
    .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
    .from(stripePayments)
    .where(and(
      gte(stripePayments.createdAt, startDate),
      lte(stripePayments.createdAt, endDate),
      eq(stripePayments.status, 'completed'),
      sql`JSON_EXTRACT(metadata, '$.type') = 'appointment'`
    ));
  const appointmentRevenue = parseFloat(appointmentRevenueResult[0]?.total || '0');

  const ebookRevenueResult = await db
    .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
    .from(stripePayments)
    .where(and(
      gte(stripePayments.createdAt, startDate),
      lte(stripePayments.createdAt, endDate),
      eq(stripePayments.status, 'completed'),
      sql`JSON_EXTRACT(metadata, '$.type') = 'ebook'`
    ));
  const ebookRevenue = parseFloat(ebookRevenueResult[0]?.total || '0');

  const otherRevenue = totalRevenue - masterclassRevenue - appointmentRevenue - ebookRevenue;

  // ===== MASTERCLASSES =====
  const sessionsInPeriod = await db.query.masterclassSessions.findMany({
    where: and(
      gte(masterclassSessions.startAtUtc, startDate),
      lte(masterclassSessions.startAtUtc, endDate)
    ),
    with: { masterclass: true },
    orderBy: desc(masterclassSessions.startAtUtc),
  });

  const masterclassDetails = await Promise.all(
    sessionsInPeriod.map(async (session) => {
      const registrationCount = await db
        .select({ count: count() })
        .from(masterclassRegistrations)
        .where(eq(masterclassRegistrations.sessionId, session.id));

      const mcRevenue = await db
        .select({ total: sql<string>`COALESCE(SUM(amount), 0)` })
        .from(stripePayments)
        .where(and(
          eq(stripePayments.status, 'completed'),
          sql`JSON_EXTRACT(metadata, '$.type') = 'masterclass'`,
          sql`JSON_EXTRACT(metadata, '$.sessionId') = ${session.id}`
        ));

      return {
        id: session.masterclass.id,
        title: session.masterclass.title,
        date: new Date(session.startAtUtc),
        registrations: registrationCount[0]?.count || 0,
        revenue: parseFloat(mcRevenue[0]?.total || '0'),
      };
    })
  );

  // ===== EBOOKS =====
  // Téléchargements totaux
  const totalDownloadsResult = await db
    .select({ count: count() })
    .from(ebookDownloads)
    .where(and(
      gte(ebookDownloads.createdAt, startDate),
      lte(ebookDownloads.createdAt, endDate)
    ));
  const totalDownloads = totalDownloadsResult[0]?.count || 0;

  // Téléchargements par source
  const downloadsBySource = {
    email: 0,
    instagram: 0,
    whatsapp: 0,
    direct: 0,
    other: 0,
  };

  const sourceResults = await db
    .select({ 
      source: ebookDownloads.source, 
      count: count() 
    })
    .from(ebookDownloads)
    .where(and(
      gte(ebookDownloads.createdAt, startDate),
      lte(ebookDownloads.createdAt, endDate)
    ))
    .groupBy(ebookDownloads.source);

  for (const result of sourceResults) {
    const source = (result.source || 'direct').toLowerCase();
    if (source === 'instagram') {
      downloadsBySource.instagram = result.count;
    } else if (source === 'whatsapp') {
      downloadsBySource.whatsapp = result.count;
    } else if (source === 'direct' || source === 'website') {
      downloadsBySource.direct += result.count;
    } else if (source.includes('@') || source === 'email') {
      downloadsBySource.email += result.count;
    } else {
      downloadsBySource.other += result.count;
    }
  }

  // Détails par ebook
  const allEbooks = await db.query.ebooks.findMany();
  const ebookDetails = await Promise.all(
    allEbooks.map(async (ebook) => {
      const downloadCount = await db
        .select({ count: count() })
        .from(ebookDownloads)
        .where(and(
          gte(ebookDownloads.createdAt, startDate),
          lte(ebookDownloads.createdAt, endDate)
        ));

      return {
        id: ebook.id,
        title: ebook.title,
        downloads: downloadCount[0]?.count || 0,
      };
    })
  );

  return {
    period,
    revenue: {
      total: totalRevenue,
      byType: {
        masterclass: masterclassRevenue,
        appointment: appointmentRevenue,
        ebook: ebookRevenue,
        other: otherRevenue,
      },
    },
    masterclasses: {
      total: masterclassesInPeriod.length,
      details: masterclassDetails,
    },
    ebooks: {
      totalDownloads,
      bySource: downloadsBySource,
      details: ebookDetails,
    },
  };
}

/**
 * Génère le rapport du mois précédent
 */
export async function generatePreviousMonthReport(): Promise<MonthlyReportData> {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  
  return generateReportData(startDate, endDate);
}

/**
 * Génère le HTML du rapport
 */
export function generateReportHtml(data: MonthlyReportData): string {
  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);

  const formatDate = (date: Date) =>
    date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Rapport Mensuel - ${data.period.month} ${data.period.year}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
      <div style="max-width: 700px; margin: 0 auto; background-color: white;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #004c85 0%, #00c4ea 100%); padding: 40px 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
            📊 Rapport Mensuel
          </h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 18px;">
            ${data.period.month} ${data.period.year}
          </p>
          <p style="color: rgba(255,255,255,0.7); margin: 5px 0 0; font-size: 14px;">
            Du ${formatDate(data.period.startDate)} au ${formatDate(data.period.endDate)}
          </p>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">
          
          <!-- Revenue Summary -->
          <div style="background: #e8f5e9; border-radius: 12px; padding: 25px; margin-bottom: 25px;">
            <h2 style="color: #2e7d32; margin: 0 0 20px; font-size: 20px;">💰 Revenus</h2>
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="font-size: 36px; font-weight: 700; color: #2e7d32;">${formatCurrency(data.revenue.total)}</span>
              <p style="color: #666; margin: 5px 0 0; font-size: 14px;">Revenu total du mois</p>
            </div>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #333;">Masterclass</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${formatCurrency(data.revenue.byType.masterclass)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #333;">Rendez-vous</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${formatCurrency(data.revenue.byType.appointment)}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #333;">Ebooks</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${formatCurrency(data.revenue.byType.ebook)}</td>
              </tr>
              ${data.revenue.byType.other > 0 ? `
              <tr>
                <td style="padding: 8px 0; color: #333;">Autres</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${formatCurrency(data.revenue.byType.other)}</td>
              </tr>
              ` : ''}
            </table>
          </div>

          <!-- Masterclasses -->
          <div style="background: #e3f2fd; border-radius: 12px; padding: 25px; margin-bottom: 25px;">
            <h2 style="color: #1565c0; margin: 0 0 20px; font-size: 20px;">🎓 Masterclasses (${data.masterclasses.total})</h2>
            ${data.masterclasses.details.length > 0 ? `
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="border-bottom: 2px solid #90caf9;">
                  <th style="padding: 10px 5px; text-align: left; color: #1565c0; font-size: 12px;">Titre</th>
                  <th style="padding: 10px 5px; text-align: center; color: #1565c0; font-size: 12px;">Date</th>
                  <th style="padding: 10px 5px; text-align: center; color: #1565c0; font-size: 12px;">Inscrits</th>
                  <th style="padding: 10px 5px; text-align: right; color: #1565c0; font-size: 12px;">Revenu</th>
                </tr>
              </thead>
              <tbody>
                ${data.masterclasses.details.map(mc => `
                <tr style="border-bottom: 1px solid #e3f2fd;">
                  <td style="padding: 10px 5px; color: #333; font-size: 13px;">${mc.title.substring(0, 40)}${mc.title.length > 40 ? '...' : ''}</td>
                  <td style="padding: 10px 5px; text-align: center; color: #666; font-size: 13px;">${formatDate(mc.date)}</td>
                  <td style="padding: 10px 5px; text-align: center; font-weight: 600; color: #1565c0; font-size: 13px;">${mc.registrations}</td>
                  <td style="padding: 10px 5px; text-align: right; font-weight: 600; color: #333; font-size: 13px;">${formatCurrency(mc.revenue)}</td>
                </tr>
                `).join('')}
              </tbody>
            </table>
            ` : '<p style="color: #666; text-align: center;">Aucune masterclass ce mois-ci</p>'}
          </div>

          <!-- Ebooks -->
          <div style="background: #fff3e0; border-radius: 12px; padding: 25px; margin-bottom: 25px;">
            <h2 style="color: #e65100; margin: 0 0 20px; font-size: 20px;">📚 Téléchargements Ebooks</h2>
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="font-size: 36px; font-weight: 700; color: #e65100;">${data.ebooks.totalDownloads}</span>
              <p style="color: #666; margin: 5px 0 0; font-size: 14px;">Téléchargements totaux</p>
            </div>
            <h3 style="color: #e65100; margin: 20px 0 10px; font-size: 16px;">Répartition par source</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #333;">📧 Email (site)</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${data.ebooks.bySource.email + data.ebooks.bySource.direct}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #333;">📸 Instagram</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${data.ebooks.bySource.instagram}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #333;">💬 WhatsApp</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${data.ebooks.bySource.whatsapp}</td>
              </tr>
              ${data.ebooks.bySource.other > 0 ? `
              <tr>
                <td style="padding: 8px 0; color: #333;">🔗 Autres</td>
                <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #333;">${data.ebooks.bySource.other}</td>
              </tr>
              ` : ''}
            </table>
          </div>

        </div>

        ${EMAIL_FOOTER}
      </div>
    </body>
    </html>
  `;
}

/**
 * Génère et envoie le rapport mensuel par email
 */
export async function sendMonthlyReport(): Promise<void> {
  console.log('📊 Generating monthly report...');
  
  try {
    const reportData = await generatePreviousMonthReport();
    const html = generateReportHtml(reportData);
    
    const subject = `📊 Rapport Mensuel - ${reportData.period.month} ${reportData.period.year}`;
    const text = `Rapport mensuel High Level Business - ${reportData.period.month} ${reportData.period.year}`;
    
    await sendNotificationEmail(subject, text, html);
    
    console.log('✅ Monthly report sent successfully');
  } catch (error) {
    console.error('❌ Failed to send monthly report:', error);
    throw error;
  }
}

/**
 * Génère un export CSV du rapport
 */
export function generateReportCSV(data: MonthlyReportData): string {
  const lines: string[] = [];
  
  // Header
  lines.push(`Rapport High Level Business - ${data.period.month} ${data.period.year}`);
  lines.push(`Période: ${data.period.startDate.toISOString().split('T')[0]} - ${data.period.endDate.toISOString().split('T')[0]}`);
  lines.push('');
  
  // Revenus
  lines.push('=== REVENUS ===');
  lines.push(`Total,${data.revenue.total}`);
  lines.push(`Masterclass,${data.revenue.byType.masterclass}`);
  lines.push(`Rendez-vous,${data.revenue.byType.appointment}`);
  lines.push(`Ebooks,${data.revenue.byType.ebook}`);
  lines.push(`Autres,${data.revenue.byType.other}`);
  lines.push('');
  
  // Masterclasses
  lines.push('=== MASTERCLASSES ===');
  lines.push('Titre,Date,Inscrits,Revenu');
  for (const mc of data.masterclasses.details) {
    lines.push(`"${mc.title}",${mc.date.toISOString().split('T')[0]},${mc.registrations},${mc.revenue}`);
  }
  lines.push('');
  
  // Ebooks
  lines.push('=== TELECHARGEMENTS EBOOKS ===');
  lines.push(`Total,${data.ebooks.totalDownloads}`);
  lines.push(`Email/Site,${data.ebooks.bySource.email + data.ebooks.bySource.direct}`);
  lines.push(`Instagram,${data.ebooks.bySource.instagram}`);
  lines.push(`WhatsApp,${data.ebooks.bySource.whatsapp}`);
  lines.push(`Autres,${data.ebooks.bySource.other}`);
  
  return lines.join('\n');
}
