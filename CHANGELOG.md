# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-08-15

### Added
- Initial release of Claude Telegram Notifier
- HTTP webhook endpoint `/notify` for sending notifications
- `/webhook/claude` endpoint for Claude job completions
- `/emergency` endpoint for critical alerts
- Scheduled monitoring jobs for logs, system resources, and disk space
- CLI tool for sending test notifications
- Docker support with multi-stage build
- Comprehensive test suite with Jest
- TypeScript support with strict type checking
- ESLint configuration for code quality
- GitHub Actions CI/CD pipeline
- Retry logic with exponential backoff for Telegram API failures
- Message formatting with urgency levels and emojis
- Environment validation and configuration management

### Features
- **Notification Service**: Send formatted messages to Telegram with retry logic
- **Monitoring Jobs**: Automated system health checks and log analysis
- **CLI Tool**: Command-line interface for manual notifications
- **Docker Support**: Containerized deployment with health checks
- **API Endpoints**: REST API for external integrations
- **Message Formatting**: Rich HTML formatting with urgency indicators
- **Error Handling**: Comprehensive error handling and logging

### Security
- Environment variable validation
- Non-root Docker user
- Input validation and sanitization
- Rate limiting considerations

[1.0.0]: https://github.com/username/claude-telegram/releases/tag/v1.0.0
