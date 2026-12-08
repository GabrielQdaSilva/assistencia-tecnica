/**
 * Simple proxy server to forward /api/* to json-server
 */
const http = require('http');
const { URL } = require('url');

const PORT = 8081;
const TARGET = 'http://localhost:3000';

const server = http.createServer((req, res) => {
  const url = new URL(req.url, TARGET);
  
  // Forward the request to json-server, stripping /api prefix
  const path = req.url.startsWith('/api/') ? req.url.substring(5) : req.url;
  
  const options = {
    hostname: url.hostname.replace('localhost', '127.0.0.1'),
    port: 3000,
    path: path,
    method: req.method,
    headers: { ...req.headers, host: 'localhost:3000' }
  };
  
  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  
  req.pipe(proxyReq);
  
  proxyReq.on('error', (e) => {
    console.error('Proxy error:', e.message);
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Proxy error: ' + e.message }));
  });
});

server.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});