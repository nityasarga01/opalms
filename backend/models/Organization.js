const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add an organization name'],
        unique: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'suspended'],
        default: 'pending',
    },
    mission: String,
    logoUrl: String,
    contactEmail: String,
    phone: String,
    website: String,
    address: String,
    defaultCurrency: {
        type: String,
        default: 'INR'
    },
    owner: { // The first admin who registered
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

OrganizationSchema.virtual('id').get(function() {
    return this._id.toHexString();
});


module.exports = mongoose.model('Organization', OrganizationSchema);
