import { NotificationPayload } from '../services/notification';
import os from 'os';

const URGENCY_EMOJIS = {
  low: 'ℹ️',
  medium: '⚠️',
  high: '🚨',
  critical: '🔥'
};

export function formatMessage(payload: NotificationPayload): string {
  const { message, urgency, context, source, timestamp } = payload;
  
  const emoji = URGENCY_EMOJIS[urgency];
  const urgencyText = urgency.toUpperCase();
  const hostname = os.hostname();
  
  let formattedMessage = `${emoji} <b>${urgencyText} ALERT</b>\n\n`;
  formattedMessage += `<b>Message:</b> ${message}\n`;
  formattedMessage += `<b>Source:</b> ${source}\n`;
  formattedMessage += `<b>Time:</b> ${new Date(timestamp).toLocaleString()}\n`;
  formattedMessage += `<b>Server:</b> ${hostname}\n`;
  
  if (context) {
    formattedMessage += '\n<b>Context:</b>\n';
    if (typeof context === 'object') {
      Object.entries(context).forEach(([key, value]) => {
        formattedMessage += `• ${key}: ${JSON.stringify(value)}\n`;
      });
    } else {
      formattedMessage += `${context}\n`;
    }
  }
  
  // Add urgency-specific footer
  if (urgency === 'critical' || urgency === 'high') {
    formattedMessage += '\n<b>🏃‍♂️ Immediate attention required!</b>';
  } else if (urgency === 'medium' || urgency === 'low') {
    formattedMessage += '\n<i>Please check when convenient.</i>';
  }
  
  return formattedMessage;
}
