# Claude Telegram Notifier

Let Claude summon you via Telegram when urgent matters arise. Perfect for remote servers running Claude code that need human attention.

## 🚀 Quick Start

### 1. Create Telegram Bot
```bash
# Message @BotFather on Telegram
/newbot
# Follow prompts, get your bot token
```

### 2. Get Chat ID
```bash
# Start chat with your bot, then:
curl https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
# Find your chat ID in the response
```

### 3. Setup Environment
```bash
cp .env.example .env
# Edit .env with your tokens
```

### 4. Install & Run
```bash
npm install
npm run dev
```

## 📋 Features

- **`notify_human` function** - Claude can call this to ping you
- **Scheduled monitoring** - Auto-check logs and system status  
- **HTTP webhook** - Remote servers can trigger notifications
- **Retry logic** - Handles Telegram API failures gracefully
- **CLI tool** - Send test notifications easily

## 🔧 Usage

### For Claude (add to your global Claude.md):
```markdown
## Emergency Communication

You can notify the human about urgent matters using the notify_human function:

```python
import requests

def notify_human(message, urgency="medium", context=None):
    """
    Notify human via Telegram about urgent matters
    
    Args:
        message (str): Clear, concise message describing the issue
        urgency (str): "low", "medium", "high", "critical" 
        context (dict): Additional context like logs, errors, etc.
    """
    payload = {
        "message": message,
        "urgency": urgency,
        "context": context,
        "timestamp": datetime.now().isoformat(),
        "source": "claude"
    }
    
    response = requests.post("http://localhost:3000/notify", json=payload)
    return response.status_code == 200

# Example usage:
notify_human(
    "Server CPU usage at 95% for 10+ minutes", 
    urgency="high",
    context={"cpu_percent": 95.2, "duration_minutes": 12}
)
```

Use this sparingly - only for genuinely urgent issues that need human attention.
```

### HTTP API

**POST /notify** - Send notification
```bash
curl -X POST http://localhost:3000/notify \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Server needs attention",
    "urgency": "high",
    "context": {"error": "Database connection failed"}
  }'
```

**GET /health** - Health check
```bash
curl http://localhost:3000/health
```

### CLI Tool
```bash
# Send test notification
npm run notify "Test message"

# With urgency level
npm run notify "Critical error" --urgency critical
```

## 📊 Scheduled Monitoring

The system includes automated monitoring jobs:

- **Log analyzer** - Scans for errors every 15 minutes
- **System health** - Checks CPU/memory every hour  
- **Disk space** - Alerts when <10% free space
- **Process monitor** - Ensures critical services are running

Configure in `src/jobs/` directory.

## ⚙️ Configuration

### Environment Variables
```bash
# Required
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here

# Optional
PORT=3000
NODE_ENV=production
LOG_LEVEL=info
MAX_RETRIES=3
RETRY_DELAY_MS=1000

# Monitoring
MONITOR_LOGS_PATH=/var/log/app.log
MONITOR_CPU_THRESHOLD=90
MONITOR_MEMORY_THRESHOLD=85
MONITOR_DISK_THRESHOLD=10
```

### Message Templates

Customize notification formats in `src/templates/`:

- `urgency-high.txt` - Critical alerts (🚨 prefix)
- `urgency-medium.txt` - Standard notifications (⚠️ prefix)  
- `urgency-low.txt` - Info messages (ℹ️ prefix)

## 🧪 Testing

```bash
# Run tests
npm test

# Test Telegram connection
npm run test-telegram

# Simulate emergency
npm run notify "Test emergency" --urgency critical
```

## 🐳 Docker

```bash
# Build
docker build -t claude-telegram .

# Run
docker run -d --env-file .env -p 3000:3000 claude-telegram
```

## 📝 Message Format

Notifications include:
- **Urgency indicator** (🚨⚠️ℹ️)
- **Timestamp** 
- **Source** (claude/system/manual)
- **Message** content
- **Context** (if provided)
- **Server info** (hostname, IP)

Example:
```
🚨 HIGH URGENCY - Server Alert

Message: Database connection pool exhausted
Source: claude
Time: 2025-08-15 14:30:22 UTC
Server: prod-server-01 (10.0.1.5)

Context:
- Active connections: 100/100
- Queue size: 45 pending
- Error rate: 23%

React quickly! 🏃‍♂️
```

## 🔒 Security Notes

- Store tokens in environment variables, not code
- Use HTTPS in production  
- Consider rate limiting for public endpoints
- Rotate bot tokens periodically
- Monitor for unauthorized usage

## 🤝 Contributing

1. Fork the repo
2. Create feature branch
3. Add tests for new functionality  
4. Submit pull request

## 📄 License

MIT - see LICENSE file
