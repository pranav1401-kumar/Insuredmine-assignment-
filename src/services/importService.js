const path = require('path');
const { Worker } = require('worker_threads');
const env = require('../config/env');

module.exports = (file) => new Promise((resolve, reject) => {
  const worker = new Worker(path.join(__dirname, '../workers/importWorker.js'), {
    workerData: { filePath: file.path, fileName: file.originalname, mongoUri: env.mongoUri }
  });
  worker.once('message', ({ summary, error }) => (error ? reject(new Error(error)) : resolve(summary)));
  worker.once('error', reject);
  worker.once('exit', (code) => reject(new Error(`Import worker stopped with code ${code}`)));
});
