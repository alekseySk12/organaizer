const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`API запущен: http://localhost:${config.port}/api (документация: /api/docs)`);
});
