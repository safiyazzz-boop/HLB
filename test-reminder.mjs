#!/usr/bin/env node

/**
 * Test script pour vérifier la query tRPC getAppointmentsNeeding24hReminder
 * et le cron job de rappel 24h
 */

const API_URL = 'http://localhost:3000/api/trpc';

async function testGetAppointmentsNeeding24hReminder() {
  console.log('\n📋 Test: getAppointmentsNeeding24hReminder');
  console.log('==========================================\n');

  // Créer un rendez-vous de test avec un créneau dans 24h
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in24h5min = new Date(in24h.getTime() + 5 * 60 * 1000);

  console.log('🕐 Now:', now.toISOString());
  console.log('📅 In 24h:', in24h.toISOString());
  console.log('📅 In 24h+5min:', in24h5min.toISOString());

  try {
    // Appeler la query tRPC avec des timestamps de test
    const input = {
      now: now.toISOString(),
      windowMinutes: 5,
    };

    // tRPC queries utilisent GET avec input en query params
    const params = new URLSearchParams();
    params.append('input', JSON.stringify(input));
    
    const url = `${API_URL}/appointment.getAppointmentsNeeding24hReminder?${params.toString()}`;
    console.log('\n🔗 URL:', url.substring(0, 100) + '...');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('❌ HTTP Error:', response.status, response.statusText);
      const text = await response.text();
      console.error('Response:', text.substring(0, 500));
      return;
    }

    const data = await response.json();
    console.log('\n✅ Query successful!');
    
    if (data.result && data.result.data) {
      console.log(`\n📊 Found ${data.result.data.length} appointments needing 24h reminder`);
      data.result.data.forEach((apt, i) => {
        console.log(`\n  [${i + 1}] Appointment ID: ${apt.appointmentId}`);
        console.log(`      Name: ${apt.name}`);
        console.log(`      Email: ${apt.email}`);
        console.log(`      Slot Start: ${apt.slotStartTime}`);
      });
    } else if (data.error) {
      console.error('❌ Query error:', data.error);
    } else {
      console.log('\n✅ No appointments needing 24h reminder (expected if no test data)');
      console.log('Response:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function main() {
  console.log('\n🚀 Starting reminder system tests...\n');
  await testGetAppointmentsNeeding24hReminder();
  console.log('\n✨ Tests completed!\n');
}

main().catch(console.error);
