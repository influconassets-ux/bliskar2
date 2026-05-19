require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const printUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const users = await User.find({});
    users.forEach(u => {
      console.log(`Name: "${u.name}", Email: "${u.email}", Photos:`, u.photos);
    });
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

printUsers();
