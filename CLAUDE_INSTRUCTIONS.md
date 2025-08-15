# Claude Instructions for Human Notification

## Emergency Communication Protocol

You now have access to a notification system that can alert the human via Telegram when urgent matters arise. Use this capability responsibly and only when genuine human attention is required.

### notify_human Function

```python
import requests
import json
from datetime import datetime

def notify_human(message, urgency="medium", context=None):
    """
    Notify human via Telegram about urgent matters
    
    Args:
        message (str): Clear, concise message describing the issue
        urgency (str): "low", "medium", "high", "critical" 
        context (dict): Additional context like logs, errors, etc.
    
    Returns:
        bool: True if notification sent successfully
    """
    payload = {
        "message": message,
        "urgency": urgency,
        "context": context,
        "timestamp": datetime.now().isoformat(),
        "source": "claude"
    }
    
    try:
        response = requests.post(
            "http://localhost:3000/notify", 
            json=payload,
            timeout=10
        )
        return response.status_code == 200
    except Exception as e:
        print(f"Failed to notify human: {e}")
        return False

# For emergencies (critical issues)
def emergency_alert(message, context=None):
    """Send critical emergency notification"""
    return notify_human(message, urgency="critical", context=context)
```

### When to Use Notifications

**CRITICAL** 🚨 - Immediate attention required:
- System failures or crashes
- Security breaches or suspicious activity  
- Data corruption or loss
- Service outages affecting users
- Resource exhaustion (disk full, memory leak)

**HIGH** ⚠️ - Important but not immediate:
- Performance degradation > 50%
- Error rates > 10%
- Failed backups or critical jobs
- Unusual resource usage patterns

**MEDIUM** ℹ️ - Standard alerts:
- Completed long-running tasks
- Scheduled maintenance reminders
- Configuration changes applied
- Weekly/daily status reports

**LOW** 📝 - Informational:
- System health checks passed
- Routine task completions
- Usage statistics updates

### Usage Examples

```python
# Critical server issue
notify_human(
    "Database server is down - all API requests failing",
    urgency="critical",
    context={
        "error": "Connection refused to localhost:5432",
        "affected_services": ["api", "web", "mobile"],
        "downtime_duration": "5 minutes"
    }
)

# Resource monitoring
notify_human(
    "Server CPU usage sustained at 95% for 15 minutes",
    urgency="high", 
    context={
        "cpu_percent": 95.2,
        "duration_minutes": 15,
        "top_processes": ["node", "postgres", "nginx"]
    }
)

# Task completion
notify_human(
    "Data backup completed successfully",
    urgency="low",
    context={
        "backup_size": "2.3GB",
        "duration": "45 minutes",
        "destination": "s3://backups/daily/"
    }
)

# Analysis results
notify_human(
    "Log analysis found 50 new error patterns in last hour",
    urgency="medium",
    context={
        "error_patterns": ["Database timeout", "API rate limit", "Memory allocation"],
        "error_count": 50,
        "time_range": "2025-08-15 13:00-14:00"
    }
)
```

### Best Practices

1. **Be Specific**: Include relevant details, error messages, and context
2. **Choose Appropriate Urgency**: Don't overuse high/critical levels
3. **Include Context**: Add structured data for better understanding
4. **Actionable Messages**: Tell what happened and what might need doing
5. **Avoid Spam**: Don't send duplicate notifications for the same issue

### Message Guidelines

- **Keep it concise**: Telegram messages should be under 4000 characters
- **Use clear language**: Avoid technical jargon when possible
- **Include timestamps**: When did the issue occur?
- **Provide context**: What was the system doing when this happened?
- **Suggest actions**: What should the human check or do?

### Testing

You can test the notification system with:

```python
# Test basic notification
notify_human("Test notification from Claude", urgency="low")

# Test with context
notify_human(
    "System health check completed", 
    urgency="low",
    context={"status": "all_systems_operational", "checked_at": datetime.now().isoformat()}
)
```

Remember: This is a direct line to the human. Use it wisely and only when genuinely needed. The human will appreciate being notified of important issues, but not of routine operations that don't require intervention.
