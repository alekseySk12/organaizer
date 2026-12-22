const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const yaml = require('js-yaml');

const config = require('./config');
const HttpError = require('./utils/httpError');
const errorHandler = require('./middleware/errorHandler');
const { auth, requireRole } = require('./middleware/auth');

const app = express();

// Swagger UI использует встроенные скрипты, поэтому подключается до helmet с CSP
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(yaml.load(fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8'))));

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

// 10 неудачных попыток за 15 минут с одного IP (успешные запросы не считаются)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.env === 'test' ? 10000 : 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new HttpError(429, 'TOO_MANY_REQUESTS', 'Слишком много попыток, повторите позже'))
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/users', auth, require('./routes/users'));
app.use('/api/dashboard', auth, require('./routes/dashboard'));
app.use('/api/tasks', auth, require('./routes/tasks'));
app.use('/api/events', auth, require('./routes/events'));
app.use('/api/notes', auth, require('./routes/notes'));
app.use('/api/categories', auth, require('./routes/categories'));
app.use('/api/tags', auth, require('./routes/tags'));
app.use('/api/admin', auth, requireRole('admin'), require('./routes/admin'));

app.use('/api', (req, res, next) => next(new HttpError(404, 'NOT_FOUND', 'Маршрут не найден')));
app.use(errorHandler);

module.exports = app;
