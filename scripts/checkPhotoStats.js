require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkStats = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const users = await User.find({});
    console.log(`Total users: ${users.length}`);

    let empty = 0;
    let base64 = 0;
    let cloudinary = 0;
    let other = 0;

    users.forEach(u => {
      if (!u.photos || u.photos.length === 0) {
        empty++;
      } else {
        const p = u.photos[0];
        if (typeof p === 'string') {
          if (p.startsWith('data:image') || p.length > 1000) {
            base64++;
          } else if (p.includes('cloudinary.com')) {
            cloudinary++;
          } else {
            other++;
            console.log(`Other photo format for ${u.email}:`, p);
          }
        } else {
          other++;
        }
      }
    });

    console.log(`Empty/No photos: ${empty}`);
    console.log(`Base64 photos: ${base64}`);
    console.log(`Cloudinary photos: ${cloudinary}`);
    console.log(`Other format photos: ${other}`);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

checkStats();
