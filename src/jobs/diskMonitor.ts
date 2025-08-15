import fs from 'fs';
import { NotificationService } from '../services/notification';
import { logger } from '../utils/logger';
import { formatBytes } from '../utils/helpers';

export class DiskMonitor {
  private notificationService: NotificationService;
  private diskThreshold: number;

  constructor(notificationService: NotificationService) {
    this.notificationService = notificationService;
    this.diskThreshold = parseInt(process.env.MONITOR_DISK_THRESHOLD || '10');
  }

  async checkDisk(): Promise<void> {
    try {
      const alerts: string[] = [];
      const context: any = {};

      // Check disk space for root partition
      const stats = fs.statSync('/');
      
      // Note: fs.statSync doesn't provide disk space info
      // For production, you'd want to use a library like 'node-df' or execute 'df' command
      // This is a simplified implementation
      
      // Alternative: use child_process to run 'df' command
      const { exec } = require('child_process');
      
      exec('df -h /', (error: any, stdout: string, stderr: string) => {
        if (error) {
          logger.error('Error checking disk space', { error: error instanceof Error ? error.message : String(error) });
          return;
        }

        const lines = stdout.trim().split('\n');
        if (lines.length < 2) return;

        const diskInfo = lines[1].split(/\s+/);
        const usagePercent = parseInt(diskInfo[4].replace('%', ''));
        const availablePercent = 100 - usagePercent;

        context.disk = {
          filesystem: diskInfo[0],
          size: diskInfo[1],
          used: diskInfo[2],
          available: diskInfo[3],
          usagePercent,
          availablePercent
        };

        if (availablePercent < this.diskThreshold) {
          alerts.push(`Disk space low: ${availablePercent}% available (threshold: ${this.diskThreshold}%)`);
          
          this.notificationService.sendNotification({
            message: alerts.join('\n'),
            urgency: availablePercent < 5 ? 'critical' : 'high',
            context,
            source: 'disk-monitor',
            timestamp: new Date().toISOString()
          });

          logger.warn('Disk space alert triggered', { availablePercent });
        } else {
          logger.info('Disk monitoring check passed', { availablePercent: `${availablePercent}%` });
        }
      });

    } catch (error) {
      logger.error('Error in disk monitoring', { error: error instanceof Error ? error.message : String(error) });
    }
  }
}
