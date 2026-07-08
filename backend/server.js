const env = require('./src/config/env');

env.validateEnv();

const app = require('./src/app');

app.listen(env.port, () => {
  console.log(`Task Manager API listening on port ${env.port}`);
});
