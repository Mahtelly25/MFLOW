const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const cycleRoutes = require('./routes/cycles');
const supportRoutes = require('./routes/support');
const resourceRoutes = require('./routes/resources');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes.router);
app.use('/api/cycles', cycleRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/resources', resourceRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'M\'FLO Backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
