const env = require('../config/env');
const { ScheduledJob } = require('../models');

const parseRunAt = (day, time) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const calendar = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(calendar.getTime()) || !calendar.toISOString().startsWith(day)) return null;
  return new Date(`${day}T${time}:00${env.tzOffset}`);
};

exports.schedule = async (req, res) => {
  const { message, day, time } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ message: 'message is required' });
  }

  const runAt = parseRunAt(day, time);
  if (!runAt) return res.status(400).json({ message: 'Use day as YYYY-MM-DD and time as HH:mm' });
  if (runAt <= new Date()) return res.status(400).json({ message: 'day and time must be in the future' });

  const job = await ScheduledJob.create({ message: message.trim(), runAt });
  res.status(202).json({ message: 'Message scheduled', id: job._id, runAt });
};
