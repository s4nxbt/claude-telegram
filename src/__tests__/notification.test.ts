import { NotificationService } from '../services/notification';
import axios from 'axios';
import nock from 'nock';

// Mock the logger
jest.mock('../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));

describe('NotificationService', () => {
  let notificationService: NotificationService;
  
  beforeEach(() => {
    // Set up environment variables for testing
    process.env.TELEGRAM_BOT_TOKEN = 'test_bot_token';
    process.env.TELEGRAM_CHAT_ID = 'test_chat_id';
    process.env.MAX_RETRIES = '2';
    process.env.RETRY_DELAY_MS = '100';
    
    notificationService = new NotificationService();
  });

  afterEach(() => {
    nock.cleanAll();
    jest.clearAllMocks();
  });

  describe('sendNotification', () => {
    it('should send notification successfully', async () => {
      // Mock successful Telegram API response
      nock('https://api.telegram.org')
        .post('/bottest_bot_token/sendMessage')
        .reply(200, { ok: true, result: { message_id: 123 } });

      const payload = {
        message: 'Test message',
        urgency: 'medium' as const,
        source: 'test',
        timestamp: new Date().toISOString()
      };

      const result = await notificationService.sendNotification(payload);
      expect(result).toBe(true);
    });

    it('should retry on failure and eventually succeed', async () => {
      // Mock first failure, then success
      nock('https://api.telegram.org')
        .post('/bottest_bot_token/sendMessage')
        .reply(500, { ok: false, description: 'Internal server error' });
      
      nock('https://api.telegram.org')
        .post('/bottest_bot_token/sendMessage')
        .reply(200, { ok: true, result: { message_id: 123 } });

      const payload = {
        message: 'Test retry message',
        urgency: 'high' as const,
        source: 'test',
        timestamp: new Date().toISOString()
      };

      const result = await notificationService.sendNotification(payload);
      expect(result).toBe(true);
    });

    it('should fail after max retries', async () => {
      // Mock all requests to fail
      nock('https://api.telegram.org')
        .post('/bottest_bot_token/sendMessage')
        .times(2)
        .reply(500, { ok: false, description: 'Internal server error' });

      const payload = {
        message: 'Test fail message',
        urgency: 'critical' as const,
        source: 'test',
        timestamp: new Date().toISOString()
      };

      const result = await notificationService.sendNotification(payload);
      expect(result).toBe(false);
    });

    it('should truncate long messages', async () => {
      const longMessage = 'A'.repeat(5000); // Longer than 4000 chars
      
      nock('https://api.telegram.org')
        .post('/bottest_bot_token/sendMessage', (body) => {
          expect(body.text.length).toBeLessThan(4100); // Should be truncated
          expect(body.text).toContain('... (message truncated)');
          return true;
        })
        .reply(200, { ok: true, result: { message_id: 123 } });

      const payload = {
        message: longMessage,
        urgency: 'low' as const,
        source: 'test',
        timestamp: new Date().toISOString()
      };

      const result = await notificationService.sendNotification(payload);
      expect(result).toBe(true);
    });
  });

  describe('testConnection', () => {
    it('should return true for valid bot token', async () => {
      nock('https://api.telegram.org')
        .get('/bottest_bot_token/getMe')
        .reply(200, { 
          ok: true, 
          result: { 
            id: 123456789,
            is_bot: true,
            first_name: 'TestBot',
            username: 'testbot'
          } 
        });

      const result = await notificationService.testConnection();
      expect(result).toBe(true);
    });

    it('should return false for invalid bot token', async () => {
      nock('https://api.telegram.org')
        .get('/bottest_bot_token/getMe')
        .reply(401, { 
          ok: false, 
          error_code: 401,
          description: 'Unauthorized'
        });

      const result = await notificationService.testConnection();
      expect(result).toBe(false);
    });
  });
});
