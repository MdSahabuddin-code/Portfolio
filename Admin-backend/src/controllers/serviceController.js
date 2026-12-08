const mongoose = require('mongoose');
const Service = require('../models/Service');
const Category = require('../models/Category');
const slugify = require('../utils/slugify');

function isValidObjectId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

async function assertCategoryExists(categoryId) {
  if (!categoryId || !isValidObjectId(categoryId)) {
    return 'A valid category must be selected.';
  }
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) return 'The selected category does not exist.';
  return null;
}

function parsePrice(value, label) {
  const price = Number(value);
  if (value === undefined || value === null || value === '' || Number.isNaN(price) || price < 0) {
    return { error: `${label} must be a valid, non-negative number.` };
  }
  return { value: price };
}

function parseFeatures(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

async function generateUniqueSlug(title) {
  const base = slugify(title);
  let slug = base;
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Service.exists({ slug })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

async function list(_req, res, next) {
  try {
    const data = await Service.find().populate('category', 'name slug').sort({ createdAt: -1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

async function get(req, res, next) {
  try {
    const item = await Service.findById(req.params.id).populate('category', 'name slug');
    if (!item) return res.status(404).json({ success: false, message: 'Service not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  try {
    const { title, description, category } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'Service title is required.' });
    }
    if (!description?.trim()) {
      return res.status(400).json({ success: false, message: 'Service description is required.' });
    }

    const categoryError = await assertCategoryExists(category);
    if (categoryError) {
      return res.status(400).json({ success: false, message: categoryError });
    }

    const actualPrice = parsePrice(req.body.actualPrice, 'Actual price');
    if (actualPrice.error) return res.status(400).json({ success: false, message: actualPrice.error });

    const currentPrice = parsePrice(req.body.currentPrice, 'Current price');
    if (currentPrice.error) return res.status(400).json({ success: false, message: currentPrice.error });

    if (currentPrice.value > actualPrice.value) {
      return res.status(400).json({
        success: false,
        message: 'Current price cannot be higher than the actual price.',
      });
    }

    const slug = await generateUniqueSlug(title);

    const item = await Service.create({
      title: title.trim(),
      slug,
      description: description.trim(),
      category,
      features: parseFeatures(req.body.features),
      actualPrice: actualPrice.value,
      currentPrice: currentPrice.value,
      published: req.body.published === false || req.body.published === 'false' ? false : true,
    });

    await item.populate('category', 'name slug');
    return res.status(201).json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  try {
    const existing = await Service.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Service not found.' });

    const payload = {};
    const { title, description, category } = req.body;

    if (typeof title === 'string' && title.trim()) payload.title = title.trim();
    if (typeof description === 'string' && description.trim()) payload.description = description.trim();
    if (typeof req.body.features !== 'undefined') payload.features = parseFeatures(req.body.features);
    if (typeof req.body.published !== 'undefined') {
      payload.published = req.body.published === true || req.body.published === 'true';
    }

    if (typeof category !== 'undefined') {
      const categoryError = await assertCategoryExists(category);
      if (categoryError) {
        return res.status(400).json({ success: false, message: categoryError });
      }
      payload.category = category;
    }

    let nextActualPrice = existing.actualPrice;
    if (typeof req.body.actualPrice !== 'undefined') {
      const actualPrice = parsePrice(req.body.actualPrice, 'Actual price');
      if (actualPrice.error) return res.status(400).json({ success: false, message: actualPrice.error });
      payload.actualPrice = actualPrice.value;
      nextActualPrice = actualPrice.value;
    }

    let nextCurrentPrice = existing.currentPrice;
    if (typeof req.body.currentPrice !== 'undefined') {
      const currentPrice = parsePrice(req.body.currentPrice, 'Current price');
      if (currentPrice.error) return res.status(400).json({ success: false, message: currentPrice.error });
      payload.currentPrice = currentPrice.value;
      nextCurrentPrice = currentPrice.value;
    }

    if (nextCurrentPrice > nextActualPrice) {
      return res.status(400).json({
        success: false,
        message: 'Current price cannot be higher than the actual price.',
      });
    }

    Object.assign(existing, payload);
    await existing.save();
    await existing.populate('category', 'name slug');

    return res.json({ success: true, data: existing });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  try {
    const item = await Service.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Service not found.' });
    return res.json({ success: true, message: 'Service deleted.' });
  } catch (error) { return next(error); }
}

module.exports = { list, get, create, update, remove };
