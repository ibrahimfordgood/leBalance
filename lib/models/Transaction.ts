import mongoose from 'mongoose';
import type { Transaction, TransactionType, Category } from '@/lib/lebalance/types';

const TransactionSchema = new mongoose.Schema<Transaction & { deviceId: string }>({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  deviceId: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
    enum: [
      'food', 'transport', 'airtime', 'utilities', 'rent', 'health', 
      'education', 'entertainment', 'clothing', 'family', 'business', 
      'other_expense', 'salary', 'business_income', 'gift', 'loan_received', 'other_income'
    ],
  },
  note: {
    type: String,
    trim: true,
    default: '',
  },
  timestamp: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Number,
    required: true,
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret: any) {
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Index for better query performance
TransactionSchema.index({ deviceId: 1, timestamp: -1 });
TransactionSchema.index({ type: 1 });
TransactionSchema.index({ category: 1 });

export default mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);
