const Issue = require('../models/Issue');
const Notification = require('../models/Notification');

const municipalController = {
  updateStatus: async (req, res) => {
    try {
      const { issueId } = req.params;
      const { status, comment, estimatedCompletion } = req.body;

      const updateData = { status };
      if (estimatedCompletion) updateData['assignedTo.estimatedCompletion'] = estimatedCompletion;

      const issue = await Issue.findById(issueId);
      issue.status = status;
      if (estimatedCompletion) issue.assignedTo.estimatedCompletion = estimatedCompletion;
      
      issue.comments.push({
        text: comment,
        updatedBy: req.user.id,
        statusAtTime: status
      });

      await issue.save();

      // Notify reporters
      const notifications = issue.reporters.map(userId => ({
        recipient: userId,
        message: `Issue "${issue.title}" status updated to ${status}. Comment: ${comment}`,
        issueId: issue._id,
        type: 'STATUS_UPDATE'
      }));
      await Notification.insertMany(notifications);

      res.json(issue);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  getDepartmentIssues: async (req, res) => {
    try {
      const { department } = req.user; // Assuming user model has department for MUNICIPAL role
      const issues = await Issue.find({ 'assignedTo.department': department }).sort({ priorityScore: -1 });
      res.json(issues);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = municipalController;
