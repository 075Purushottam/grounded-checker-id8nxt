'use strict';

// Build and serve the same static files that Pages will publish.
require('./build');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {
  '/index.html': 'text/html; charset=utf-8',
  '/styles.css': 'text/css; charset=utf-8',
  '/checker.js': 'text/javascript; charset=utf-8',
  '/examples.js': 'text/javascript; charset=utf-8',
  '/app.js': 'text/javascript; charset=utf-8'
};
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? '/index.html' : pathname;
  if (!Object.hasOwn(types, file)) { response.writeHead(404); response.end('Not found'); return; }
  response.writeHead(200, { 'Content-Type': types[file] });
  fs.createReadStream(path.join(__dirname, 'dist', file.slice(1))).pipe(response);
});
server.listen(process.env.PORT || 4173, '127.0.0.1', () => {
  console.log(`Open http://127.0.0.1:${server.address().port}`);
});
