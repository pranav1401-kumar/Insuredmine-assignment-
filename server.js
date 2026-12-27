const cluster = require('cluster');
const env = require('./src/config/env');

if (cluster.isPrimary) {
  let stopping = false;
  cluster.fork();

  cluster.on('exit', (worker, code) => {
    if (stopping) return process.exit(0);
    console.log(`Server ${worker.process.pid} exited with code ${code}, restarting`);
    setTimeout(() => cluster.fork(), 1000);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      stopping = true;
      for (const worker of Object.values(cluster.workers)) worker.process.kill(signal);
      if (!Object.keys(cluster.workers).length) process.exit(0);
    });
  }
} else {
  const app = require('./src/app');
  const connectDb = require('./src/config/db');
  const startCpuMonitor = require('./src/services/cpuMonitor');
  const startScheduler = require('./src/services/scheduler');

  connectDb(env.mongoUri)
    .then(() => {
      const server = app.listen(env.port, () => console.log(`Server ${process.pid} listening on ${env.port}`));
      startScheduler();
      startCpuMonitor(() => {
        server.close(() => process.exit(1));
        setTimeout(() => process.exit(1), 5000);
      });
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
