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

const FOUNDER_ONE_SOURCE = path.join(
  __dirname,
  '..',
  '..',
  'src',
  'assets',
  'Founders',
  '1.jpeg'
);
const FOUNDER_TWO_SOURCE = path.join(
  __dirname,
  '..',
  '..',
  'src',
  'assets',
  'Founders',
  '2.jpg'
);
const MEDIA_DIR = path.join(__dirname, '..', 'uploads', 'media');
const FOUNDER_ONE_FILENAME = 'founder-one-portrait.jpeg';
const FOUNDER_TWO_FILENAME = 'founder-two-portrait.jpg';

const SHARED_CONTACT = {
  location: 'Kolkata, West Bengal, India',
  email: 'sdevworks.official@gmail.com',
};

const FOUNDERS = [
  {
    name: 'MD. Sahabuddin',
    role: 'CO-FOUNDER / DEVELOPER',
    photoSource: FOUNDER_ONE_SOURCE,
    photoFilename: FOUNDER_ONE_FILENAME,
    linkedin: 'https://www.linkedin.com',
    github: 'https://github.com/MdSahabuddin-code',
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
    photoSource: FOUNDER_TWO_SOURCE,
    photoFilename: FOUNDER_TWO_FILENAME,
    linkedin: 'https://www.linkedin.com/in/debjit-das-007-sai',
    github: 'https://github.com/debjit-dev',
    focus: 'Technical strategy & reliable systems',
    bio:
      'Co-founder of S-DevWorks, a technology studio that turns business ideas into dependable digital products. We lead the technical vision, from architecture to delivery, so every solution is built to scale, stay secure, and keep delivering value long after launch.',
    experience: [
      {
        title: 'Co-founded S-DevWorks',
        company: 'S-DevWorks',
        duration: '01',
        description:
          'Joined a shared ambition to build meaningful opportunities through technology and collaboration.',
      },
      {
        title: 'Backend and API engineering',
        company: 'S-DevWorks',
        duration: '02',
        description:
          'Designs and builds Node.js APIs and data flows backed by MongoDB and MySQL, with React.js frontends and a complete MERN stack project, all built with future maintenance in mind.',
      },
      {
        title: 'Containerized cloud deployments',
        company: 'S-DevWorks',
        duration: '03',
        description:
          'Runs Dockerized apps on Azure Container Apps with HTTP and Service Bus (KEDA) autoscaling, so services scale with real demand.',
      },
      {
        title: 'CI/CD with built-in quality and security',
        company: 'S-DevWorks',
        duration: '04',
        description:
          'Builds Azure DevOps YAML pipelines for build, test, and deployment, with Trivy vulnerability scanning and SonarQube analysis, so work performs beyond the first demo.',
      },
      {
        title: 'Infrastructure as Code',
        company: 'S-DevWorks',
        duration: '05',
        description:
          'Provisions Azure environments (DEV, SQA, UAT, PRD) with Bicep, including Application Insights monitoring, and documents release and rollback runbooks for safe, repeatable delivery.',
      },
      {
        title: 'SharePoint development',
        company: 'S-DevWorks',
        duration: '06',
        description:
          'Delivers SharePoint solutions that streamline internal workflows and collaboration, tailored to how each business actually works.',
      },
    ],
  },
];

async function ensureFounderPhotoMedia(sourcePath, filename, label) {
  if (!fs.existsSync(sourcePath)) {
    console.warn(`Founder photo not found at ${sourcePath}; seeding without an image.`);
    return '';
  }

  if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
  }

  const destination = path.join(MEDIA_DIR, filename);
  fs.copyFileSync(sourcePath, destination);

  const url = `/uploads/media/${filename}`;

  await Media.findOneAndUpdate(
    { url },
    {
      name: label,
      url,
      type: 'image',
      alt: `${label} — S-DevWorks`,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return url;
}

async function run() {
  await connectDB();

  for (const founder of FOUNDERS) {
    const imageUrl = await ensureFounderPhotoMedia(
      founder.photoSource,
      founder.photoFilename,
      `${founder.name} Portrait`
    );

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
