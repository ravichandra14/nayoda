import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['primary', 'success', 'warning', 'info'], default: 'info' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  unread: { type: Boolean, default: true },
  date: { type: String, default: () => new Date().toLocaleDateString([], { month: 'short', day: '2-digit' }) }
}, {
  timestamps: true
});

export const Notification = mongoose.model('Notification', notificationSchema);
