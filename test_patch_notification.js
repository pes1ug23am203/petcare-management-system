import http from 'http';

const data = JSON.stringify({ isRead: true });

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/notification/1',
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let responseData = '';
  res.on('data', (chunk) => responseData += chunk);
  res.on('end', () => {
    console.log('Response:', responseData);
  });
});

req.on('error', (e) => console.error('Error:', e));
req.write(data);
req.end();
