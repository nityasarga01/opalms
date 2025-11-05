const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    actor: {
        id: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
        email: String,
        fullName: String
    },
    action: { type: String, required: true },
    details: { type: String, required: true },
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization' },
    target: {
        id: String,
        type: String, // e.g., 'project', 'user'
        name: String
    }
}, {
    timestamps: { createdAt: 'timestamp' } 
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
