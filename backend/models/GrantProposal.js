const mongoose = require('mongoose');

const GrantProposalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    projectSnapshot: {
        id: String,
        name: String,
        description: String,
    },
    funderInfo: {
        name: String,
        mission: String,
        requestedBudget: String,
    },
    content: { type: Map, of: String }, // Flexible for different sections
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

GrantProposalSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('GrantProposal', GrantProposalSchema);
