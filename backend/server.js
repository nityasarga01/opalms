
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorMiddleware = require('./middleware/errorMiddleware');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const userRoutes = require('./routes/users');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');
const mouRoutes = require('./routes/mous');
const logframeRoutes = require('./routes/logframes');
const reportRoutes = require('./routes/reports');
const templateRoutes = require('./routes/templates');
const teamhubRoutes = require('./routes/teamhub');
const settingsRoutes = require('./routes/settings');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/mous', mouRoutes);
app.use('/api/logframes', logframeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/teamhub', teamhubRoutes);
app.use('/api/settings', settingsRoutes);

// Error handling middleware should be last
app.use(errorMiddleware);

const PORT = process.env.PORT || 5001;

const server = app.listen(
    PORT,
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});