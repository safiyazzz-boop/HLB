import { checkAndSendReminders } from './server/services/reminderService.ts';

console.log('🧪 Testing reminder system...');
await checkAndSendReminders();
console.log('✅ Test completed');
process.exit(0);
