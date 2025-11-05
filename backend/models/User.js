const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please add a full name'],
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [ /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email' ],
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false,
    },
    contactNumber: String,
    role: {
        type: String,
        enum: ['super_admin', 'ngo_admin', 'project_manager', 'team_member'],
        default: 'team_member',
    },
    organizationId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Organization',
        required: true
    },
    organizationName: {
        type: String,
        required: [true, 'Please add an organization name']
    },
    organizationStatus: {
        type: String,
        enum: ['pending', 'approved', 'suspended'],
        default: 'pending'
    },
    avatarUrl: String,
    status: {
        type: String,
        enum: ['active', 'invited', 'deactivated'],
        default: 'invited' // Default to invited for approval
    },
    theme: {
        type: String,
        enum: ['light', 'dark', 'system'],
        default: 'system',
    },
    notificationPreferences: {
        newTasks: { type: Boolean, default: true },
        mentions: { type: Boolean, default: true },
        weeklySummary: { type: Boolean, default: false },
    },
    lastActive: Date,
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Create `id` virtual property
UserSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
UserSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);