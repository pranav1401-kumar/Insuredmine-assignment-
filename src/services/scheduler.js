const { ScheduledJob, Message } = require('../models');

module.exports = () => {
  let busy = false;

  setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      const jobs = await ScheduledJob.find({ status: 'pending', runAt: { $lte: new Date() } }).limit(100);
      for (const job of jobs) {
        await Message.updateOne(
          { _id: job._id },
          { $setOnInsert: { message: job.message, scheduledFor: job.runAt } },
          { upsert: true }
        );
        await job.updateOne({ status: 'completed' });
      }
    } catch (err) {
      console.error('Scheduler error:', err.message);
    } finally {
      busy = false;
    }
  }, 1000);
};
