const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authController = {
  // First login/Register
  register: async (req, res) => {
    try {
      const { email, password, dob, name } = req.body;
      let user = await User.findOne({ email });
      if (user) return res.status(400).json({ message: 'User already exists' });

      user = new User({ email, password, dob, name });
      
      // Generate partial userId (e.g., CS-2024-XXXX)
      const count = await User.countDocuments();
      user.userId = `CS-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;
      
      await user.save();
      
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.status(201).json({ token, user: { id: user._id, name: user.name, role: user.role, userId: user.userId } });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  login: async (req, res) => {
    try {
      const { identifier, password } = req.body; // Can be email or userId
      const user = await User.findOne({ 
        $or: [{ email: identifier }, { userId: identifier }] 
      });

      if (!user) return res.status(400).json({ message: 'User not found' });
      if (user.isBlocked) return res.status(403).json({ message: 'Your account is restricted' });

      const isMatch = await user.comparePassword(password);
      if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.json({ token, user: { id: user._id, name: user.name, role: user.role, userId: user.userId } });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = authController;
