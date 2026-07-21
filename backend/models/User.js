import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false },
  firebaseUid: { type: String, sparse: true },
  googleId: { type: String, sparse: true },
  role: { type: String, required: true, enum: ['client', 'freelancer', 'admin'] },
  companyName: { type: String },
  title: { type: String },
  hourlyRate: { type: String, default: '₹1,500/hr' },
  totalEarned: { type: String, default: '₹0' },
  jobsCompleted: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0 },
  reviews: { type: Number, default: 0 },
  location: { type: String, default: 'Remote' },
  memberSince: { type: String, default: () => new Date().getFullYear().toString() },
  jobsPosted: { type: Number, default: 0 },
  totalSpent: { type: String, default: '₹0' },
  avatar: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
  skills: [{ type: String }],
  bio: { type: String },
  resume: { type: String },
  resumeName: { type: String },
  portfolio: [{
    title: { type: String },
    link: { type: String },
    description: { type: String }
  }]
}, {
  timestamps: true
});

export const User = mongoose.model('User', userSchema);
