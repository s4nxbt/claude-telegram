import * as cron from 'node-cron';
import { NotificationService } from '../services/notification';
import { logger } from '../utils/logger';
import { LogMonitor } from './logMonitor';
import { SystemMonitor } from './systemMonitor';
import { DiskMonitor } from './diskMonitor';

export class ScheduledJobs {
  private notificationService: NotificationService;
  private logMonitor: LogMonitor;
  private systemMonitor: SystemMonitor;
  private diskMonitor: DiskMonitor;
  private jobs: cron.ScheduledTask[] = [];

  constructor(notificationService: NotificationService) {
    this.notificationService = notificationService;
    this.logMonitor = new LogMonitor(notificationService);
    this.systemMonitor = new SystemMonitor(notificationService);
    this.diskMonitor = new DiskMonitor(notificationService);
  }

  start(): void {
    logger.info('Starting scheduled monitoring jobs');

    // Log monitoring - every 15 minutes
    if (process.env.ENABLE_LOG_MONITOR !== 'false') {
      const logJob = cron.schedule('*/15 * * * *', () => {
        this.logMonitor.checkLogs();
      }, { scheduled: false });
      
      this.jobs.push(logJob);
      logJob.start();
      logger.info('Log monitor scheduled (every 15 minutes)');
    }

    // System monitoring - every hour
    if (process.env.ENABLE_SYSTEM_MONITOR !== 'false') {
      const systemJob = cron.schedule('0 * * * *', () => {
        this.systemMonitor.checkSystem();
      }, { scheduled: false });
      
      this.jobs.push(systemJob);
      systemJob.start();
      logger.info('System monitor scheduled (every hour)');
    }

    // Disk monitoring - every 6 hours
    if (process.env.ENABLE_DISK_MONITOR !== 'false') {
      const diskJob = cron.schedule('0 */6 * * *', () => {
        this.diskMonitor.checkDisk();
      }, { scheduled: false });
      
      this.jobs.push(diskJob);
      diskJob.start();
      logger.info('Disk monitor scheduled (every 6 hours)');
    }

    // Health check notification - daily at 9 AM
    const healthJob = cron.schedule('0 9 * * *', async () => {
      await this.notificationService.sendNotification({
        message: 'Daily health check: Claude Telegram Notifier is running normally ✅',
        urgency: 'low',
        source: 'health-check',
        timestamp: new Date().toISOString()
      });
    }, { scheduled: false });
    
    this.jobs.push(healthJob);
    healthJob.start();
    logger.info('Daily health check scheduled (9 AM)');
  }

  stop(): void {
    logger.info('Stopping scheduled jobs');
    this.jobs.forEach(job => job.stop());
    this.jobs = [];
  }
}
