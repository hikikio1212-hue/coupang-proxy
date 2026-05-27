const express = require('express');
const https = require('https');
const app = express();

app.use(express.json());

app.all('*', (req, res) => {
  try {
    let queryString = '';
    const params = req.query;
    if (params && Object.keys(params).length > 0) {
      queryString = '?' + Object.keys(params)
        .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
        .join('&');
    }

    const targetPath = req.path + queryString;

    const options = {
      hostname: 'api.coupang.com',
      path: targetPath,
      method: req.method,
      headers: {
        'Authorization': req.headers['authorization'] || '',
        'Content-Type': 'application/json',
        'Host': 'api.coupang.com'
      }
    };

    const proxyReq = https.request(options, (proxyRes) => {
      let data = '';
      proxyRes.on('data', chunk => data += chunk);
      proxyRes.on('end', () => {
        res.status(proxyRes.statusCode).send(data);
      });
    });

    proxyReq.on('error', (e) => {
      res.status(500).send('Error: ' + e.message);
    });

    if (req.method === 'POST' && req.body) {
      proxyReq.write(JSON.stringify(req.body));
    }

    proxyReq.end();
  } catch(e) {
    res.status(500).send('Error: ' + e.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`프록시 서버 실행중: ${PORT}`));
