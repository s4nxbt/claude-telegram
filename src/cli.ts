#!/usr/bin/env node

import { NotificationService } from './services/notification';
import { logger } from './utils/logger';
import { validateEnvironment } from './utils/validation';

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: npm run notify "message" [--urgency level]');
    console.log('Urgency levels: low, medium, high, critical');
    process.exit(1);
  }

  // Validate environment
  const envValidation = validateEnvironment();
  if (!envValidation.valid) {
    console.error('Environment validation failed:');
    envValidation.errors.forEach(error => console.error(`  - ${error}`));
    process.exit(1);
  }

  const message = args[0];
  let urgency: 'low' | 'medium' | 'high' | 'critical' = 'medium';

  // Parse urgency flag
  const urgencyIndex = args.indexOf('--urgency');
  if (urgencyIndex !== -1 && urgencyIndex + 1 < args.length) {
    const urgencyArg = args[urgencyIndex + 1];
    if (['low', 'medium', 'high', 'critical'].includes(urgencyArg)) {
      urgency = urgencyArg as any;
    }
  }

  try {
    const notificationService = new NotificationService();
    
    // Test connection first
    const connectionOk = await notificationService.testConnection();
    if (!connectionOk) {
      console.error('Failed to connect to Telegram. Please check your bot token and chat ID.');
      process.exit(1);
    }

    const success = await notificationService.sendNotification({
      message,
      urgency,
      source: 'cli',
      timestamp: new Date().toISOString()
    });

    if (success) {
      console.log(`✅ Notification sent successfully (${urgency} urgency)`);
    } else {
      console.error('❌ Failed to send notification');
      process.exit(1);
    }

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
