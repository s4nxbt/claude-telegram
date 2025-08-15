export interface NotificationPayload {
  message: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  context?: any;
  source?: string;
  timestamp?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateNotificationPayload(payload: any): ValidationResult {
  const errors: string[] = [];
  
  if (!payload) {
    errors.push('Payload is required');
    return { valid: false, errors };
  }
  
  if (!payload.message || typeof payload.message !== 'string') {
    errors.push('Message is required and must be a string');
  }
  
  if (payload.message && payload.message.length > 4000) {
    errors.push('Message is too long (max 4000 characters)');
  }
  
  if (payload.urgency && !['low', 'medium', 'high', 'critical'].includes(payload.urgency)) {
    errors.push('Urgency must be one of: low, medium, high, critical');
  }
  
  if (payload.source && typeof payload.source !== 'string') {
    errors.push('Source must be a string');
  }
  
  if (payload.timestamp && typeof payload.timestamp !== 'string') {
    errors.push('Timestamp must be a string');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateEnvironment(): ValidationResult {
  const errors: string[] = [];
  
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    errors.push('TELEGRAM_BOT_TOKEN is required');
  }
  
  if (!process.env.TELEGRAM_CHAT_ID) {
    errors.push('TELEGRAM_CHAT_ID is required');
  }
  
  const port = process.env.PORT;
  if (port && (isNaN(Number(port)) || Number(port) < 1 || Number(port) > 65535)) {
    errors.push('PORT must be a valid number between 1 and 65535');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
