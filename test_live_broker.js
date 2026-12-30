#!/usr/bin/env node

/* GRØK8.0 Live Broker Test Script
   Verifies all components are working correctly */

const http = require('http');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing GRØK8.0 Live Broker...');
console.log('=' * 50);

// Test configuration
const config = {
  host: process.env.TEST_HOST || 'localhost',
  port: process.env.TEST_PORT || 8787,
  adminKey: process.env.ADMIN_KEY || 'g8k_a436488b1746850f7ae2fc49724a7f23fb8e9aab'
};

// Test functions
async function testServerHealth() {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://${config.host}:${config.port}/`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200 && data.includes('GR')) {
          resolve({ success: true, message: 'Server responding correctly' });
        } else {
          resolve({ success: false, message: `Unexpected response: ${res.statusCode}` });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ success: false, message: `Connection failed: ${err.message}` });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ success: false, message: 'Request timeout' });
    });
  });
}

async function testAPIEndpoints() {
  const endpoints = [
    '/api/auth/me',
    '/api/market/prices',
    '/api/account/balance'
  ];

  const results = [];

  for (const endpoint of endpoints) {
    await new Promise((resolve) => {
      const req = http.get(`http://${config.host}:${config.port}${endpoint}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          results.push({
            endpoint,
            status: res.statusCode,
            success: res.statusCode < 500
          });
          resolve();
        });
      });

      req.on('error', (err) => {
        results.push({
          endpoint,
          status: 0,
          success: false,
          error: err.message
        });
        resolve();
      });

      req.setTimeout(3000, () => {
        req.destroy();
        results.push({
          endpoint,
          status: 0,
          success: false,
          error: 'Timeout'
        });
        resolve();
      });
    });
  }

  return results;
}

async function testFileStructure() {
  const requiredFiles = [
    'server/live_broker.js',
    'server/exchange_api.js',
    'server/stock_api.js', 
    'server/compliance.js',
    'server/order_execution.js',
    'server/payment_processing.js'
  ];

  const missingFiles = [];

  for (const file of requiredFiles) {
    const filePath = path.join(__dirname, '..', file);
    if (!fs.existsSync(filePath)) {
      missingFiles.push(file);
    }
  }

  return {
    success: missingFiles.length === 0,
    missingFiles
  };
}

// Run tests
async function runTests() {
  console.log('\n1. Testing file structure...');
  const fileTest = await testFileStructure();
  if (fileTest.success) {
    console.log('   ✅ All required files present');
  } else {
    console.log(`   ❌ Missing files: ${fileTest.missingFiles.join(', ')}`);
  }

  console.log('\n2. Testing server health...');
  const healthTest = await testServerHealth();
  if (healthTest.success) {
    console.log('   ✅ Server is responding');
  } else {
    console.log(`   ❌ Server test failed: ${healthTest.message}`);
  }

  console.log('\n3. Testing API endpoints...');
  const apiResults = await testAPIEndpoints();
  const successfulApis = apiResults.filter(r => r.success).length;
  console.log(`   ✅ ${successfulApis}/${apiResults.length} API endpoints accessible`);

  apiResults.forEach(result => {
    const status = result.success ? '✅' : '❌';
    console.log(`   ${status} ${result.endpoint}: ${result.status} ${result.error || ''}`);
  });

  console.log('\n' + '=' * 50);

  if (fileTest.success && healthTest.success && successfulApis >= apiResults.length * 0.8) {
    console.log('🎉 LIVE BROKER TEST PASSED!');
    console.log('\nTo start the live broker:');
    console.log('  node server/live_broker.js');
    console.log('\nAdmin panel:');
    console.log(`  http://${config.host}:${config.port}/#/admin?key=${config.adminKey}`);
  } else {
    console.log('⚠️  SOME TESTS FAILED');
    console.log('Check the configuration and try again.');
  }
}

// Handle command line arguments
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
GRØK8.0 Live Broker Test Script

Usage: node test_live_broker.js [options]

Options:
  --host HOST     Test host (default: localhost)
  --port PORT     Test port (default: 8787)
  --key KEY       Admin key for testing
  --help, -h      Show this help

Examples:
  node test_live_broker.js
  node test_live_broker.js --host 127.0.0.1 --port 8787
  `);
  process.exit(0);
}

// Parse arguments
for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--host':
      config.host = args[++i];
      break;
    case '--port':
      config.port = parseInt(args[++i]);
      break;
    case '--key':
      config.adminKey = args[++i];
      break;
  }
}

runTests().catch(console.error);
