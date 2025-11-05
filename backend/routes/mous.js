
const express = require('express');
const MOU = require('../models/MOU');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all MOUs for an organization
router.get('/', protect, async (req, res) => {
    try {
        const mous = await MOU.find({ organizationId: req.user.organizationId });
        res.status(200).json({ success: true, data: mous });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Create MOU
router.post('/', protect, authorize('ngo_admin', 'project_manager'), async (req, res) => {
    try {
        req.body.organizationId = req.user.organizationId;
        const mou = await MOU.create(req.body);
        res.status(201).json({ success: true, data: mou });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Update MOU
router.put('/:id', protect, authorize('ngo_admin', 'project_manager'), async (req, res) => {
    try {
        const mou = await MOU.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!mou) return res.status(404).json({ success: false, error: 'MOU not found' });
        res.status(200).json({ success: true, data: mou });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Delete MOU
router.delete('/:id', protect, authorize('ngo_admin'), async (req, res) => {
    try {
        const mou = await MOU.findById(req.params.id);
        if (!mou) return res.status(404).json({ success: false, error: 'MOU not found' });
        
        await mou.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;
