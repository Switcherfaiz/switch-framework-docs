require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const switchFrameworkBackend = require('switch-framework-backend');

switchFrameworkBackend.config({
  PORT: process.env.PORT ? Number(process.env.PORT) : 3000,
  staticRoot: __dirname,
  session: {
    secret: process.env.SESSION_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false
  }
});

const app = switchFrameworkBackend();

app.initServer((server) => {
  server.use((req, res, next) => {
    console.log('Incoming request:', req.method, req.url);
    next();
  });


  const restrictConfig = {
    public: ['/', '/login'],
    rules: [
      { prefix: '/admin', roles: ['admin'] },
      { prefix: '/billing', roles: ['billing', 'admin'] },
      { path: '/login', roles: ['*'] }
    ]
  };
  
  server.use(switchFrameworkBackend.checkRestrict(restrictConfig));

  server.get('/docs', (req, res) => {
    res.redirect(301, '/docs/introduction');
  });

  const previewModules = new Map();
  server.post('/preview-store', (req, res) => {
    const code = String(req.body?.code || '');
    if (!code.trim()) return res.status(400).json({ error: 'No code provided' });
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    previewModules.set(id, code);
    setTimeout(() => previewModules.delete(id), 5 * 60 * 1000);
    return res.json({ id });
  });
  server.get('/preview-store/:id.js', (req, res) => {
    const code = previewModules.get(req.params.id);
    if (!code) return res.status(404).type('text/plain').send('Preview module expired');
    res.set('Cache-Control', 'no-store');
    return res.type('application/javascript; charset=utf-8').send(code);
  });

  const codeHighlighter = require('./routes/codeHighlighter.js');
  server.use('/codehighlighter', codeHighlighter);

  server.use((req, res, next) => {
    if (req.method !== 'GET' || !req.path.startsWith('/docs/') || !req.path.endsWith('.md')) {
      return next();
    }
    const rel = req.path.slice('/docs/'.length);
    const filePath = path.join(__dirname, 'docs', rel);
    if (!fs.existsSync(filePath)) return res.status(404).send('File not found');
    return res.type('text/plain; charset=utf-8').send(fs.readFileSync(filePath, 'utf8'));
  });
});
