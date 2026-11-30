/**
 * One-off seed: copies the public site's two hardcoded founders
 * (src/section/about/OwnershipLeadership.jsx) into the Admin-backend's
 * real TeamMember collection, so they become fully CRUD-manageable from
 * /admin/team instead of being static frontend data.
 *
 * Safe to re-run: upserts by `name`, so it will never create duplicates.
 */
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const TeamMember = require('../src/models/TeamMember');
const Media = require('../src/models/Media');

const SHARED_PHOTO_SOURCE = path.join(
  __dirname,
  '..',
  '..',
  'src',
  'assets',
  'Founders',
  '1.jpeg'
);
const MEDIA_DIR = path.join(__dirname, '..', 'uploads', 'media');
const SHARED_PHOTO_FILENAME = 'founder-shared-portrait.jpeg';

const SHARED_CONTACT = {
  location: 'Kolkata, West Bengal, India',
  email: 'sdevworks.official@gmail.com',
};

const FOUNDERS = [
  {
    name: 'MD. Sahabuddin',
    role: 'CO-FOUNDER / DEVELOPER',
    linkedin: 'https://www.linkedin.com',
    github: 'https://github.com',
    focus: 'Product thinking & creative development',
    bio:
      'Brings ideas, product thinking, and development together to create useful digital experiences with clarity, character, and purpose.',
    experience: [
      {
        title: 'Co-founded S-DevWorks',
        company: 'S-DevWorks',
        duration: '01',
        description:
          'Started building a studio where thoughtful ideas become practical digital products.',
      },
      {
        title: 'Built across the stack',
        company: 'S-DevWorks',
        duration: '02',
        description:
          'Works across interface, application, and delivery layers to keep the experience connected.',
      },
      {
        title: 'Design-led development',
        company: 'S-DevWorks',
        duration: '03',
        description:
          'Turns complex requirements into clear, approachable experiences for real users.',
      },
    ],
  },
  {
    name: 'Debjit Das',
    role: 'CO-FOUNDER / DEVELOPER',
    linkedin: 'https://www.linkedin.com',
    github: 'https://github.com',
    focus: 'Technical strategy & reliable systems',
    bio:
      "Leads technical direction, backend architecture, integrations, and maintainable delivery across the studio's digital work.",
    experience: [
      {
        title: 'Co-founded S-DevWorks',
        company: 'S-DevWorks',
        duration: '01',
        description:
          'Joined a shared ambition to build meaningful opportunities through technology and collaboration.',
      },
      {
        title: 'Engineering reliable systems',
        company: 'S-DevWorks',
        duration: '02',
        description:
          'Builds APIs, data flows, and responsive applications with future maintenance in mind.',
      },
      {
        title: 'Quality-focused delivery',
        company: 'S-DevWorks',
        duration: '03',
        description:
          'Connects implementation, testing, and deployment so work performs beyond the first demo.',
      },
    ],
  },
];

async function ensureSharedPhotoMedia() {
  if (!fs.existsSync(SHARED_PHOTO_SOURCE)) {
    console.warn(`Founder photo not found at ${SHARED_PHOTO_SOURCE}; seeding without an image.`);
    return '';
  }

  if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
  }

  const destination = path.join(MEDIA_DIR, SHARED_PHOTO_FILENAME);
  if (!fs.existsSync(destination)) {
    fs.copyFileSync(SHARED_PHOTO_SOURCE, destination);
  }

  const url = `/uploads/media/${SHARED_PHOTO_FILENAME}`;

  await Media.findOneAndUpdate(
    { url },
    {
      name: 'Founder Portrait (shared)',
      url,
      type: 'image',
      alt: 'S-DevWorks founder portrait',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return url;
}

async function run() {
  await connectDB();

  const imageUrl = await ensureSharedPhotoMedia();

  for (const founder of FOUNDERS) {
    const payload = {
      name: founder.name,
      role: founder.role,
      bio: founder.bio,
      focus: founder.focus,
      image: imageUrl,
      location: SHARED_CONTACT.location,
      email: SHARED_CONTACT.email,
      linkedin: founder.linkedin,
      github: founder.github,
      experience: founder.experience,
      published: true,
    };

    const result = await TeamMember.findOneAndUpdate(
      { name: founder.name },
      payload,
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    );

    console.log(`Seeded team member: ${result.name} (${result._id})`);
  }
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
