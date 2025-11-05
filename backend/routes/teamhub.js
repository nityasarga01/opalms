
const express = require('express');
const TeamEvent = require('../models/TeamEvent');
const KnowledgeArticle = require('../models/KnowledgeArticle');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// --- EVENTS ---
router.get('/events', protect, async (req, res) => {
    const events = await TeamEvent.find({ organizationId: req.user.organizationId });
    res.status(200).json({ success: true, data: events });
});

router.post('/events', protect, async (req, res) => {
    req.body.organizationId = req.user.organizationId;
    req.body.createdBy = req.user.id;
    const event = await TeamEvent.create(req.body);
    res.status(201).json({ success: true, data: event });
});

router.put('/events/:id', protect, async (req, res) => {
    const event = await TeamEvent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: event });
});

router.delete('/events/:id', protect, async (req, res) => {
    await TeamEvent.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
});


// --- KNOWLEDGE BASE ---
router.get('/knowledge', protect, async (req, res) => {
    const articles = await KnowledgeArticle.find({ organizationId: req.user.organizationId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: articles });
});

router.post('/knowledge', protect, async (req, res) => {
    req.body.organizationId = req.user.organizationId;
    req.body.author = req.user.fullName;
    const article = await KnowledgeArticle.create(req.body);
    res.status(201).json({ success: true, data: article });
});

module.exports = router;
