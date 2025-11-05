const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// @desc    Get current logged in user
// @route   GET /api/users/me
router.get('/me', protect, async (req, res) => {
    // req.user is already available from the protect middleware
    const userObject = req.user.toObject();
    userObject.id = userObject._id;
    res.status(200).json({ success: true, data: userObject });
});

// @desc    Get single user by ID
// @route   GET /api/users/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        const userObject = user.toObject();
        userObject.id = userObject._id;
        res.status(200).json({ success: true, data: userObject });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});


// @desc    Update current user details
// @route   PUT /api/users/me
router.put('/me', protect, async (req, res) => {
    try {
        const { fullName, contactNumber, theme, notificationPreferences, avatarUrl } = req.body;
        
        const user = await User.findById(req.user.id);
        
        if (fullName) user.fullName = fullName;
        if (contactNumber) user.contactNumber = contactNumber;
        if (theme) user.theme = theme;
        if (notificationPreferences) user.notificationPreferences = notificationPreferences;
        if (avatarUrl) user.avatarUrl = avatarUrl;
        
        await user.save();
        
        const userObject = user.toObject();
        userObject.id = userObject._id;
        res.status(200).json({ success: true, data: userObject });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// @desc    Change current user password
// @route   PUT /api/users/me/password
router.put('/me/password', protect, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        const user = await User.findById(req.user.id).select('+password');

        if (!(await user.matchPassword(currentPassword))) {
            return res.status(401).json({ success: false, error: 'Invalid current password' });
        }
        
        user.password = newPassword;
        await user.save();
        
        res.status(200).json({ success: true, data: 'Password updated successfully' });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});


module.exports = router;
