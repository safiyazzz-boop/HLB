#!/usr/bin/env node

/**
 * Test complet du système de rappel 24h pour rendez-vous
 * 
 * Ce script :
 * 1. Crée un créneau de test dans 24h
 * 2. Crée un rendez-vous pour ce créneau
 * 3. Appelle la query tRPC pour vérifier que le rendez-vous apparaît
 * 4. Affiche les logs du cron
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const API_URL = 'http://localhost:3000/api/trpc';

async function createTestSlot() {
  console.log('\n📅 Étape 1: Créer un créneau de test dans 24h');
  console.log('=============================================\n');

  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in24h1h = new Date(in24h.getTime() + 60 * 60 * 1000);

  const startTime = in24h.toISOString().replace('T', ' ').substring(0, 19);
  const endTime = in24h1h.toISOString().replace('T', ' ').substring(0, 19);

  console.log('🕐 Now:', now.toISOString());
  console.log('📅 Slot Start:', startTime);
  console.log('📅 Slot End:', endTime);

  try {
    const query = `
      INSERT INTO appointment_slots (start_time, end_time, is_available)
      VALUES ('${startTime}', '${endTime}', 1);
    `;
    
    const { stdout } = await execAsync(`mysql -h ${process.env.DB_HOST || 'localhost'} -u ${process.env.DB_USER || 'root'} -p${process.env.DB_PASS || ''} ${process.env.DB_NAME} -e "${query}"`);
    console.log('✅ Créneau créé avec succès');
    return { startTime, endTime };
  } catch (error) {
    console.error('❌ Erreur lors de la création du créneau:', error.message);
    return null;
  }
}

async function createTestAppointment() {
  console.log('\n👤 Étape 2: Créer un rendez-vous de test');
  console.log('========================================\n');

  try {
    const query = `
      INSERT INTO appointments (slot_id, name, email, message)
      SELECT id, 'Test User', 'test@example.com', 'Test message'
      FROM appointment_slots
      WHERE start_time >= DATE_ADD(NOW(), INTERVAL 23 HOUR)
      AND start_time <= DATE_ADD(NOW(), INTERVAL 25 HOUR)
      LIMIT 1;
    `;
    
    const { stdout } = await execAsync(`mysql -h ${process.env.DB_HOST || 'localhost'} -u ${process.env.DB_USER || 'root'} -p${process.env.DB_PASS || ''} ${process.env.DB_NAME} -e "${query}"`);
    console.log('✅ Rendez-vous créé avec succès');
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la création du rendez-vous:', error.message);
    return false;
  }
}

async function testQuery() {
  console.log('\n🔍 Étape 3: Appeler la query tRPC getAppointmentsNeeding24hReminder');
  console.log('==================================================================\n');

  const now = new Date();
  const input = {
    now: now.toISOString(),
    windowMinutes: 5,
  };

  try {
    const params = new URLSearchParams();
    params.append('input', JSON.stringify(input));
    
    const url = `${API_URL}/appointment.getAppointmentsNeeding24hReminder?${params.toString()}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('❌ HTTP Error:', response.status);
      const text = await response.text();
      console.error('Response:', text.substring(0, 300));
      return;
    }

    const data = await response.json();
    
    if (data.result && data.result.data) {
      console.log(`✅ Query successful! Found ${data.result.data.length} appointments\n`);
      data.result.data.forEach((apt, i) => {
        console.log(`  [${i + 1}] ID: ${apt.appointmentId}`);
        console.log(`      Name: ${apt.name}`);
        console.log(`      Email: ${apt.email}`);
        console.log(`      Slot Start: ${apt.slotStartTime}\n`);
      });
    } else if (data.error) {
      console.error('❌ Query error:', JSON.stringify(data.error, null, 2));
    } else {
      console.log('✅ Query successful but no appointments found');
      console.log('Response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function main() {
  console.log('\n🚀 Test complet du système de rappel 24h');
  console.log('=========================================\n');

  // Étape 1: Créer un créneau
  const slot = await createTestSlot();
  if (!slot) {
    console.error('❌ Impossible de continuer sans créneau');
    process.exit(1);
  }

  // Étape 2: Créer un rendez-vous
  const apt = await createTestAppointment();
  if (!apt) {
    console.error('❌ Impossible de continuer sans rendez-vous');
    process.exit(1);
  }

  // Étape 3: Appeler la query
  await testQuery();

  console.log('\n✨ Test complet terminé!');
  console.log('\n📝 Prochaines étapes:');
  console.log('1. Vérifier les logs du serveur pour voir le cron job en action');
  console.log('2. Vérifier que l\'email de rappel a été envoyé');
  console.log('3. Vérifier que reminder_24h_sent_at a été marqué dans la base de données\n');
}

main().catch(console.error);
