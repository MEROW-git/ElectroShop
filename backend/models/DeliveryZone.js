const mongoose = require('mongoose');

const deliveryZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['Capital', 'Province'],
    required: true
  },
  shippingPrice: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DeliveryZone', deliveryZoneSchema);
