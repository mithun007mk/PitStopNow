const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 1000 }
});

counterSchema.statics.getNextTicketCode = async function () {
  const counter = await this.findByIdAndUpdate(
    'service_ticket',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `PSN-${counter.seq}`;
};

module.exports = mongoose.model('Counter', counterSchema);
