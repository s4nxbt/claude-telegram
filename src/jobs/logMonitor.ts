import fs from 'fs';
import { NotificationService } from '../services/notification';
import { logger } from '../utils/logger';

export class LogMonitor {
  private notificationService: NotificationService;
  private logPath: string;
  private lastPosition: number = 0;
  private errorPatterns: RegExp[];

  constructor(notificationService: NotificationService) {
    this.notificationService = notificationService;
    this.logPath = process.env.MONITOR_LOGS_PATH || '/var/log/app.log';
    
    // Common error patterns to detect
    this.errorPatterns = [
      /ERROR/i,
      /FATAL/i,
      /CRITICAL/i,
      /Exception/i,
      /OutOfMemoryError/i,
      /StackOverflow/i,
      /Database.*connection.*failed/i,
      /HTTP.*5\d\d/i
    ];
  }

  async checkLogs(): Promise<void> {
    try {
      if (!fs.existsSync(this.logPath)) {
        logger.warn(`Log file not found: ${this.logPath}`);
        return;
      }

      const stats = fs.statSync(this.logPath);
      const currentSize = stats.size;

      // If file was rotated or truncated
      if (currentSize < this.lastPosition) {
        this.lastPosition = 0;
      }

      if (currentSize === this.lastPosition) {
        // No new content
        return;
      }

      const stream = fs.createReadStream(this.logPath, {
        start: this.lastPosition,
        end: currentSize
      });

      let buffer = '';
      const errors: string[] = [];

      stream.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line

        for (const line of lines) {
          for (const pattern of this.errorPatterns) {
            if (pattern.test(line)) {
              errors.push(line.trim());
              break; // Only count each line once
            }
          }
        }
      });

      stream.on('end', async () => {
        this.lastPosition = currentSize;

        if (errors.length > 0) {
          const message = `Found ${errors.length} error(s) in logs`;
          const context = {
            logFile: this.logPath,
            errorCount: errors.length,
            recentErrors: errors.slice(-5) // Show last 5 errors
          };

          await this.notificationService.sendNotification({
            message,
            urgency: errors.length > 10 ? 'high' : 'medium',
            context,
            source: 'log-monitor',
            timestamp: new Date().toISOString()
          });

          logger.info(`Log monitor found ${errors.length} errors`);
        }
      });

    } catch (error) {
      logger.error('Error in log monitoring', { error: error instanceof Error ? error.message : String(error) });
    }
  }
}
