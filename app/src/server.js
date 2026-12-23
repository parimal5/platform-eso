import http from 'node:http';

const port = Number(process.env.PORT || 3000);

function getSecretStatus() {
  return {
    dbUsernameConfigured: Boolean(process.env.DB_USERNAME),
    dbPasswordConfigured: Boolean(process.env.DB_PASSWORD),
    ready: Boolean(process.env.DB_USERNAME && process.env.DB_PASSWORD),
  };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  res.setHeader('content-type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.writeHead(405);
    return res.end(JSON.stringify({ error: 'method_not_allowed' }));
  }

  if (url.pathname === '/health') {
    res.writeHead(200);
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  if (url.pathname === '/ready') {
    const status = getSecretStatus();
    res.writeHead(status.ready ? 200 : 503);
    return res.end(JSON.stringify({ status: status.ready ? 'ready' : 'not_ready' }));
  }

  if (url.pathname === '/config') {
    const status = getSecretStatus();
    res.writeHead(200);
    // Deliberately expose presence only; never return secret values.
    return res.end(JSON.stringify({ application: 'secureapp', secrets: status }));
  }

  res.writeHead(200);
  return res.end(JSON.stringify({
    application: 'secureapp',
    message: 'External Secrets Operator learning project',
    endpoints: ['/health', '/ready', '/config'],
  }));
});

server.listen(port, '0.0.0.0', () => {
  console.log(`secureapp listening on port ${port}`);
});
