import { prospects, actionHistory } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import * as schema from '../../drizzle/schema';

type Db = MySql2Database<typeof schema>;

export async function createOrUpdateProspect(
  db: Db,
  email: string,
  data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    company?: string;
    industry?: string;
    source: string;
    status?: string;
  }
): Promise<number> {
  const existingProspect = await db.query.prospects.findFirst({
    where: eq(prospects.email, email),
  });

  let prospectId: number;

  if (existingProspect) {
    prospectId = existingProspect.id;
    // Update existing prospect
    await db
      .update(prospects)
      .set({ updatedAt: new Date() })
      .where(eq(prospects.id, existingProspect.id));
  } else {
    // Create new prospect
    const result = await db.insert(prospects).values({
      email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      company: data.company,
      industry: data.industry,
      source: data.source,
      status: data.status || 'prospect',
    });
    prospectId = (result as any)[0] as unknown as number;
  }

  return prospectId;
}

export async function logAction(
  db: Db,
  prospectId: number,
  actionType: string,
  details: Record<string, any>,
  teamsLink?: string
): Promise<void> {
  await db.insert(actionHistory).values({
    prospectId,
    actionType,
    details: JSON.stringify(details),
    teamsLink,
  });
}
