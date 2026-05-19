const mongoose = require('mongoose');
const User = require('../models/User');
const Match = require('../models/Match');

// @desc    Get all users except the current user (hides discreet users from discovery)
// @route   GET /api/users
// @access  Public
exports.getUsers = async (req, res) => {
    try {
        const { admin, limit = 20 } = req.query;
        const userId = req.user?._id;

        // Admin sees everyone without any filter
        if (admin === 'true') {
            const users = await User.find({})
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .select('-password')
                .allowDiskUse()
                .lean();
            return res.json(users);
        }

        // Build discovery query
        const query = { 
            discreetMode: { $ne: true },
            _id: { $ne: userId },
            registrationStatus: 'completed',
            photos: { $exists: true, $ne: [], $not: { $size: 0 } }
        };

        // Sexuality-based gender filtering
        if (userId) {
            const currentUser = await User.findById(userId).select('gender sexuality').lean();
            if (currentUser) {
                const myGender = (currentUser.gender || '').trim();
                const mySexuality = (currentUser.sexuality || '').trim();

                if (mySexuality === 'Straight') {
                    // Straight: show opposite gender only
                    if (myGender === 'Man') query.gender = 'Woman';
                    else if (myGender === 'Woman') query.gender = 'Man';
                } else if (mySexuality === 'Gay') {
                    // Gay: show same gender (men)
                    query.gender = 'Man';
                } else if (mySexuality === 'Lesbian') {
                    // Lesbian: show same gender (women)
                    query.gender = 'Woman';
                }
                // Bisexual or anything else: no gender filter, show everyone
            }
        }

        const users = await User.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .select('-password')
            .allowDiskUse()
            .lean();

        res.json(users);
    } catch (error) {
        console.error("[getUsers] Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle discreet mode
// @route   PUT /api/users/discreet
exports.toggleDiscreetMode = async (req, res) => {
    try {
        const { discreetMode } = req.body;
        const user = await User.findByIdAndUpdate(req.user._id, { discreetMode }, { new: true });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const { processPhotos } = require('../utils/cloudinaryHelper');

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res) => {
    try {
        let { photos, ...updates } = req.body;
        const userId = req.user._id;
        console.log(`[updateProfile] Updating user ${userId}`);
        
        // Don't allow updating sensitive or immutable fields
        const forbiddenFields = ['_id', 'id', 'password', 'role', 'coins', 'registrationStatus', 'email'];
        forbiddenFields.forEach(field => delete updates[field]);

        // Process photos if provided
        if (photos && photos.length > 0) {
            updates.photos = await processPhotos(photos);
        }

        const user = await User.findByIdAndUpdate(
            userId, 
            { $set: updates }, 
            { new: true, runValidators: true }
        );
        
        if (!user) {
            console.warn(`[updateProfile] User ${userId} not found`);
            return res.status(404).json({ message: 'User not found' });
        }

        console.log(`[updateProfile] Success for user ${userId}`);
        res.json(user);
    } catch (error) {
        console.error("[updateProfile] Error:", error);
        res.status(500).json({ message: error.message });
    }
};
