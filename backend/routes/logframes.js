
const express = require('express');
const LogFrame = require('../models/LogFrame');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all LogFrames for an organization
router.get('/', protect, async (req, res) => {
    try {
        const logframes = await LogFrame.find({ organizationId: req.user.organizationId });
        res.status(200).json({ success: true, data: logframes });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Create LogFrame
router.post('/', protect, async (req, res) => {
    try {
        req.body.organizationId = req.user.organizationId;
        const logframe = await LogFrame.create(req.body);
        res.status(201).json({ success: true, data: logframe });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Update LogFrame
router.put('/:id', protect, async (req, res) => {
    try {
        const logframe = await LogFrame.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!logframe) return res.status(404).json({ success: false, error: 'LogFrame not found' });
        res.status(200).json({ success: true, data: logframe });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Delete LogFrame
router.delete('/:id', protect, async (req, res) => {
    try {
        const logframe = await LogFrame.findById(req.params.id);
        if (!logframe) return res.status(404).json({ success: false, error: 'LogFrame not found' });
        
        await logframe.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});


module.exports = router;
