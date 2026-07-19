import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Owner of the transaction records
  name: { type: String, required: true },
  amount: { type: String, required: true },
  type: { type: String, required: true }, // 'Milestone Release', 'Withdrawal', etc.
  status: { type: String, enum: ['Completed', 'Pending', 'Failed'], default: 'Completed' },
  date: { type: String, default: () => new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' }) }
}, {
  timestamps: true
});

export const Transaction = mongoose.model('Transaction', transactionSchema);
