const env = require('../config/env');

module.exports = (onLimit) => {
  let usage = process.cpuUsage();
  let time = process.hrtime.bigint();
  let breaches = 0;

  const timer = setInterval(() => {
    const diff = process.cpuUsage(usage);
    const now = process.hrtime.bigint();
    const elapsed = Number(now - time) / 1000;
    const percent = ((diff.user + diff.system) / elapsed) * 100;
    usage = process.cpuUsage();
    time = now;

    breaches = percent >= env.cpuLimit ? breaches + 1 : 0;
    if (breaches) console.log(`CPU at ${percent.toFixed(1)}% (${breaches}/${env.cpuBreachCount})`);

    if (breaches >= env.cpuBreachCount) {
      clearInterval(timer);
      onLimit();
    }
  }, env.cpuCheckMs);
};
