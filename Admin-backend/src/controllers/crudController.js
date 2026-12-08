const TeamMember = require('../models/TeamMember');
const ContactMessage = require('../models/ContactMessage');
const Settings = require('../models/Settings');
const slugify = require('../utils/slugify');

function createCrudController(Model, options = {}) {
  return {
    list: async (req, res, next) => {
      try {
        const filter = options.listFilter ? options.listFilter(req) : {};
        const data = await Model.find(filter).sort({ createdAt: -1 });
        return res.json({ success: true, count: data.length, data });
      } catch (error) { return next(error); }
    },
    get: async (req, res, next) => {
      try {
        const item = await Model.findById(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
        return res.json({ success: true, data: item });
      } catch (error) { return next(error); }
    },
    create: async (req, res, next) => {
      try {
        const payload = { ...req.body };
        if (options.slug) payload.slug = slugify(payload.slug || payload.name || payload.title);
        const item = await Model.create(payload);
        return res.status(201).json({ success: true, data: item });
      } catch (error) { return next(error); }
    },
    update: async (req, res, next) => {
      try {
        const payload = { ...req.body };
        if (options.slug && (payload.slug || payload.name || payload.title)) {
          payload.slug = slugify(payload.slug || payload.name || payload.title);
        }
        const item = await Model.findByIdAndUpdate(req.params.id, payload, {
          new: true, runValidators: true,
        });
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
        return res.json({ success: true, data: item });
      } catch (error) { return next(error); }
    },
    remove: async (req, res, next) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: 'Record not found.' });
        return res.json({ success: true, message: 'Record deleted.' });
      } catch (error) { return next(error); }
    },
  };
}

const team = createCrudController(TeamMember);

async function listEmails(req, res, next) {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const data = await ContactMessage.find(filter).sort({ submittedAt: -1, createdAt: -1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

async function updateEmail(req, res, next) {
  try {
    const payload = {};
    if (['new', 'read', 'archived'].includes(req.body.status)) {
      payload.status = req.body.status;
      payload.readAt = req.body.status === 'read' ? new Date() : null;
    }
    const item = await ContactMessage.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!item) return res.status(404).json({ success: false, message: 'Email enquiry not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function getSettings(_req, res, next) {
  try {
    const settings = await Settings.findOneAndUpdate({}, {}, { new: true, upsert: true, setDefaultsOnInsert: true });
    return res.json({ success: true, data: settings });
  } catch (error) { return next(error); }
}

async function updateSettings(req, res, next) {
  try {
    const settings = await Settings.findOneAndUpdate({}, req.body, {
      new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true,
    });
    return res.json({ success: true, data: settings });
  } catch (error) { return next(error); }
}

module.exports = {
  team, listEmails, updateEmail, getSettings, updateSettings,
};
