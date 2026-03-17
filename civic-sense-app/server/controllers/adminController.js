const Issue = require('../models/Issue');
const User = require('../models/User');
const Notification = require('../models/Notification');

const adminController = {
  verifyIssue: async (req, res) => {
    try {
      const { issueId } = req.params;
      const issue = await Issue.findByIdAndUpdate(issueId, { status: 'VERIFIED' }, { new: true });
      
      // Notify original reporter
      await new Notification({
        recipient: issue.reportedBy,
        message: `Your reported issue "${issue.title}" has been VERIFIED.`,
        issueId: issue._id,
        type: 'VERIFICATION'
      }).save();

      res.json(issue);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  forwardIssue: async (req, res) => {
    try {
      const { issueId } = req.params;
      const { department } = req.body;
      const issue = await Issue.findByIdAndUpdate(issueId, { 
        'assignedTo.department': department,
        status: 'VERIFIED' 
      }, { new: true });

      res.json(issue);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  getAnalytics: async (req, res) => {
    try {
      const stats = await Issue.aggregate([
        { $group: { _id: "$assignedTo.department", count: { $sum: 1 } } }
      ]);
      const statusStats = await Issue.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);
      res.json({ departmental: stats, status: statusStats });
    } catch (error) {
      console.error('Error in getAnalytics:', error);
      res.status(500).json({ message: error.message });
    }
  },

  getUsers: async (req, res) => {
    try {
      const users = await User.find({ role: 'CITIZEN' }).select('-password');
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  toggleBlockUser: async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      user.isBlocked = !user.isBlocked;
      await user.save();
      res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}` });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = adminController;
