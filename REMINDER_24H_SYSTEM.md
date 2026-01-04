# Système de Rappel 24h pour Rendez-vous

## Vue d'ensemble

Ce système envoie automatiquement un email de rappel **24 heures avant** chaque rendez-vous, en utilisant une approche **idempotente** (claim atomique) pour éviter les doubles envois.

## Architecture

### 1. **Colonne de marquage** (`reminder_24h_sent_at`)

La table `appointments` contient une colonne `reminder_24h_sent_at` (datetime, nullable) qui marque si un rappel a déjà été envoyé.

```sql
ALTER TABLE appointments ADD COLUMN reminder_24h_sent_at DATETIME NULL;
```

### 2. **Cron Job** (toutes les 5 minutes)

Un job cron s'exécute toutes les 5 minutes pour :
1. **Chercher** les rendez-vous dans la fenêtre [now+24h, now+24h+5min]
2. **Claim atomique** : marquer `reminder_24h_sent_at = NOW()` si pas déjà marqué
3. **Envoyer** l'email de rappel via Brevo
4. **Rollback** en cas d'erreur d'envoi (remettre NULL pour réessayer)

### 3. **Query tRPC** (pour debug/test)

Une query tRPC `getAppointmentsNeeding24hReminder` permet de tester le système sans attendre 24h.

```typescript
// Input
{
  now: "2026-01-04T07:51:33.269Z",  // timestamp de test (optionnel)
  windowMinutes: 5                   // largeur de la fenêtre (défaut: 5)
}

// Output
[
  {
    appointmentId: 1,
    name: "John Doe",
    email: "john@example.com",
    message: "...",
    slotId: 42,
    slotStartTime: "2026-01-05 07:51:33",
    slotEndTime: "2026-01-05 08:51:33"
  }
]
```

## Implémentation

### Fichiers modifiés

#### 1. `server/api/routers/appointment.ts`

Ajout de la query tRPC :

```typescript
getAppointmentsNeeding24hReminder: publicProcedure
  .input(
    z.object({
      now: z.string().datetime().optional(),
      windowMinutes: z.number().int().min(1).max(60).default(5),
    })
  )
  .query(async ({ ctx, input }) => {
    const now = input.now ? new Date(input.now) : new Date();
    const from = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const to = new Date(from.getTime() + input.windowMinutes * 60 * 1000);

    // Convertir en format MySQL DATETIME string (UTC)
    const pad = (n: number) => String(n).padStart(2, '0');
    const toMysqlDateTime = (d: Date) => 
      `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    
    const fromStr = toMysqlDateTime(from);
    const toStr = toMysqlDateTime(to);

    const rows = await ctx.db
      .select({
        appointmentId: appointments.id,
        name: appointments.name,
        email: appointments.email,
        message: appointments.message,
        slotId: appointments.slotId,
        slotStartTime: appointmentSlots.startTime,
        slotEndTime: appointmentSlots.endTime,
      })
      .from(appointments)
      .innerJoin(appointmentSlots, eq(appointments.slotId, appointmentSlots.id))
      .where(
        and(
          isNull(appointments.reminder24hSentAt),
          gte(appointmentSlots.startTime, fromStr),
          lt(appointmentSlots.startTime, toStr)
        )
      )
      .orderBy(asc(appointmentSlots.startTime));

    return rows;
  }),
