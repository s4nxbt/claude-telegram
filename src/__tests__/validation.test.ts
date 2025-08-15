import { validateNotificationPayload, validateEnvironment } from '../utils/validation';

describe('Validation Utils', () => {
  describe('validateNotificationPayload', () => {
    it('should validate correct payload', () => {
      const payload = {
        message: 'Test message',
        urgency: 'medium',
        source: 'test'
      };

      const result = validateNotificationPayload(payload);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject payload without message', () => {
      const payload = {
        urgency: 'medium'
      };

      const result = validateNotificationPayload(payload);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Message is required and must be a string');
    });

    it('should reject payload with invalid urgency', () => {
      const payload = {
        message: 'Test message',
        urgency: 'invalid'
      };

      const result = validateNotificationPayload(payload);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Urgency must be one of: low, medium, high, critical');
    });

    it('should reject messages that are too long', () => {
      const payload = {
        message: 'A'.repeat(4001)
      };

      const result = validateNotificationPayload(payload);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Message is too long (max 4000 characters)');
    });

    it('should reject null payload', () => {
      const result = validateNotificationPayload(null);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Payload is required');
    });
  });

  describe('validateEnvironment', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      jest.resetModules();
      process.env = { ...originalEnv };
    });

    afterAll(() => {
      process.env = originalEnv;
    });

    it('should validate correct environment', () => {
      process.env.TELEGRAM_BOT_TOKEN = 'test_token';
      process.env.TELEGRAM_CHAT_ID = 'test_chat_id';

      const result = validateEnvironment();
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing bot token', () => {
      delete process.env.TELEGRAM_BOT_TOKEN;
      process.env.TELEGRAM_CHAT_ID = 'test_chat_id';

      const result = validateEnvironment();
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('TELEGRAM_BOT_TOKEN is required');
    });

    it('should reject missing chat ID', () => {
      process.env.TELEGRAM_BOT_TOKEN = 'test_token';
      delete process.env.TELEGRAM_CHAT_ID;

      const result = validateEnvironment();
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('TELEGRAM_CHAT_ID is required');
    });

    it('should reject invalid port', () => {
      process.env.TELEGRAM_BOT_TOKEN = 'test_token';
      process.env.TELEGRAM_CHAT_ID = 'test_chat_id';
      process.env.PORT = 'invalid';

      const result = validateEnvironment();
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('PORT must be a valid number between 1 and 65535');
    });
  });
});
