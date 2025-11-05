const mongoose = require('mongoose');

const KnowledgeArticleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: String, required: true }, // Denormalized for simplicity
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

KnowledgeArticleSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('KnowledgeArticle', KnowledgeArticleSchema);
