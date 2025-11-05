const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    title: { type: String, required: true },
    type: String,
    projectIds: [{ type: mongoose.Schema.ObjectId, ref: 'Project' }],
    projectNames: [String],
    dateRange: String,
    content: { type: String, required: true },
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
    generatedBy: { type: mongoose.Schema.ObjectId, ref: 'User', required: true }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

ReportSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('Report', ReportSchema);
