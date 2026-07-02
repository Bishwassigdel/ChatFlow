require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const User = require('../models/User');
const ConversationFolder = require('../models/ConversationFolder');
const Notification = require('../models/Notification');
const env = require('../config/env');

async function seed() {
  await mongoose.connect(env.mongoUri);
  console.log('Connected to MongoDB');

  // Clear legacy indexes from old backend schema
  try {
    await User.collection.dropIndexes();
  } catch {
    /* collection may not exist */
  }

  await Promise.all([
    User.deleteMany({ email: { $in: ['admin@chatflow.app', 'demo@chatflow.app'] } }),
    ConversationFolder.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@chatflow.app',
    password: 'Admin123!',
    role: 'admin',
    isEmailVerified: true,
  });

  const demo = await User.create({
    name: 'Demo User',
    email: 'demo@chatflow.app',
    password: 'Demo123!',
    role: 'user',
    isEmailVerified: true,
  });

  const defaultFolders = [
    { name: 'Work', color: '#8b5cf6' },
    { name: 'Personal', color: '#06b6d4' },
    { name: 'Ideas', color: '#f59e0b' },
  ];

  for (const user of [admin, demo]) {
    for (const folder of defaultFolders) {
      await ConversationFolder.create({ user: user._id, ...folder });
    }
    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Welcome to ChatFlow',
      body: 'Your premium AI workspace is ready.',
    });
    await Notification.create({
      user: user._id,
      type: 'feature',
      title: 'New feature',
      body: 'Command palette now supports chat search.',
    });
  }

  console.log('✅ Seed complete');
  console.log('Admin: admin@chatflow.app / Admin123!');
  console.log('Demo:  demo@chatflow.app / Demo123!');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
