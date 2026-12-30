# GRØK8.0 LIVE BROKER - Setup & Configuration Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# No external dependencies required - uses only Node.js built-in modules
node --version  # Should be 18 or newer
```

### 2. Configure API Keys
Create a `.env` file or set environment variables:

```bash
# Crypto Exchange APIs
BINANCE_API_KEY=your_binance_api_key
BINANCE_API_SECRET=your_binance_api_secret
BINANCE_TESTNET=1  # Set to 1 for testing, 0 for live trading

COINBASE_API_KEY=your_coinbase_api_key  
COINBASE_API_SECRET=your_coinbase_api_secret
COINBASE_PASSPHRASE=your_coinbase_passphrase

# Stock Brokerage API (Alpaca)
ALPACA_API_KEY=your_alpaca_api_key
ALPACA_API_SECRET=your_alpaca_api_secret
ALPACA_PAPER=1  # Set to 1 for paper trading, 0 for live trading

# Admin Configuration
ADMIN_KEY=your_secure_admin_key
COOKIE_SECURE=1  # Set to 1 when using HTTPS

# Server Configuration
PORT=8787
HOST=127.0.0.1
DATA_DIR=./server/data
```

### 3. Start the Server
```bash
# Development mode (paper trading)
node server/live_broker.js

# Production mode (live trading)
NODE_ENV=production node server/live_broker.js
```

## 🔧 Configuration Details

### Exchange API Setup

#### Binance
1. Create account at [binance.com](https://binance.com)
2. Generate API key in account settings
3. Enable spot trading permissions
4. For testing: use testnet keys from [testnet.binance.vision](https://testnet.binance.vision)

#### Coinbase Pro
1. Create account at [pro.coinbase.com](https://pro.coinbase.com)
2. Generate API key with appropriate permissions
3. Note your API passphrase for authentication

#### Alpaca (Stocks)
1. Create account at [alpaca.markets](https://alpaca.markets)
2. Get paper trading keys for testing
3. Upgrade to live trading when ready

### Security Configuration

#### Admin Access
- Default admin key: `g8k_a436488b1746850f7ae2fc49724a7f23fb8e9aab`
- Change this in production by setting `ADMIN_KEY` environment variable
- Admin panel URL: `http://localhost:8787/#/admin?key=YOUR_ADMIN_KEY`

#### HTTPS Setup
For production deployment:
1. Set up SSL certificate
2. Set `COOKIE_SECURE=1` environment variable
3. Use HTTPS URLs for all connections

### Compliance Features

#### KYC (Know Your Customer)
- Automatic identity verification
- Document upload and validation
- Age verification (18+)
- Address confirmation
- Sanctions screening

#### AML (Anti-Money Laundering)
- Transaction monitoring
- Source of funds verification
- Suspicious activity detection
- Geographic risk assessment
- Regulatory reporting

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info

### Market Data
- `GET /api/market/prices` - Real-time market prices

### Trading
- `POST /api/trading/order` - Place order
- `GET /api/trading/orders` - Get user orders

### Payments
- `POST /api/payments/deposit` - Process deposit
- `POST /api/payments/withdrawal` - Process withdrawal
- `GET /api/payments/history/:userId` - Transaction history

### Account Management
- `GET /api/account/balance` - Account balance
- `GET /api/account/portfolio` - Portfolio holdings

### Admin Functions
- `POST /api/admin/unlock` - Unlock admin panel
- `GET /api/admin/overview` - Admin dashboard data

## ⚠️ Important Notes

### Live Trading Requirements
1. **Regulatory Compliance**: Ensure you have proper licensing for your jurisdiction
2. **Insurance**: Consider coverage for fund custody and trading errors
3. **Legal Review**: Have legal team review compliance features
4. **Testing**: Thoroughly test with paper trading before going live

### Risk Management
- All trades execute real money
- Implement proper error handling
- Monitor exchange API limits and status
- Have fallback procedures for API failures

### Monitoring
- Set up logging and alerting
- Monitor API rate limits
- Track transaction success rates
- Regular security audits

## 🛡️ Production Checklist

- [ ] Change default admin key
- [ ] Set up HTTPS with valid certificates
- [ ] Configure proper API keys for each exchange
- [ ] Test all trading functionality
- [ ] Verify compliance requirements
- [ ] Set up monitoring and alerting
- [ ] Implement backup and recovery procedures
- [ ] Legal and regulatory review completed
- [ ] Insurance coverage arranged
- [ ] Performance testing completed

## 📞 Support

For technical support or questions about the live broker setup:
- Check the console logs for error messages
- Verify all API keys are correctly configured
- Test endpoints using curl or Postman
- Review exchange API documentation for rate limits

---

**GRØK8.0 Live Broker** - Real trading platform for crypto and stocks with full compliance features.
