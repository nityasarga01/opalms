const mongoose = require('mongoose');

const ProjectTemplateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    category: String,
    sdgIds: [Number],
    isGlobal: { type: Boolean, default: false }, // Super admin can make global templates
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization' }, // For org-specific templates
    suggestedMethodology: String,
    defaultKPIs: [{ name: String, unit: String, description: String }],
    defaultMilestones: [{ title: String, description: String }],
    defaultTasks: [{ title: String, category: String, description: String }],
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

ProjectTemplateSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('ProjectTemplate', ProjectTemplateSchema);
