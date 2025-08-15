import { formatMessage } from '../utils/messageFormatter';
import { NotificationPayload } from '../services/notification';

// Mock os module
jest.mock('os', () => ({
  hostname: () => 'test-server'
}));

describe('Message Formatter', () => {
  it('should format low urgency message correctly', () => {
    const payload: NotificationPayload = {
      message: 'Test message',
      urgency: 'low',
      source: 'test',
      timestamp: '2025-08-15T12:00:00Z'
    };

    const result = formatMessage(payload);
    
    expect(result).toContain('ℹ️ <b>LOW ALERT</b>');
    expect(result).toContain('<b>Message:</b> Test message');
    expect(result).toContain('<b>Source:</b> test');
    expect(result).toContain('<b>Server:</b> test-server');
    expect(result).toContain('<i>Please check when convenient.</i>');
  });

  it('should format critical urgency message correctly', () => {
    const payload: NotificationPayload = {
      message: 'Critical error',
      urgency: 'critical',
      source: 'system',
      timestamp: '2025-08-15T12:00:00Z',
      context: {
        error: 'Database connection failed',
        retries: 3
      }
    };

    const result = formatMessage(payload);
    
    expect(result).toContain('🔥 <b>CRITICAL ALERT</b>');
    expect(result).toContain('<b>Message:</b> Critical error');
    expect(result).toContain('<b>Context:</b>');
    expect(result).toContain('• error: "Database connection failed"');
    expect(result).toContain('• retries: 3');
    expect(result).toContain('<b>🏃‍♂️ Immediate attention required!</b>');
  });

  it('should format high urgency message correctly', () => {
    const payload: NotificationPayload = {
      message: 'High priority alert',
      urgency: 'high',
      source: 'monitor',
      timestamp: '2025-08-15T12:00:00Z'
    };

    const result = formatMessage(payload);
    
    expect(result).toContain('🚨 <b>HIGH ALERT</b>');
    expect(result).toContain('<b>🏃‍♂️ Immediate attention required!</b>');
  });

  it('should format medium urgency message correctly', () => {
    const payload: NotificationPayload = {
      message: 'Medium priority alert',
      urgency: 'medium',
      source: 'api',
      timestamp: '2025-08-15T12:00:00Z'
    };

    const result = formatMessage(payload);
    
    expect(result).toContain('⚠️ <b>MEDIUM ALERT</b>');
    expect(result).toContain('<i>Please check when convenient.</i>');
  });

  it('should handle string context', () => {
    const payload: NotificationPayload = {
      message: 'Test with string context',
      urgency: 'medium',
      source: 'test',
      timestamp: '2025-08-15T12:00:00Z',
      context: 'Simple string context'
    };

    const result = formatMessage(payload);
    
    expect(result).toContain('<b>Context:</b>');
    expect(result).toContain('Simple string context');
  });

  it('should handle no context', () => {
    const payload: NotificationPayload = {
      message: 'Test without context',
      urgency: 'medium',
      source: 'test',
      timestamp: '2025-08-15T12:00:00Z'
    };

    const result = formatMessage(payload);
    
    expect(result).not.toContain('<b>Context:</b>');
  });
});
