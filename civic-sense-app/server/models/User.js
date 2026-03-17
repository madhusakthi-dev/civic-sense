const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  userId: {
    type: String,
    unique: true,
    sparse: true // Citizen gets this after first setup
  },
  password: {
    type: String,
    required: true
  },
  dob: {
    type: Date,
    required: true
  },
  role: {
    type: String,
    enum: ['CITIZEN', 'ADMIN', 'MUNICIPAL', 'DEPT_HEAD'],
    default: 'CITIZEN'
  },
  name: {
    type: String,
    required: true
  },
  address: String,
  phone: String,
  isBlocked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