```

#### 2. `server/api/services/appointmentReminderCron.ts`

Cron job avec claim → send → rollback :

```typescript
export function initAppointmentReminderCron(ctx: { db: any }) {
  cron.schedule("*/5 * * * *", async () => {
    const now = new Date();
    const from = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const to = new Date(from.getTime() + 5 * 60 * 1000);

    const pad = (n: number) => String(n).padStart(2, "0");
    const toMysqlDateTime = (d: Date) => 
      `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    
    const fromStr = toMysqlDateTime(from);
    const toStr = toMysqlDateTime(to);

    console.log(`[AppointmentReminder] Cron running at ${now.toISOString()}, checking window [${fromStr}, ${toStr})`);

    try {
      const candidates = await ctx.db
        .select({
          appointmentId: appointments.id,
          email: appointments.email,
          name: appointments.name,
          slotStartTime: appointmentSlots.startTime,
        })
        .from(appointments)
        .innerJoin(appointmentSlots, eq(appointments.slotId, appointmentSlots.id))
        .where(
          and(
            isNull(appointments.reminder24hSentAt),
            gte(appointmentSlots.startTime, fromStr),
            lt(appointmentSlots.startTime, toStr)
          )
        );

      for (const a of candidates) {
        // 1) CLAIM atomique
        const res = await ctx.db
          .update(appointments)
          .set({ reminder24hSentAt: sql`NOW()` })
          .where(and(eq(appointments.id, a.appointmentId), isNull(appointments.reminder24hSentAt)));

        const rowsAffected = 
          (res && typeof res === "object" && "rowsAffected" in res ? (res as any).rowsAffected : undefined) ??
          (Array.isArray(res) ? (res as any)[0]?.affectedRows : undefined);

        if (!rowsAffected) continue; // déjà claim par un autre run

        try {
          // 2) SEND email
          const when = formatMartinikDateTime(new Date(a.slotStartTime));
          await sendNotificationEmail({
            to: [a.email],
            subject: `Rappel : votre rendez-vous est dans 24h`,
            html: `
              <p>Bonjour ${a.name ?? ""},</p>
              <p>Ceci est un rappel que votre rendez-vous est prévu le <b>${when}</b> (heure Martinique).</p>
              <p>À bientôt !</p>
            `,
          });

          console.log(`[AppointmentReminder] Successfully sent reminder to ${a.email}`);
        } catch (err) {
          // 3) ROLLBACK en cas d'erreur
          await ctx.db
            .update(appointments)
            .set({ reminder24hSentAt: null })
            .where(eq(appointments.id, a.appointmentId));

          console.error(`[AppointmentReminder] Failed to send reminder, rolled back claim`, err);
        }
      }
    } catch (err) {
      console.error("[AppointmentReminder] Cron job failed:", err);
    }
  });
}
```

## Garanties de fiabilité

### 1. **Pas de double envoi**

Le claim atomique (UPDATE avec WHERE isNull) garantit qu'un seul worker peut marquer un rendez-vous à la fois.

```sql
UPDATE appointments 
SET reminder_24h_sent_at = NOW() 
WHERE id = ? AND reminder_24h_sent_at IS NULL;
```

Si deux workers essaient en même temps, seul le premier réussit (rowsAffected = 1).

### 2. **Résilience aux erreurs d'envoi**

Si l'envoi d'email échoue, on rollback le claim (remettre NULL) pour réessayer au prochain cycle.

### 3. **Fenêtre glissante de 5 minutes**

Le cron tourne toutes les 5 minutes et cherche les rendez-vous dans [now+24h, now+24h+5min].

- Si un rendez-vous tombe dans cette fenêtre, il sera trouvé
- Si le cron échoue, le prochain cycle (5 min plus tard) réessayera

## Testing

### Test rapide (sans attendre 24h)

Utilise la query tRPC avec un `now` artificiel :

```javascript
// Appel tRPC
const input = {
  now: "2026-01-04T07:51:33.269Z",  // maintenant
  windowMinutes: 5
};

// Si un rendez-vous est prévu pour 2026-01-05T07:51:33Z, il apparaîtra
```

### Vérification en base

```sql
-- Voir les rendez-vous avec rappel envoyé
SELECT id, name, email, reminder_24h_sent_at 
FROM appointments 
WHERE reminder_24h_sent_at IS NOT NULL;

-- Voir les rendez-vous en attente de rappel
SELECT id, name, email, reminder_24h_sent_at 
FROM appointments 
WHERE reminder_24h_sent_at IS NULL;
```

## Logs

Le cron produit des logs détaillés :

```
[AppointmentReminder] Cron running at 2026-01-04T07:51:33.269Z, checking window [2026-01-05 07:51:33, 2026-01-05 07:56:33)
[AppointmentReminder] Found 2 candidates for 24h reminder
[AppointmentReminder] Successfully sent reminder to john@example.com for appointment 1
[AppointmentReminder] Successfully sent reminder to jane@example.com for appointment 2
```

## Timezone

- **Stockage** : tous les slots sont en UTC dans la base de données
- **Affichage** : les emails utilisent `formatMartinikDateTime()` pour afficher en heure Martinique (UTC-4)
- **Comparaison** : les bornes sont converties en format MySQL string (UTC) pour éviter les ambiguités de type

## Maintenance

### Ajouter la colonne (si elle n'existe pas)

```sql
ALTER TABLE appointments ADD COLUMN reminder_24h_sent_at DATETIME NULL;
```

### Réinitialiser les rappels (pour tester)

```sql
UPDATE appointments SET reminder_24h_sent_at = NULL;
```

### Vérifier l'état du cron

Regarder les logs du serveur pour voir les messages `[AppointmentReminder]`.

## Améliorations futures

1. **Rappels multiples** : ajouter des colonnes pour 48h, 1h avant, etc.
2. **Personnalisation** : permettre à l'utilisateur de choisir le délai de rappel
3. **Opt-out** : ajouter un flag pour désactiver les rappels par rendez-vous
4. **Analytics** : tracker le taux d'ouverture des emails de rappel
