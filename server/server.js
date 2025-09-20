const express = require('express');
const mongoose = require('mongoose');
const exphbs = require('express-handlebars');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected! 🚀'))
  .catch(err => console.error('MongoDB connection error:', err));

// Configure Handlebars
app.engine('hbs', exphbs.engine({
    extname: '.hbs',
    defaultLayout: 'main'
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, '../views'));

// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Set static folder
app.use(express.static(path.join(__dirname, '../public')));

// Routes
const Portfolio = require('./models/Portfolio');

// GET request for the form page
app.get('/', (req, res) => {
    res.render('form', { title: 'Generate Portfolio' });
});

// POST request to create a new portfolio
app.post('/generate-portfolio', async (req, res) => {
    try {
        const newPortfolio = new Portfolio(req.body);
        await newPortfolio.save();
        const portfolioLink = `http://localhost:${PORT}/portfolio/${newPortfolio._id}`;
        res.render('form', { 
            title: 'Generate Portfolio',
            link: portfolioLink,
            message: 'Portfolio created successfully!'
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// GET request to display a specific portfolio
app.get('/portfolio/:id', async (req, res) => {
    try {
        const portfolio = await Portfolio.findById(req.params.id).lean(); // Use .lean() for plain JS objects
        if (!portfolio) {
            return res.status(404).send('Portfolio not found');
        }
        res.render('portfolio', { portfolio });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));