import { TransactionalEmailsApi, TransactionalEmailsApiApiKeys, SendSmtpEmail } from '@getbrevo/brevo';

console.log('🧪 Test Brevo API (Fixed)');
console.log('==========================');

const apiKey = process.env.BREVO_API_KEY;
console.log('API Key:', apiKey ? '✅ Configured' : '❌ Missing');

if (!apiKey) {
  console.error('❌ BREVO_API_KEY not found in environment');
  process.exit(1);
}

try {
  console.log('\n📧 Initializing Brevo API...');
  const apiInstance = new TransactionalEmailsApi();
  
  console.log('🔑 Setting API key...');
  apiInstance.setApiKey(TransactionalEmailsApiApiKeys.apiKey, apiKey);
  console.log('✅ API key set successfully');

  console.log('\n📤 Creating test email...');
  const sendSmtpEmail = new SendSmtpEmail();
  sendSmtpEmail.subject = 'Test Email from Brevo';
  sendSmtpEmail.to = [{ email: 'safiyazzz@gmail.com' }];
  sendSmtpEmail.sender = { 
    name: 'High Level Business', 
    email: 'highlevelbusiness.noreply@gmail.com' 
  };
  sendSmtpEmail.htmlContent = '<p>This is a test email from Brevo API</p>';

  console.log('📨 Sending email...');
  const result = await apiInstance.sendTransacEmail(sendSmtpEmail);
  
  console.log('✅ Email sent successfully!');
  console.log('Response:', JSON.stringify(result, null, 2));
} catch (error) {
  console.error('❌ Error occurred:');
  console.error('Type:', error.constructor.name);
  console.error('Message:', error.message);
  if (error.response) {
    console.error('Response Status:', error.response.status);
    console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
  }
  if (error.stack) {
    console.error('Stack:', error.stack);
  }
  process.exit(1);
}
