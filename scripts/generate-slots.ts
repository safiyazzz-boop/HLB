import { getDb } from '../server/db';
import { appointmentSlots } from '../drizzle/schema';
import { addDays, addMinutes } from 'date-fns';

// Nombre de mois à pré-générer (12 = 1 an)
const MONTHS_AHEAD = 12;

async function generateAllSlots() {
  const dbInstance = await getDb();
  if (!dbInstance) {
    console.error('❌ Database not available');
    process.exit(1);
  }

  const today = new Date();
  const endDate = new Date(today);
  endDate.setMonth(endDate.getMonth() + MONTHS_AHEAD);

  const openWeekdays = [1, 2, 4, 5]; // lundi, mardi, jeudi, vendredi
  const values: { startTime: string; endTime: string; isAvailable: number }[] = [];

  let currentDay = new Date(today);
  while (currentDay <= endDate) {
    if (openWeekdays.includes(currentDay.getDay())) {
      // Matin : 9h à 12h
      let time = new Date(currentDay);
      time.setHours(9, 0, 0, 0);
      while (time.getHours() < 12) {
        const start = new Date(time);
        const end = addMinutes(start, 45);
        if (end.getHours() <= 12) {
          values.push({
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            isAvailable: 1,
          });
        }
        time = addMinutes(end, 15); // pause
      }

      // Après-midi
      if ([1, 2, 4].includes(currentDay.getDay())) {
        // lundi, mardi, jeudi : 13h30 à 15h
        time = new Date(currentDay);
        time.setHours(13, 30, 0, 0);
        while (time.getHours() < 15) {
          const start = new Date(time);
          const end = addMinutes(start, 45);
          values.push({
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            isAvailable: 1,
          });
          time = addMinutes(end, 15);
        }
      } else if (currentDay.getDay() === 5) {
        // vendredi : 15h à 18h
        time = new Date(currentDay);
        time.setHours(15, 0, 0, 0);
        while (time.getHours() < 18) {
          const start = new Date(time);
          const end = addMinutes(start, 45);
          if (end.getHours() <= 18) {
            values.push({
              startTime: start.toISOString(),
              endTime: end.toISOString(),
              isAvailable: 1,
            });
          }
          time = addMinutes(end, 15);
        }
      }
    }
    currentDay = addDays(currentDay, 1);
  }

  // Insertion en bulk avec Drizzle (ignore les doublons)
  if (values.length > 0) {
    try {
      await dbInstance.insert(appointmentSlots)
        .values(values)
        .onDuplicateKeyUpdate({
          set: {
            isAvailable: 1,
          },
        });

      console.log(`✅ ${values.length} créneaux générés/vérifiés pour les ${MONTHS_AHEAD} prochains mois !`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'insertion en bulk:', error);
      process.exit(1);
    }
  } else {
    console.log('ℹ️ Aucun créneau à générer.');
  }
}

// Exporte la fonction pour utilisation au démarrage du serveur
export { generateAllSlots };

// Exécute le script si appelé directement
if (import.meta.url === `file://${process.argv[1]}`) {
  generateAllSlots()
    .then(() => {
      console.log('✅ Pré-génération des créneaux terminée');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Erreur lors de la génération :', err);
      process.exit(1);
    });
}
