import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  projectName: { type: String, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  raisedBy: { type: String, enum: ['Client', 'Freelancer'], required: true },
  status: { type: String, enum: ['Under Review', 'Resolved'], default: 'Under Review' },
  date: { type: String, default: () => new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' }) },
  amount: { type: String, required: true },
  description: { type: String, required: true },
  ruling: { type: String, enum: ['Refund to Client', 'Release to Freelancer'], default: null },
  verdict: { type: String, default: '' }
}, {
  timestamps: true
});

export const Dispute = mongoose.model('Dispute', disputeSchema);
