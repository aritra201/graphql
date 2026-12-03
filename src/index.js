const express = require('express');
const cors = require('cors');
const { router, setupRoutes } = require('./routes/index');
const errorHandler = require('./middlewares/errorHandler');
const { port } = require('./config/config');
const { connectDb } = require('./config/db');

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '100mb' }));

app.get('/', (req, res) => {
  res.send('Welcome To GraphQL API.........');
});

app.use('/api/v1', router);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDb();
    await setupRoutes();
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
      console.log(`REST seed: POST http://localhost:${port}/api/v1/books/seed`);
      console.log(`GraphQL:   POST http://localhost:${port}/api/v1/graphql`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();