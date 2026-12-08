const Category = require('../models/Category');
const Project = require('../models/Project');
const slugify = require('../utils/slugify');

async function list(_req, res, next) {
  try {
    const data = await Category.find().sort({ name: 1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

async function get(req, res, next) {
  try {
    const item = await Category.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Category not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  try {
    const name = (req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const slug = slugify(name);
    const exists = await Category.findOne({ $or: [{ name }, { slug }] });
    if (exists) {
      return res.status(409).json({ success: false, message: 'A category with this name already exists.' });
    }

    const item = await Category.create({
      name,
      slug,
      description: (req.body.description || '').trim(),
    });
    return res.status(201).json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  try {
    const payload = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      payload.name = req.body.name.trim();
      payload.slug = slugify(payload.name);
    }
    if (typeof req.body.description === 'string') {
      payload.description = req.body.description.trim();
    }

    const item = await Category.findByIdAndUpdate(req.params.id, payload, {
      new: true, runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Category not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  try {
    // Industrial foreign-key safety: refuse to delete a category still
    // referenced by at least one project, instead of silently orphaning
    // or cascading the reference.
    const inUseCount = await Project.countDocuments({ category: req.params.id });
    if (inUseCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete this category — it is used by ${inUseCount} project${inUseCount === 1 ? '' : 's'}. Reassign or delete those projects first.`,
      });
    }

    const item = await Category.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Category not found.' });
    return res.json({ success: true, message: 'Category deleted.' });
  } catch (error) { return next(error); }
}

module.exports = { list, get, create, update, remove };
