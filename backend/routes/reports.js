
const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all reports for an organization
router.get('/', protect, async (req, res) => {
    try {
        const reports = await Report.find({ organizationId: req.user.organizationId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Save a new report
router.post('/', protect, async (req, res) => {
    try {
        req.body.organizationId = req.user.organizationId;
        req.body.generatedBy = req.user.id;
        const report = await Report.create(req.body);
        res.status(201).json({ success: true, data: report });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Update a report
router.put('/:id', protect, async (req, res) => {
    try {
        const report = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
        res.status(200).json({ success: true, data: report });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Delete a report
router.delete('/:id', protect, async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
        await report.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});


module.exports = router;
