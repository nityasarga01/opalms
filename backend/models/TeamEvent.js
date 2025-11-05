const mongoose = require('mongoose');

const EventCommentSchema = new mongoose.Schema({
    authorId: { type: mongoose.Schema.ObjectId, ref: 'User' },
    text: String,
}, { timestamps: true });

const TeamEventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    projectIds: [{ type: mongoose.Schema.ObjectId, ref: 'Project' }],
    attendeeIds: [{ type: mongoose.Schema.ObjectId, ref: 'User' }],
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
    createdBy: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    location: String,
    timeZone: String,
    recurrence: { type: String, enum: ['none', 'weekly', 'monthly'], default: 'none' },
    comments: [EventCommentSchema],
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

TeamEventSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('TeamEvent', TeamEventSchema);
