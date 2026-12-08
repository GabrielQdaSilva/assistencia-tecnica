/**
 * Simple static server with proxy to json-server
 * Serves Angular build from port 9000 with proxy to localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = 9000;
const DIST_DIR = path.join(__dirname, 'site', 'dist', 'site', 'browser');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  
  // Proxy /api/ and other routes to json-server
  const apiPaths = ['/api/', '/clientes', '/funcionarios', '/equipamentos', '/ordens', '/estoque', '/chamados', '/mensagens', '/relatorios'];
  const isApiRequest = apiPaths.some(p => url.pathname.startsWith(p));
  
  if (isApiRequest) {
    // Strip /api/ prefix and forward to json-server
    let apiPath = url.pathname;
    if (apiPath.startsWith('/api/')) {
      apiPath = apiPath.substring(5);
    }
    
    const options = {
      hostname: '127.0.0.1',
      port: 3000,
      path: apiPath,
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
    return;
  }
  
  // Serve static files
  let filePath = path.join(DIST_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
  
  // Handle index.html for SPA routes
  if (!path.extname(filePath)) {
    filePath += '/index.html';
  }
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Serve index.html for SPA routing
      fs.readFile(path.join(DIST_DIR, 'index.html'), (err2, data2) => {
        if (err2) {
          res.writeHead(500);
          res.end('Server Error');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data2);
      });
      return;
    }
    
    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpg',
      '.ico': 'image/x-icon'
    };
    
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});