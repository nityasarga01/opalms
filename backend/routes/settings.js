
const express = require('express');
const Organization = require('../models/Organization');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Get organization settings
router.get('/organization', protect, authorize('ngo_admin'), async (req, res) => {
    try {
        const org = await Organization.findById(req.user.organizationId);
        if (!org) {
            return res.status(404).json({ success: false, error: 'Organization not found' });
        }
        res.status(200).json({ success: true, data: org });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Update organization settings
router.put('/organization', protect, authorize('ngo_admin'), async (req, res) => {
    try {
        const org = await Organization.findByIdAndUpdate(req.user.organizationId, req.body, {
            new: true,
            runValidators: true
        });
         if (!org) {
            return res.status(404).json({ success: false, error: 'Organization not found' });
        }
        res.status(200).json({ success: true, data: org });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});


module.exports = router;
