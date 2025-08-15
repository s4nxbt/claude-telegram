import os from 'os';
import { NotificationService } from '../services/notification';
import { logger } from '../utils/logger';
import { formatBytes } from '../utils/helpers';

export class SystemMonitor {
  private notificationService: NotificationService;
  private cpuThreshold: number;
  private memoryThreshold: number;

  constructor(notificationService: NotificationService) {
    this.notificationService = notificationService;
    this.cpuThreshold = parseInt(process.env.MONITOR_CPU_THRESHOLD || '90');
    this.memoryThreshold = parseInt(process.env.MONITOR_MEMORY_THRESHOLD || '85');
  }

  async checkSystem(): Promise<void> {
    try {
      const alerts: string[] = [];
      const context: any = {};

      // Memory check
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const memoryUsage = (usedMem / totalMem) * 100;

      context.memory = {
        total: formatBytes(totalMem),
        used: formatBytes(usedMem),
        free: formatBytes(freeMem),
        usagePercent: Math.round(memoryUsage * 100) / 100
      };

      if (memoryUsage > this.memoryThreshold) {
        alerts.push(`Memory usage at ${memoryUsage.toFixed(1)}% (threshold: ${this.memoryThreshold}%)`);
      }

      // Load average check (Unix systems)
      const loadAvg = os.loadavg();
      const cpuCount = os.cpus().length;
      const load1min = loadAvg[0];
      const loadPercentage = (load1min / cpuCount) * 100;

      context.cpu = {
        cores: cpuCount,
        loadAverage: loadAvg.map(l => Math.round(l * 100) / 100),
        loadPercentage: Math.round(loadPercentage * 100) / 100
      };

      if (loadPercentage > this.cpuThreshold) {
        alerts.push(`CPU load at ${loadPercentage.toFixed(1)}% (threshold: ${this.cpuThreshold}%)`);
      }

      // System uptime
      const uptime = os.uptime();
      context.system = {
        hostname: os.hostname(),
        platform: os.platform(),
        uptime: `${Math.floor(uptime / 86400)}d ${Math.floor((uptime % 86400) / 3600)}h`,
        uptimeSeconds: uptime
      };

      // Send alert if any thresholds exceeded
      if (alerts.length > 0) {
        const message = `System resource alerts:\n${alerts.join('\n')}`;
        
        await this.notificationService.sendNotification({
          message,
          urgency: alerts.length > 1 ? 'high' : 'medium',
          context,
          source: 'system-monitor',
          timestamp: new Date().toISOString()
        });

        logger.warn('System resource alerts triggered', { alerts });
      } else {
        logger.info('System monitoring check passed', { 
          memoryUsage: `${memoryUsage.toFixed(1)}%`,
          cpuLoad: `${loadPercentage.toFixed(1)}%`
        });
      }

    } catch (error) {
      logger.error('Error in system monitoring', { error: error instanceof Error ? error.message : String(error) });
    }
  }
}
