const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(302, { Location: 'http://localhost:3000' + req.url });
  res.end();
});

server.listen(3001, () => {
  console.log('[Redirector] Forwarding http://localhost:3001 -> http://localhost:3000');
});
