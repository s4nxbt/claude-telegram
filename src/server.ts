import express from 'express';
import dotenv from 'dotenv';
import { NotificationService } from './services/notification';
import { ScheduledJobs } from './jobs/scheduler';
import { logger } from './utils/logger';
import { validateNotificationPayload } from './utils/validation';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Initialize services
const notificationService = new NotificationService();
const scheduledJobs = new ScheduledJobs(notificationService);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Main notification endpoint - for Claude and other services
app.post('/notify', async (req, res) => {
  try {
    const validation = validateNotificationPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ 
        error: 'Invalid payload', 
        details: validation.errors 
      });
    }

    const { message, urgency = 'medium', context, source = 'api' } = req.body;
    
    const success = await notificationService.sendNotification({
      message,
      urgency,
      context,
      source,
      timestamp: new Date().toISOString()
    });

    if (success) {
      logger.info('Notification sent successfully', { message, urgency, source });
      return res.json({ success: true, message: 'Notification sent' });
    } else {
      logger.error('Failed to send notification', { message, urgency, source });
      return res.status(500).json({ error: 'Failed to send notification' });
    }
  } catch (error) {
    logger.error('Error processing notification request', { error: error instanceof Error ? error.message : String(error) });
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook endpoint for external services
app.post('/webhook/claude', async (req, res) => {
  try {
    const { jobId, status, result, finishedAt, metadata } = req.body;
    
    const message = `Claude Job Completed
Job ID: ${jobId}
Status: ${status}
${result ? `Result: ${result}` : ''}
Finished: ${finishedAt || new Date().toISOString()}`;

    const success = await notificationService.sendNotification({
      message,
      urgency: status === 'failure' ? 'high' : 'medium',
      context: { jobId, status, metadata },
      source: 'claude-webhook',
      timestamp: new Date().toISOString()
    });

    res.json({ success });
  } catch (error) {
    logger.error('Error processing Claude webhook', { error: error instanceof Error ? error.message : String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Emergency endpoint - high priority notifications
app.post('/emergency', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    const success = await notificationService.sendNotification({
      message: `🚨 EMERGENCY: ${message}`,
      urgency: 'critical',
      context,
      source: 'emergency-api',
      timestamp: new Date().toISOString()
    });

    res.json({ success });
  } catch (error) {
    logger.error('Error processing emergency notification', { error: error instanceof Error ? error.message : String(error) });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  scheduledJobs.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  scheduledJobs.stop();
  process.exit(0);
});

app.listen(port, () => {
  logger.info(`Claude Telegram Notifier started on port ${port}`);
  
  // Start scheduled monitoring jobs
  scheduledJobs.start();
  
  // Send startup notification
  notificationService.sendNotification({
    message: 'Claude Telegram Notifier is online and ready! 🤖',
    urgency: 'low',
    source: 'system-startup',
    timestamp: new Date().toISOString()
  });
});
