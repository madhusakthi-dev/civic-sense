const Issue = require('../models/Issue');
const Notification = require('../models/Notification');

const issueController = {
  reportIssue: async (req, res) => {
    try {
      const { title, description, category, address } = req.body;
      const lat = req.body.lat ? parseFloat(req.body.lat) : null;
      const lng = req.body.lng ? parseFloat(req.body.lng) : null;

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      if (!imageUrl) {
        return res.status(400).json({ message: 'Incident evidence (image) is required' });
      }

      if (!address) {
        return res.status(400).json({ message: 'Location address is required' });
      }

      // Check for repeated issues in same vicinity (Priority Detection) - Only if GPS available
      if (lat !== null && lng !== null) {
        const radius = 0.001; // Approx 100 meters
        let existingIssue = await Issue.findOne({
          category,
          'location.lat': { $gt: lat - radius, $lt: lat + radius },
          'location.lng': { $gt: lng - radius, $lt: lng + radius },
          status: { $ne: 'RESOLVED' }
        });

        if (existingIssue) {
          if (!existingIssue.reporters.includes(req.user.id)) {
            existingIssue.priorityScore += 1;
            existingIssue.reporters.push(req.user.id);
            await existingIssue.save();
          }
          return res.status(200).json({ message: 'Issue reported and linked to existing record', issue: existingIssue });
        }
      }

      const newIssue = new Issue({
        title,
        description,
        category,
        image: imageUrl,
        location: { lat, lng, address },
        reportedBy: req.user.id,
        reporters: [req.user.id]
      });

      await newIssue.save();
      res.status(201).json(newIssue);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  getMyIssues: async (req, res) => {
    try {
      const issues = await Issue.find({ reporters: req.user.id }).sort({ createdAt: -1 });
      res.json(issues);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  getAllIssues: async (req, res) => {
    try {
      const issues = await Issue.find().populate('reportedBy', 'name email').sort({ priorityScore: -1, createdAt: -1 });
      res.json(issues);
    } catch (error) {
      console.error('Error in getAllIssues:', error);
      res.status(500).json({ message: error.message });
    }
  }
};

module.exports = issueController;
