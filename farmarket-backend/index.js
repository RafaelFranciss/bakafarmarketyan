require('dotenv').config();
const express       = require('express');
const mongoose      = require('mongoose');
const cors          = require('cors');
const path          = require('path');
const userRoutes    = require('./routes/userRoute');
const produceRoutes = require('./routes/produceRoute');
const app           = express();

// READ JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


app.use('/uploads/farmer-docs', express.static(path.join(__dirname, 'uploads/farmer-docs')));

// CONNECT TO FRONTEND
const corsOptions = {
    origin               : ['http://localhost:3000'],
    optionsSuccessStatus : 200,
};
app.use(cors(corsOptions));

// MONGODB CONNECTION
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error', err));

// CONNECT ROUTES
app.use('/users', userRoutes);
app.use('/produce', produceRoutes);

// API CONNECTION
app.listen(process.env.PORT, () => {
    console.log(`API is now connected on port ${process.env.PORT}`)
});

module.exports = (app, mongoose)