const { Schema, model } = require('mongoose');

const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const options = { timestamps: true, versionKey: false };

const agentSchema = new Schema({ name: { type: String, required: true, unique: true } }, options);

const userSchema = new Schema({
  firstName: { type: String, required: true },
  dob: Date,
  address: String,
  phoneNumber: String,
  state: String,
  zipCode: String,
  email: String,
  gender: String,
  userType: String,
  agentId: { type: Schema.Types.ObjectId, ref: 'Agent' }
}, options);
userSchema.index({ firstName: 1, email: 1 }, { unique: true });

const accountSchema = new Schema({ accountName: { type: String, required: true }, userId: ref('User') }, options);
accountSchema.index({ accountName: 1, userId: 1 }, { unique: true });

const categorySchema = new Schema({ categoryName: { type: String, required: true, unique: true } }, options);
const carrierSchema = new Schema({ companyName: { type: String, required: true, unique: true } }, options);

const policySchema = new Schema({
  policyNumber: { type: String, required: true, unique: true },
  startDate: Date,
  endDate: Date,
  premiumAmount: Number,
  categoryId: ref('PolicyCategory'),
  carrierId: ref('PolicyCarrier'),
  userId: { ...ref('User'), index: true }
}, options);

const scheduledJobSchema = new Schema({
  message: { type: String, required: true },
  runAt: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' }
}, options);
scheduledJobSchema.index({ status: 1, runAt: 1 });

const messageSchema = new Schema({ message: String, scheduledFor: Date }, options);

module.exports = {
  Agent: model('Agent', agentSchema),
  User: model('User', userSchema),
  Account: model('Account', accountSchema),
  PolicyCategory: model('PolicyCategory', categorySchema),
  PolicyCarrier: model('PolicyCarrier', carrierSchema),
  Policy: model('Policy', policySchema),
  ScheduledJob: model('ScheduledJob', scheduledJobSchema),
  Message: model('Message', messageSchema)
};
