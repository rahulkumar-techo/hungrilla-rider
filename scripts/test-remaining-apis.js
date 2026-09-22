const https = require('https');

const BASE_URL = 'https://hungrilla.com/api';

const endpointsToTest = [
  // Remaining / candidate Rider APIs from Docs
  { method: 'GET', path: '/orders/sample-order-id-123/tracking-route', name: 'Get Live Tracking Route & ETA' },
  { method: 'PATCH', path: '/orders/sample-order-id-123/unassign', name: 'Unassign Order from Delivery Partner', body: { partnerId: 'sample-rider-id' } },
  { method: 'PATCH', path: '/orders/sample-order-id-123/assign', name: 'Directly Assign Order to Delivery Partner', body: { partnerId: 'sample-rider-id' } },
  { method: 'POST', path: '/auth/password/reset-request', name: 'Password Reset Request', body: { email: 'test@example.com' } },
  { method: 'POST', path: '/auth/password/reset', name: 'Password Reset Confirm', body: { token: '123456', newPassword: 'password123' } },
  { method: 'DELETE', path: '/users/sample-user-id/account', name: 'Delete User Account (GDPR/PII)', body: {} },
  
  // Also test candidate auth recovery aliases
  { method: 'POST', path: '/auth/forgot-password', name: 'Forgot Password (Alias)', body: { email: 'test@example.com' } },
  { method: 'POST', path: '/auth/reset-password', name: 'Reset Password (Alias)', body: { token: '123456', newPassword: 'password123' } },
  { method: 'DELETE', path: '/users/sample-user-id', name: 'Delete User ID (Direct)', body: {} },
  
  // Verification check on implemented core endpoints to compare live responses
  { method: 'GET', path: '/delivery/earnings', name: 'Rider Earnings (Reference Check)' },
  { method: 'GET', path: '/orders/broadcasts', name: 'Broadcasts (Reference Check)' },
  { method: 'GET', path: '/notifications', name: 'Notifications (Reference Check)' },
];

function testEndpoint(ep) {
  return new Promise((resolve) => {
    const url = new URL(BASE_URL + ep.path);
    const postData = ep.body ? JSON.stringify(ep.body) : '';

    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname,
      method: ep.method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(ep.body ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
      },
      timeout: 10000,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        const isHtml = data.trim().startsWith('<!doctype html') || data.trim().startsWith('<html');
        let parsed = null;
        if (!isHtml) {
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data.slice(0, 100);
          }
        }
        resolve({
          ...ep,
          statusCode: res.statusCode,
          isHtml,
          data: isHtml ? '(Returned HTML SPA fallback)' : parsed,
        });
      });
    });

    req.on('error', (e) => {
      resolve({
        ...ep,
        statusCode: 'ERROR',
        error: e.message,
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        ...ep,
        statusCode: 'TIMEOUT',
      });
    });

    if (ep.body) {
      req.write(postData);
    }
    req.end();
  });
}

async function runAll() {
  console.log('Testing endpoints against:', BASE_URL);
  console.log('====================================================');
  for (const ep of endpointsToTest) {
    const result = await testEndpoint(ep);
    const statusIcon =
      result.statusCode === 200 || result.statusCode === 201
        ? '✅'
        : result.statusCode === 401 || result.statusCode === 403 || result.statusCode === 400 || result.statusCode === 404
        ? '🔒'
        : '❌';

    console.log(`${statusIcon} [${result.method}] ${result.path}`);
    console.log(`   Name: ${result.name}`);
    console.log(`   HTTP Status: ${result.statusCode} ${result.isHtml ? '(HTML Fallback - NOT implemented on server)' : ''}`);
    console.log(`   Response: ${JSON.stringify(result.data)}`);
    console.log('----------------------------------------------------');
  }
}

runAll();
