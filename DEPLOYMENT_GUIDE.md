# GRØK8.0 LIVE BROKER - DEPLOYMENT GUIDE

## 🚀 Quick Start (5 minutes)

### Step 1: Local Testing
```bash
# Clone/navigate to your project
cd your-project-directory

# Copy environment template
cp .env.example .env

# Edit with your API keys
nano .env  # or use any text editor

# Test locally
node server/live_broker.js
# Visit: http://localhost:8787
```

### Step 2: Choose Deployment Platform

**Option A: Railway (Recommended - Easiest)**
1. Go to https://railway.app
2. Sign up with GitHub
3. Connect your repository
4. Railway automatically deploys and provides public URL
5. Add environment variables in Railway dashboard

**Option B: Heroku**
```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Deploy
heroku create your-app-name
git add .
git commit -m "Deploy live broker"
git push heroku main

# Set environment variables
heroku config:set BINANCE_API_KEY=your_key
heroku config:set ADMIN_KEY=your_secure_key
# ... set all other variables
```

**Option C: DigitalOcean App Platform**
1. Go to https://www.digitalocean.com/products/app-platform
2. Connect your GitHub repository
3. Configure environment variables
4. Deploy automatically

## 🔧 Configuration Steps

### 1. Get API Keys

**Binance:**
- Visit https://binance.com
- Create account → API Management → Create API Key
- Enable spot trading permissions
- For testing: use testnet keys from https://testnet.binance.vision

**Coinbase Pro:**
- Visit https://pro.coinbase.com
- Create account → API Keys → New API Key
- Note your API passphrase

**Alpaca (Stocks):**
- Visit https://alpaca.markets
- Create account → Paper Trading (for testing)
- Get API keys from dashboard

### 2. Environment Variables

Create `.env` file with:
```bash
# Crypto exchanges
BINANCE_API_KEY=AKIA...
BINANCE_API_SECRET=...
BINANCE_TESTNET=1  # Use 0 for live trading

COINBASE_API_KEY=...
COINBASE_API_SECRET=...
COINBASE_PASSPHRASE=...

# Stock brokerage
ALPACA_API_KEY=AKIA...
ALPACA_API_SECRET=...
ALPACA_PAPER=1  # Use 0 for live trading

# Security
ADMIN_KEY=$(openssl rand -hex 32)  # Generate secure key
COOKIE_SECURE=1  # Required for HTTPS

# Server
PORT=8787
HOST=0.0.0.0  # Important for cloud deployment
```

### 3. Security Checklist

- [ ] Change default ADMIN_KEY
- [ ] Set COOKIE_SECURE=1 for production
- [ ] Use HTTPS (most platforms provide free SSL)
- [ ] Never commit API keys to git
- [ ] Rotate API keys regularly
- [ ] Monitor usage and rate limits

## 🌐 Public URL Options

### Free Tiers Available:
- **Railway**: $5 credit/month, then pay-as-you-go
- **Heroku**: Free tier available (with limitations)
- **DigitalOcean**: $200 credit for new users
- **Google Cloud Run**: Free tier available
- **AWS Lambda**: Free tier available

### Recommended for Production:
1. **Railway** - Best for Node.js apps, easy setup
2. **Heroku** - Mature platform, good documentation
3. **DigitalOcean** - Good balance of features and cost

## ⚠️ Important Production Notes

### Before Going Live:
1. **Test thoroughly** with paper trading first
2. **Verify compliance** requirements for your jurisdiction
3. **Set up monitoring** and alerting
4. **Have backup procedures** for API failures
5. **Consider insurance** for fund custody

### Monitoring:
- Set up log aggregation
- Monitor error rates
- Track API usage limits
- Alert on unusual activity

### Legal Requirements:
- Ensure proper licensing for your region
- Review terms of service with legal team
- Implement required disclosures
- Maintain audit trails

## 🛠️ Troubleshooting

### Common Issues:

1. **"Port already in use"**
   - Change PORT in .env file
   - Kill existing process: `lsof -ti:8787 | xargs kill`

2. **"API key invalid"**
   - Double-check keys in .env file
   - Verify permissions on exchange accounts
   - Test keys individually

3. **"CORS errors"**
   - Already handled in server code
   - Check browser console for details

4. **"Rate limiting"**
   - Implement exponential backoff
   - Reduce request frequency
   - Contact exchange support for higher limits

### Debug Mode:
```bash
# Enable detailed logging
NODE_ENV=development node server/live_broker.js

# Check logs
tail -f server.log
```

## 📞 Support Resources

- **Documentation**: See LIVE_BROKER_SETUP.md
- **Testing**: Run `node test_live_broker.js`
- **Exchange APIs**: Check official documentation
- **Community**: GitHub issues and discussions

---

**Your GRØK8.0 Live Broker is ready to go public! 🎉**
