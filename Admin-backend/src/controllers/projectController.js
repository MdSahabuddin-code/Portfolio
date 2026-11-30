const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Category = require('../models/Category');
const Media = require('../models/Media');
const slugify = require('../utils/slugify');
const { toPublicPath, MEDIA_DIR } = require('../middleware/upload');

function isValidObjectId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

// Only youtube.com/youtu.be links are accepted for the project video field.
const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)[\w-]+|youtu\.be\/[\w-]+)(\S*)?$/i;

function isValidYouTubeUrl(value) {
  return YOUTUBE_URL_REGEX.test(value.trim());
}

async function assertCategoryExists(categoryId) {
  if (!categoryId || !isValidObjectId(categoryId)) {
    return 'A valid category must be selected.';
  }
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) return 'The selected category does not exist.';
  return null;
}

async function list(_req, res, next) {
  try {
    const data = await Project.find().populate('category', 'name slug').sort({ createdAt: -1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

async function get(req, res, next) {
  try {
    const item = await Project.findById(req.params.id).populate('category', 'name slug');
    if (!item) return res.status(404).json({ success: false, message: 'Project not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  try {
    const { title, category, description, githubUrl, liveUrl, youtubeUrl } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'Project name is required.' });
    }
    if (!description?.trim()) {
      return res.status(400).json({ success: false, message: 'Project description is required.' });
    }

    const categoryError = await assertCategoryExists(category);
    if (categoryError) {
      return res.status(400).json({ success: false, message: categoryError });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'A project image is required.' });
    }

    let cleanYoutubeUrl = '';
    if (typeof youtubeUrl === 'string' && youtubeUrl.trim()) {
      if (!isValidYouTubeUrl(youtubeUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Video link must be a valid YouTube URL (youtube.com or youtu.be).',
        });
      }
      cleanYoutubeUrl = youtubeUrl.trim();
    }

    const publicPath = toPublicPath(req.file.filename);

    // Keep the Media Library in sync: every project image is also saved
    // there, using the exact same uploads folder/path convention.
    const mediaItem = await Media.create({
      name: title.trim(),
      url: publicPath,
      type: 'image',
      alt: title.trim(),
    });

    const slugBase = slugify(title);
    let slug = slugBase;
    let suffix = 1;
    // eslint-disable-next-line no-await-in-loop
    while (await Project.exists({ slug })) {
      slug = `${slugBase}-${suffix}`;
      suffix += 1;
    }

    const item = await Project.create({
      title: title.trim(),
      slug,
      description: description.trim(),
      category,
      githubUrl: githubUrl?.trim() || '',
      liveUrl: liveUrl?.trim() || '',
      youtubeUrl: cleanYoutubeUrl,
      thumbnail: publicPath,
      images: [publicPath],
      featured: req.body.featured === 'true' || req.body.featured === true,
        // Published is always true — every saved project is visible on the
        // public portfolio by default and this cannot be turned off from the
        // Admin UI. Only "featured" is admin-controlled.
        published: true,
    });

    await item.populate('category', 'name slug');
    return res.status(201).json({ success: true, data: item, media: mediaItem });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Project not found.' });

    const payload = {};
    const { title, category, description, githubUrl, liveUrl, youtubeUrl } = req.body;

    if (typeof title === 'string' && title.trim()) payload.title = title.trim();
    if (typeof description === 'string' && description.trim()) payload.description = description.trim();
    if (typeof githubUrl === 'string') payload.githubUrl = githubUrl.trim();
    if (typeof liveUrl === 'string') payload.liveUrl = liveUrl.trim();
    if (typeof youtubeUrl === 'string') {
      const trimmedYoutubeUrl = youtubeUrl.trim();
      if (trimmedYoutubeUrl && !isValidYouTubeUrl(trimmedYoutubeUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Video link must be a valid YouTube URL (youtube.com or youtu.be).',
        });
      }
      payload.youtubeUrl = trimmedYoutubeUrl;
    }
    if (typeof req.body.featured !== 'undefined') payload.featured = req.body.featured === 'true' || req.body.featured === true;
    // Published is always true and is never user-editable — enforce it on
    // every update regardless of what the client sends, so existing
    // records converge to "always published" the next time they are saved.
    payload.published = true;

    if (typeof category !== 'undefined') {
      const categoryError = await assertCategoryExists(category);
      if (categoryError) {
        return res.status(400).json({ success: false, message: categoryError });
      }
      payload.category = category;
    }

    let newMedia = null;
    if (req.file) {
      const publicPath = toPublicPath(req.file.filename);
      payload.thumbnail = publicPath;
      payload.images = [publicPath];

      newMedia = await Media.create({
        name: payload.title || existing.title,
        url: publicPath,
        type: 'image',
        alt: payload.title || existing.title,
      });

      // Remove the previous image file from disk (best-effort) since it is
      // being replaced, and drop its now-stale Media Library entry.
      if (existing.thumbnail && existing.thumbnail.startsWith('/uploads/media/')) {
        const oldPath = path.join(MEDIA_DIR, path.basename(existing.thumbnail));
        fs.unlink(oldPath, () => {});
        await Media.deleteOne({ url: existing.thumbnail });
      }
    }

    Object.assign(existing, payload);
    await existing.save();
    await existing.populate('category', 'name slug');

    return res.json({ success: true, data: existing, media: newMedia });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  try {
    const item = await Project.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Project not found.' });

    if (item.thumbnail && item.thumbnail.startsWith('/uploads/media/')) {
      const filePath = path.join(MEDIA_DIR, path.basename(item.thumbnail));
      fs.unlink(filePath, () => {});
      await Media.deleteOne({ url: item.thumbnail });
    }

    return res.json({ success: true, message: 'Project deleted.' });
  } catch (error) { return next(error); }
}

module.exports = { list, get, create, update, remove };
