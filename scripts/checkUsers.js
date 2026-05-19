require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const check = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const users = await User.find({}).select('email photos name').limit(10);
    users.forEach(u => {
      console.log(`Email: ${u.email}, Name: ${u.name}`);
      console.log(`Photos:`, u.photos);
      console.log('------------------------------------');
    });
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

check();
