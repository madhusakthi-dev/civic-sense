const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Potholes', 'Garbage accumulation', 'Broken streetlights', 'Water leakage', 'Drainage blockage', 'Other']
  },
  image: {
    type: String,
    required: true // Live camera capture only
  },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    address: { type: String, required: true }
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['REPORTED', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED'],
    default: 'REPORTED'
  },
  priorityScore: {
    type: Number,
    default: 1
  },
  assignedTo: {
    department: {
      type: String,
      enum: ['Road Maintenance Department', 'Waste Management Department', 'Water Supply Department', 'Electrical Maintenance Department', 'None'],
      default: 'None'
    },
    estimatedCompletion: Date
  },
  comments: [{
    text: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    statusAtTime: String,
    timestamp: { type: Date, default: Date.now }
  }],
  reporters: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true });

// Index for geo queries if needed, but primarily for priority calculation
issueSchema.index({ category: 1, 'location.lat': 1, 'location.lng': 1 });

module.exports = mongoose.model('Issue', issueSchema);
