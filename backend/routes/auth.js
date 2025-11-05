
const express = require('express');
const User = require('../models/User');
const Organization = require('../models/Organization');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Mock function to send token response
const sendTokenResponse = (user, statusCode, res) => {
    const token = user.getSignedJwtToken();
    const userObject = user.toObject();
    userObject.id = userObject._id;
    delete userObject.password;

    res.status(statusCode).json({ success: true, token, user: userObject });
};

// @desc    Register user
// @route   POST /api/auth/register
router.post('/register', async (req, res, next) => {
    try {
        const { fullName, email, password, role, organizationName, contactNumber } = req.body;

        let organization = await Organization.findOne({ name: organizationName });
        let isNewOrg = false;

        if (!organization) {
            // New organization
            if (role !== 'ngo_admin') {
                return res.status(400).json({ success: false, error: 'The first user for a new organization must be an Organization Admin.' });
            }
            isNewOrg = true;
            organization = await Organization.create({ name: organizationName, status: 'pending' });
        } else {
            // Existing organization
            if (organization.status !== 'approved') {
                return res.status(400).json({ success: false, error: 'This organization is currently pending approval or suspended.' });
            }
        }

        const user = await User.create({
            fullName,
            email,
            password,
            role,
            organizationName,
            contactNumber,
            organizationId: organization._id,
            status: isNewOrg ? 'active' : 'invited', // New org admin is active by default, others need approval
            organizationStatus: organization.status
        });

        // If it's a new org, set the user as the owner of the org
        if (isNewOrg) {
            organization.owner = user._id;
            await organization.save();
        }
        
        const successMessage = isNewOrg
            ? 'Registration successful! Your organization is pending approval by a platform administrator.'
            : 'Registration successful! Your account is awaiting approval from your organization\'s administrator.';

        res.status(201).json({ success: true, data: successMessage });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, error: 'This email is already registered.' });
        }
        next(err);
    }
});

// @desc    Login user
// @route   POST /api/auth/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Please provide email and password' });
        }
        
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
        
        if (user.organizationStatus !== 'approved' && user.role !== 'super_admin') {
            return res.status(403).json({ success: false, error: 'Your organization is not yet approved.' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        if (user.status !== 'active' && user.role !== 'super_admin') {
            return res.status(403).json({ success: false, error: 'Your account is not active. It may be pending approval or deactivated.' });
        }
        
        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
router.get('/me', protect, async (req, res, next) => {
    // req.user is set by the protect middleware
    const userObject = req.user.toObject();
    userObject.id = userObject._id;
    res.status(200).json({ success: true, user: userObject });
});

// @desc    Verify invitation token
// @route   GET /api/auth/verify-invitation
router.get('/verify-invitation', async (req, res) => {
    // This is a mock implementation
    const { token } = req.query;
    if (!token) return res.status(400).json({ success: false, error: 'Token is required' });
    try {
        const decoded = JSON.parse(atob(token));
        // In real app, you'd check if token is in DB and not expired
        if (decoded.exp < Date.now()) {
             return res.status(400).json({ success: false, error: 'Invitation has expired.' });
        }
        res.status(200).json({ success: true, data: { email: decoded.email } });
    } catch (e) {
        res.status(400).json({ success: false, error: 'Invalid token' });
    }
});

// @desc    Accept invitation
// @route   POST /api/auth/accept-invitation
router.post('/accept-invitation', async (req, res) => {
    // Mock implementation
    const { token, fullName, password } = req.body;
    try {
        const decoded = JSON.parse(atob(token));
        const user = await User.findOne({ email: decoded.email, status: 'invited' });
        if (!user) {
            return res.status(400).json({ success: false, error: 'Invitation not found or already accepted.' });
        }
        user.fullName = fullName;
        user.password = password;
        user.status = 'active';
        await user.save();
        res.status(200).json({ success: true, data: 'Account activated successfully.' });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;