require('dotenv').config();

const mongoose = require('mongoose');
const readline = require('readline');
const connectDB = require('../src/config/db');
const Admin = require('../src/models/Admin');

function ask(question) {
  const input = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => input.question(question, (answer) => {
    input.close();
    resolve(answer.trim());
  }));
}

async function run() {
  await connectDB();
  const username = process.env.ADMIN_USERNAME || await ask('Username: ');
  const email = (process.env.ADMIN_EMAIL || await ask('Email: ')).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || await ask('Password: ');

  if (!username || !email || password.length < 8) {
    throw new Error('Username and email are required; password must be at least 8 characters.');
  }

  const existing = await Admin.findOne({ email });
  if (existing) throw new Error('An admin with this email already exists.');

  await Admin.create({ username, email, password });
  console.log('Admin account created.');
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
