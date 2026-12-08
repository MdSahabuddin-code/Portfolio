const fs = require('fs');
const path = require('path');
const Media = require('../models/Media');
const Project = require('../models/Project');
const { toPublicPath, MEDIA_DIR } = require('../middleware/upload');

function inferType(mimetype) {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  return 'other';
}

async function list(_req, res, next) {
  try {
    const data = await Media.find().sort({ createdAt: -1 });
    return res.json({ success: true, count: data.length, data });
  } catch (error) { return next(error); }
}

async function get(req, res, next) {
  try {
    const item = await Media.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Media not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

// Used by the Media Library page to upload a file directly (not tied to a
// project).
async function upload(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'An image file is required.' });
    }

    const item = await Media.create({
      name: req.body.name?.trim() || req.file.originalname,
      url: toPublicPath(req.file.filename),
      type: inferType(req.file.mimetype),
      alt: req.body.alt?.trim() || '',
    });

    return res.status(201).json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  try {
    const payload = {};
    if (typeof req.body.name === 'string') payload.name = req.body.name.trim();
    if (typeof req.body.alt === 'string') payload.alt = req.body.alt.trim();

    const item = await Media.findByIdAndUpdate(req.params.id, payload, {
      new: true, runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Media not found.' });
    return res.json({ success: true, data: item });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  try {
    const item = await Media.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Media not found.' });

    const inUseCount = await Project.countDocuments({ thumbnail: item.url });
    if (inUseCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete this media file — it is used as the thumbnail for ${inUseCount} project${inUseCount === 1 ? '' : 's'}.`,
      });
    }

    await item.deleteOne();

    // Best-effort removal of the physical file from disk.
    if (item.url && item.url.startsWith('/uploads/media/')) {
      const filePath = path.join(MEDIA_DIR, path.basename(item.url));
      fs.unlink(filePath, () => {});
    }

    return res.json({ success: true, message: 'Media deleted.' });
  } catch (error) { return next(error); }
}

module.exports = { list, get, upload, update, remove };
