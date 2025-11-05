const mongoose = require('mongoose');

const KpiSchema = new mongoose.Schema({
    name: String, description: String, unit: String,
    targetValue: String, targetDate: String, baselineValue: String, sdgId: Number
});

const SubtaskSchema = new mongoose.Schema({ title: String, isCompleted: Boolean });

const CommentSchema = new mongoose.Schema({
    authorId: { type: mongoose.Schema.ObjectId, ref: 'User' },
    text: String,
}, { timestamps: true });

const KpiContributionSchema = new mongoose.Schema({ kpiId: String, value: Number });

const TaskSchema = new mongoose.Schema({
    title: String, description: String,
    status: { type: String, enum: ['To Do', 'In Progress', 'Done'], default: 'To Do' },
    assigneeId: { type: mongoose.Schema.ObjectId, ref: 'User' },
    dueDate: String,
    subtasks: [SubtaskSchema],
    dependencyIds: [String],
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    category: String,
    comments: [CommentSchema],
    kpiContributions: [KpiContributionSchema]
}, { timestamps: true });

const ExpenseSchema = new mongoose.Schema({
    description: String, amount: Number, date: String, category: String, receiptUrl: String,
    taskId: { type: mongoose.Schema.ObjectId, ref: 'Task' }
});

const RiskSchema = new mongoose.Schema({
    description: String,
    impact: { type: String, enum: ['Low', 'Medium', 'High'] },
    status: { type: String, enum: ['Open', 'Mitigating', 'Closed'] },
    mitigationPlan: String
});

const MilestoneSchema = new mongoose.Schema({
    title: String, description: String, dueDate: String,
    linkedTaskIds: [String],
    status: { type: String, enum: ['Upcoming', 'In Progress', 'Completed'], default: 'Upcoming' }
});

const EvidenceSchema = new mongoose.Schema({ title: String, url: String, type: String }, { timestamps: true });
const TestimonialSchema = new mongoose.Schema({ quote: String, name: String, role: String });
const RecommendationSchema = new mongoose.Schema({ text: String });
const ProjectUpdateSchema = new mongoose.Schema({
    authorId: { type: mongoose.Schema.ObjectId, ref: 'User' },
    mood: String, title: String, summary: String
}, { timestamps: true });

const ActivitySchema = new mongoose.Schema({
    taskId: String, title: String, description: String, date: String,
    kpiContributions: [KpiContributionSchema],
    beneficiariesReached: Number, evidenceUrls: [String], notes: String,
    createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' }
}, { timestamps: true });

const DemographicFieldSchema = new mongoose.Schema({ label: String, value: String });

const ProjectSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Please add a project name'], trim: true },
    organizationId: { type: mongoose.Schema.ObjectId, ref: 'Organization', required: true },
    description: { type: String, required: true },
    categories: [String],
    geography: String, methodology: String, location: String,
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    status: { type: String, enum: ['Ongoing', 'Completed', 'Planning'], default: 'Planning' },
    ownerId: { type: mongoose.Schema.ObjectId, ref: 'User', required: true },
    teamMemberIds: [{ type: mongoose.Schema.ObjectId, ref: 'User' }],
    mouId: { type: mongoose.Schema.ObjectId, ref: 'MOU' },
    mouDeliverableIds: [String],
    sdgIds: [Number],
    demographics: {
        beneficiaryCount: { type: Number, default: 0 },
        customFields: [DemographicFieldSchema]
    },
    budget: { amount: Number, currency: String },
    fundingPartner: { name: String, logoUrl: String },
    kpis: [KpiSchema],
    tasks: [TaskSchema],
    expenses: [ExpenseSchema],
    risks: [RiskSchema],
    milestones: [MilestoneSchema],
    evidence: [EvidenceSchema],
    testimonials: [TestimonialSchema],
    recommendations: [RecommendationSchema],
    updates: [ProjectUpdateSchema],
    activities: [ActivitySchema],
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

ProjectSchema.virtual('id').get(function() { return this._id.toHexString(); });

module.exports = mongoose.model('Project', ProjectSchema);
