const express = require('express');
const Project = require('../models/Project');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// @desc    Get all projects for the user's organization or assigned to them
// @route   GET /api/projects
router.get('/', protect, async (req, res) => {
    try {
        let query;
        if (req.user.role === 'super_admin') {
            query = Project.find(); // Super admin sees all
        } else if (req.user.role === 'ngo_admin') {
            // NGO admin sees all in their org using the direct ID
            query = Project.find({ organizationId: req.user.organizationId });
        } else {
            // PMs and Team Members see only projects they are on
            query = Project.find({
                organizationId: req.user.organizationId,
                $or: [{ ownerId: req.user.id }, { teamMemberIds: req.user.id }]
            });
        }
        const projects = await query.populate('ownerId', 'fullName');
        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Get single project
// @route   GET /api/projects/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }
        // Basic auth check
        if (project.organizationId.toString() !== req.user.organizationId.toString() && req.user.role !== 'super_admin') {
             return res.status(403).json({ success: false, error: 'Not authorized to view this project' });
        }
        res.status(200).json({ success: true, data: project });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Create new project
// @route   POST /api/projects
router.post('/', protect, authorize('ngo_admin', 'project_manager', 'super_admin'), async (req, res) => {
    try {
        req.body.ownerId = req.user.id;
        req.body.organizationId = req.user.organizationId;
        
        const project = await Project.create(req.body);
        res.status(201).json({ success: true, data: project });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// @desc    Update project
// @route   PUT /api/projects/:id
router.put('/:id', protect, async (req, res) => {
    try {
        let project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
        
        // Auth check (owner or admin)
        if (project.ownerId.toString() !== req.user.id && req.user.role === 'project_manager') {
            return res.status(403).json({ success: false, error: 'Not authorized to update this project' });
        }
        
        project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.status(200).json({ success: true, data: project });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
router.delete('/:id', protect, async (req, res) => {
     try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
        
        // Auth check (owner or admin)
        if (project.ownerId.toString() !== req.user.id && req.user.role === 'project_manager') {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this project' });
        }
        
        await project.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});


// --- NESTED ROUTES FOR TASKS ---

// @desc    Add a task to a project
// @route   POST /api/projects/:id/tasks
router.post('/:id/tasks', protect, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, error: 'Project not found' });

        project.tasks.push(req.body);
        await project.save();
        
        res.status(201).json({ success: true, data: project.tasks[project.tasks.length - 1] });
    } catch(err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// @desc    Update a task in a project
// @route   PUT /api/projects/:id/tasks/:taskId
router.put('/:id/tasks/:taskId', protect, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, error: 'Project not found' });
        
        const task = project.tasks.id(req.params.taskId);
        if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
        
        Object.assign(task, req.body);
        await project.save();
        
        res.status(200).json({ success: true, data: task });
    } catch(err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

module.exports = router;