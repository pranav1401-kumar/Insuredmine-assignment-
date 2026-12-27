require('dotenv').config({ quiet: true });

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/insurance',
  cpuLimit: Number(process.env.CPU_LIMIT) || 70,
  cpuCheckMs: Number(process.env.CPU_CHECK_MS) || 2000,
  cpuBreachCount: Number(process.env.CPU_BREACH_COUNT) || 3,
  tzOffset: process.env.TZ_OFFSET || '+05:30'
};
