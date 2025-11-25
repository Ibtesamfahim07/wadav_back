// src/app.js
import express from 'express';
import cors from 'cors';
import adminRoutes from './routes/admin.routes.js';
import userRoutes from './routes/user.routes.js';
import openRoutes from './routes/open.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/open', openRoutes);


app.use(errorHandler);

export default app;