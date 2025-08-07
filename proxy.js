const express = require('express');
const request = require('request');
const fs = require('fs');
const app = express();

// Hàm tạo IP random
function randomIP() {
  return Array(4).fill(0).map(() => Math.floor(Math.random() * 256)).join('.');
}

// Hàm đọc file ua.txt và chọn ngẫu nhiên 1 UA
function randomUA() {
  try {
    const agents = fs.readFileSync('ua.txt', 'utf-8')
      .split('\n')
      .map(ua => ua.trim())
      .filter(ua => ua.length > 0);

    if (agents.length === 0) return 'Mozilla/5.0 (default)';
    return agents[Math.floor(Math.random() * agents.length)];
  } catch (err) {
    console.error('[ERROR] Đọc ua.txt:', err);
    return 'Mozilla/5.0 (fallback)';
  }
}

app.get('/fetch', (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).send('Thiếu URL');

  const ip = randomIP();
  const ua = randomUA();

  console.log(`[FETCH] ${url} | IP: ${ip} | UA: ${ua}`);

  request({
    url,
    headers: {
      'X-Forwarded-For': ip,
      'User-Agent': ua,
    }
  })
    .on('error', err => res.status(500).send('Lỗi fetch: ' + err.message))
    .pipe(res);
});

app.listen(9999, () => {
  console.log('🎭 Fake IP & UA Proxy: http://localhost:9999/fetch?url=http://target.com');
});
