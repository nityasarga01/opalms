const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Organization = require('../models/Organization');

const router = express.Router();

// --- USER MANAGEMENT ---

// @desc    Get all users (for super_admin) or all users in an org (for ngo_admin)
// @route   GET /api/admin/users
router.get('/users', protect, authorize('super_admin', 'ngo_admin'), async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'ngo_admin') {
            query = { organizationId: req.user.organizationId };
        }
        const users = await User.find(query);
        res.status(200).json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Update a user's details (role, status, etc.)
// @route   PUT /api/admin/users/:id
router.put('/users/:id', protect, authorize('super_admin', 'ngo_admin'), async (req, res) => {
     try {
        const { fullName, role, status } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        // NGO admin can only edit users in their own org
        if (req.user.role === 'ngo_admin' && user.organizationId.toString() !== req.user.organizationId.toString()) {
            return res.status(403).json({ success: false, error: 'Not authorized to edit this user' });
        }

        if (fullName) user.fullName = fullName;
        if (role) user.role = role;
        if (status) user.status = status;
        
        await user.save();
        res.status(200).json({ success: true, data: user });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// @desc    Update a user's status (for approval by NGO Admin)
// @route   PUT /api/admin/users/:id/status
router.put('/users/:id/status', protect, authorize('ngo_admin', 'super_admin'), async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!['active', 'deactivated'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status update. Can only set to "active" or "deactivated".' });
        }

        const userToUpdate = await User.findById(req.params.id);

        if (!userToUpdate) {
            return res.status(404).json({ success: false, error: 'User not found.' });
        }

        // Security check: Make sure the admin is in the same organization (super_admin bypasses)
        if (req.user.role === 'ngo_admin' && userToUpdate.organizationId.toString() !== req.user.organizationId.toString()) {
            return res.status(403).json({ success: false, error: 'You can only manage users in your own organization.' });
        }

        userToUpdate.status = status;
        await userToUpdate.save();

        const userObject = userToUpdate.toObject();
        userObject.id = userObject._id;
        res.status(200).json({ success: true, data: userObject });

    } catch(err) {
        next(err);
    }
});


// --- ORGANIZATION MANAGEMENT ---

// @desc    Get all organizations with user counts
// @route   GET /api/admin/organizations
router.get('/organizations', protect, authorize('super_admin'), async (req, res, next) => {
    try {
        // Fetch all orgs except the platform's internal one
        const organizations = await Organization.find({ name: { $ne: 'OPAIMS Platform' } }).lean();
        
        // Get user counts for all orgs in one go
        const userCounts = await User.aggregate([
            { $group: { _id: "$organizationId", count: { $sum: 1 } } }
        ]);

        // Get admin emails for all orgs in one go
        const admins = await User.find({ role: 'ngo_admin' }).select('organizationId email');

        // Combine the data
        const orgData = organizations.map(org => {
            const userCountInfo = userCounts.find(uc => uc._id.equals(org._id));
            const adminInfo = admins.find(a => a.organizationId && a.organizationId.equals(org._id));

            return {
                ...org,
                id: org._id, // Ensure id is present
                userCount: userCountInfo ? userCountInfo.count : 0,
                adminEmail: adminInfo ? adminInfo.email : 'N/A'
            };
        });

        res.status(200).json({ success: true, data: orgData });
    } catch (err) {
        next(err);
    }
});


// @desc    Update an organization's status
// @route   PUT /api/admin/organizations/:name/status
router.put('/organizations/:name/status', protect, authorize('super_admin'), async (req, res) => {
    try {
        const { status } = req.body;
        const orgName = req.params.name;
        
        if (!['pending', 'approved', 'suspended'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }
        
        const org = await Organization.findOneAndUpdate({ name: orgName }, { status: status });
        if (org) {
             await User.updateMany({ organizationId: org._id }, { organizationStatus: status });
        }

        res.status(200).json({ success: true, data: `Organization '${orgName}' status updated to '${status}'.` });

    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// --- AUDIT LOG ---

// @desc    Get all audit logs
// @route   GET /api/admin/auditlog
router.get('/auditlog', protect, authorize('super_admin', 'ngo_admin'), async (req, res) => {
    // In a real app, this would be paginated
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(200);
    res.status(200).json({ success: true, data: logs });
});


module.exports = router;