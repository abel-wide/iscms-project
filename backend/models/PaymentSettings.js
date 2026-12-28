const mongoose = require('mongoose');

const paymentSettingsSchema = new mongoose.Schema({
  // The current active deadline set by admin
  currentDueDate: {
    type: Date,
    required: true
  },
  periodLabel: {
    type: String,
    required: true
    // e.g., "October 2026"
  },
  baseAmount: {
    type: Number,
    required: true,
    min: 0,
    default: 1500
    // 1500 Birr per student per 30-day monthly period
  },
  // Penalty rules by days late after the 30-day payment window
  penaltyRules: {
    type: Map,
    of: Number,
    default: {
      '1': 200,
      '2': 400,
      '3': 500,
      '4': 500
    }
    // Day 1 -> 200 Birr, Day 2 -> 400 Birr, Day 3-4 -> 500 Birr
    // 5+ days -> payment blocked (in-person required)
  },
  // After this many days late, payment is blocked
  blockAfterDays: {
    type: Number,
    default: 5
  },
  activatedAt: {
    type: Date,
    default: Date.now
  },
  closedAt: {
    type: Date,
    default: null
  },
  closedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  setBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('PaymentSettings', paymentSettingsSchema);