const mongoose = require('mongoose');

const DeliverableSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
});

const ActionItemSchema = new mongoose.Schema({
    text: { type: String, required: true },
    assigneeId: { type: mongoose.Schema.ObjectId, ref: 'User' },
    dueDate: String,
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' }
});

const MOUSchema = new mongoose.Schema({
    title: { type: String, required: true },
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
    partnerName: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Completed', 'Expired'], default: 'Active' },
    fundingAmount: Number,
    currency: String,
    documentUrl: String,
    deliverables: [DeliverableSchema],
    actionItems: [ActionItemSchema],
    notes: String,
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

MOUSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('MOU', MOUSchema);
