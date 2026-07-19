import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: String, required: true },
  status: { type: String, required: true, enum: ['pending', 'review', 'completed'], default: 'pending' },
  date: { type: String },
  submittedFile: { type: String },
  submittedNotes: { type: String },
  feedback: { type: String },
  paid: { type: Boolean, default: false }
});

const logSchema = new mongoose.Schema({
  date: { type: String, default: () => new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' }) },
  text: { type: String, required: true }
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'Web Development' },
  tags: [{ type: String }],
  location: { type: String, default: 'Remote' },
  experience: { type: String, enum: ['Entry Level', 'Intermediate', 'Expert'], default: 'Intermediate' },
  paymentType: { type: String, enum: ['Fixed Price', 'Hourly'], default: 'Fixed Price' },
  budget: { type: String, required: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  clientName: { type: String, required: true },
  freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  freelancerName: { type: String, default: null },
  deadline: { type: String },
  daysRemaining: { type: Number, default: 30 },
  progress: { type: Number, default: 0 },
  status: { type: String, required: true, enum: ['Pending Approval', 'Open', 'In Progress', 'Needs Action', 'Under Dispute', 'Completed', 'Rejected'], default: 'Pending Approval' },
  statusColor: { type: String, default: 'info' },
  lastUpdate: { type: String, default: 'Just now' },
  files: [{ type: String }],
  milestones: [milestoneSchema],
  clientReviewed: { type: Boolean, default: false },
  freelancerReviewed: { type: Boolean, default: false },
  logs: [logSchema]
}, {
  timestamps: true
});

export const Project = mongoose.model('Project', projectSchema);
