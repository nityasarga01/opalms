const mongoose = require('mongoose');

const IndicatorSchema = new mongoose.Schema({
    text: String,
    meansOfVerification: String,
    linkedKpiIds: [String]
});

const LogFrameRowSchema = new mongoose.Schema({
    parentId: { type: mongoose.Schema.ObjectId, default: null },
    level: { type: String, enum: ['goal', 'outcome', 'output', 'activity'], required: true },
    summary: String,
    indicators: [IndicatorSchema],
    assumptions: String,
    status: { type: String, enum: ['Awaiting', 'On Track', 'At Risk', 'Off Track'], default: 'Awaiting' },
    linkedTaskIds: [String]
});

const LogFrameSchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.ObjectId, ref: 'Project', required: true },
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
    projectName: String,
    title: String,
    rows: [LogFrameRowSchema],
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

LogFrameSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('LogFrame', LogFrameSchema);
