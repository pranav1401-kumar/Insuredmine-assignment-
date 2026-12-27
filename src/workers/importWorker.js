const { workerData, parentPort } = require('worker_threads');
const mongoose = require('mongoose');
const connectDb = require('../config/db');
const readFile = require('../utils/fileReader');
const { Agent, User, Account, PolicyCategory, PolicyCarrier, Policy } = require('../models');

const clean = (value) => String(value ?? '').trim();

const toDate = (value) => {
  const date = new Date(clean(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
};

const upsert = async (Model, docs, keys) => {
  const keyOf = (doc) => keys.map((key) => String(doc[key] ?? '')).join('|');
  const unique = [...new Map(docs.map((doc) => [keyOf(doc), doc])).values()];
  await Model.init();
  await Model.bulkWrite(unique.map((doc) => ({
    updateOne: {
      filter: Object.fromEntries(keys.map((key) => [key, doc[key]])),
      update: { $set: doc },
      upsert: true
    }
  })));
  const saved = await Model.find({ [keys[0]]: { $in: unique.map((doc) => doc[keys[0]]) } }).lean();
  return new Map(saved.map((doc) => [keyOf(doc), doc._id]));
};

const run = async () => {
  const all = await readFile(workerData.filePath, workerData.fileName);
  const rows = all.filter((row) =>
    ['firstname', 'policy_number', 'category_name', 'company_name'].every((field) => clean(row[field])));
  if (!rows.length) throw new Error('No valid rows found in file');

  await connectDb(workerData.mongoUri);

  const agents = await upsert(Agent, rows.filter((r) => clean(r.agent)).map((r) => ({ name: clean(r.agent) })), ['name']);
  const categories = await upsert(PolicyCategory, rows.map((r) => ({ categoryName: clean(r.category_name) })), ['categoryName']);
  const carriers = await upsert(PolicyCarrier, rows.map((r) => ({ companyName: clean(r.company_name) })), ['companyName']);

  const userKey = (r) => `${clean(r.firstname)}|${clean(r.email)}`;
  const users = await upsert(User, rows.map((r) => ({
    firstName: clean(r.firstname),
    email: clean(r.email),
    dob: toDate(r.dob),
    address: clean(r.address),
    phoneNumber: clean(r.phone),
    state: clean(r.state),
    zipCode: clean(r.zip),
    gender: clean(r.gender),
    userType: clean(r.userType),
    agentId: agents.get(clean(r.agent))
  })), ['firstName', 'email']);

  const accounts = await upsert(Account, rows.filter((r) => clean(r.account_name)).map((r) => ({
    accountName: clean(r.account_name),
    userId: users.get(userKey(r))
  })), ['accountName', 'userId']);

  const policies = await upsert(Policy, rows.map((r) => ({
    policyNumber: clean(r.policy_number),
    startDate: toDate(r.policy_start_date),
    endDate: toDate(r.policy_end_date),
    premiumAmount: Number(r.premium_amount) || 0,
    categoryId: categories.get(clean(r.category_name)),
    carrierId: carriers.get(clean(r.company_name)),
    userId: users.get(userKey(r))
  })), ['policyNumber']);

  return {
    totalRows: all.length,
    skippedRows: all.length - rows.length,
    agents: agents.size,
    users: users.size,
    accounts: accounts.size,
    categories: categories.size,
    carriers: carriers.size,
    policies: policies.size
  };
};

run()
  .then((summary) => parentPort.postMessage({ summary }))
  .catch((err) => parentPort.postMessage({ error: err.message }))
  .finally(() => mongoose.disconnect());
