
const express = require('express');
const ProjectTemplate = require('../models/ProjectTemplate');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all templates (global and org-specific)
router.get('/', protect, async (req, res) => {
    try {
        const templates = await ProjectTemplate.find({
            $or: [
                { isGlobal: true },
                { organizationId: req.user.organizationId }
            ]
        });
        res.status(200).json({ success: true, data: templates });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Create a new template
router.post('/', protect, async (req, res) => {
    try {
        // Only super admins can create global templates
        if (req.body.isGlobal && req.user.role !== 'super_admin') {
            req.body.isGlobal = false;
        }
        if (!req.body.isGlobal) {
            req.body.organizationId = req.user.organizationId;
        }

        const template = await ProjectTemplate.create(req.body);
        res.status(201).json({ success: true, data: template });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Update a template
router.put('/:id', protect, async (req, res) => {
    try {
        const template = await ProjectTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!template) return res.status(404).json({ success: false, error: 'Template not found' });
        res.status(200).json({ success: true, data: template });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Delete a template
router.delete('/:id', protect, async (req, res) => {
    try {
        const template = await ProjectTemplate.findById(req.params.id);
        if (!template) return res.status(404).json({ success: false, error: 'Template not found' });
        
        // Add auth check here later (e.g., can only delete own org's templates)

        await template.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;
