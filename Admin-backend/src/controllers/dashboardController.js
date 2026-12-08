const Project = require('../models/Project');
const Category = require('../models/Category');
const TeamMember = require('../models/TeamMember');
const ContactMessage = require('../models/ContactMessage');

async function getDashboard(_req, res, next) {
  try {
    const [totalProjects, categories, teamMembers, featuredProjects, emailEnquiries, recentProjects, recentEmails] =
      await Promise.all([
        Project.countDocuments(),
        Category.countDocuments(),
        TeamMember.countDocuments(),
        Project.countDocuments({ featured: true }),
        ContactMessage.countDocuments({ status: { $ne: 'archived' } }),
        Project.find().sort({ createdAt: -1 }).limit(5).lean(),
        ContactMessage.find().sort({ submittedAt: -1, createdAt: -1 }).limit(5).lean(),
      ]);

    return res.json({
      success: true,
      data: {
        statistics: { totalProjects, categories, teamMembers, featuredProjects, emailEnquiries },
        recentProjects,
        recentEmails,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboard };
