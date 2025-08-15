import axios from 'axios';
import { logger } from '../utils/logger';
import { formatMessage } from '../utils/messageFormatter';
import { sleep } from '../utils/helpers';

export interface NotificationPayload {
  message: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  context?: any;
  source: string;
  timestamp: string;
}

export class NotificationService {
  private botToken: string;
  private chatId: string;
  private maxRetries: number;
  private retryDelay: number;

  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN!;
    this.chatId = process.env.TELEGRAM_CHAT_ID!;
    this.maxRetries = parseInt(process.env.MAX_RETRIES || '3');
    this.retryDelay = parseInt(process.env.RETRY_DELAY_MS || '1000');

    if (!this.botToken || !this.chatId) {
      throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set');
    }
  }

  async sendNotification(payload: NotificationPayload): Promise<boolean> {
    const formattedMessage = formatMessage(payload);
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.sendTelegramMessage(formattedMessage);
        logger.info('Notification sent successfully', { 
          attempt, 
          urgency: payload.urgency,
          source: payload.source 
        });
        return true;
      } catch (error) {
        logger.warn(`Notification attempt ${attempt} failed`, { 
          error: error instanceof Error ? error.message : String(error),
          urgency: payload.urgency 
        });
        
        if (attempt < this.maxRetries) {
          const delay = this.retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
          await sleep(delay);
        }
      }
    }

    logger.error('All notification attempts failed', { 
      maxRetries: this.maxRetries,
      urgency: payload.urgency 
    });
    return false;
  }

  private async sendTelegramMessage(message: string): Promise<void> {
    const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    
    // Truncate message if too long (Telegram limit is 4096 chars)
    const truncatedMessage = message.length > 4000 
      ? message.substring(0, 4000) + '\n\n... (message truncated)'
      : message;

    const response = await axios.post(url, {
      chat_id: this.chatId,
      text: truncatedMessage,
      parse_mode: 'HTML'
    }, {
      timeout: 10000 // 10 second timeout
    });

    if (!response.data.ok) {
      throw new Error(`Telegram API error: ${response.data.description}`);
    }
  }

  // Test method to verify Telegram connection
  async testConnection(): Promise<boolean> {
    try {
      const url = `https://api.telegram.org/bot${this.botToken}/getMe`;
      const response = await axios.get(url);
      
      if (response.data.ok) {
        logger.info('Telegram connection test successful', { 
          botUsername: response.data.result.username 
        });
        return true;
      }
      return false;
    } catch (error) {
      logger.error('Telegram connection test failed', { error: error instanceof Error ? error.message : String(error) });
      return false;
    }
  }
}
