import mongoose from 'mongoose';

const proposalSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancerName: { type: String, required: true },
  freelancerTitle: { type: String },
  freelancerLocation: { type: String },
  freelancerRating: { type: Number, default: 5.0 },
  freelancerSuccessRate: { type: String, default: '100%' },
  bidAmount: { type: String, required: true },
  estimatedTime: { type: String, required: true },
  coverLetter: { type: String, required: true },
  status: { type: String, required: true, enum: ['Pending', 'Shortlisted', 'Counter-Offered', 'Hired', 'Rejected'], default: 'Pending' },
  negotiable: { type: Boolean, default: false },
  submitted: { type: String, default: () => new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' }) }
}, {
  timestamps: true
});

export const Proposal = mongoose.model('Proposal', proposalSchema);
