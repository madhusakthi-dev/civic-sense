require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing
    await User.deleteMany({ role: { $ne: 'CITIZEN' } });

    const admin = new User({
      name: 'System Admin',
      email: 'admin@civicsense.com',
      password: 'adminpassword', // Will be hashed by pre-save hook
      dob: new Date('1985-01-01'),
      role: 'ADMIN',
      userId: 'ADMIN-001'
    });

    const municipal = new User({
      name: 'Municipal Head',
      email: 'municipal@civicsense.com',
      password: 'municipalpassword',
      dob: new Date('1990-01-01'),
      role: 'MUNICIPAL',
      userId: 'MUNI-001'
    });

    await admin.save();
    await municipal.save();

    console.log('Seed successful:');
    console.log('Admin: admin@civicsense.com / adminpassword');
    console.log('Municipal: municipal@civicsense.com / municipalpassword');
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
