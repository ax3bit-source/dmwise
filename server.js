// backend/server.js
import express from 'express';
import dotenv from 'dotenv';

// Import Routers
import authRouter from './routes/auth.js';
import rulesRouter from './routes/rules.js';
import leadsRouter from './routes/leads.js';
import broadcastsRouter from './routes/broadcasts.js';
import flowsRouter from './routes/flows.js'; 
import billingRouter from './routes/billing.js'; // ⚡ Stripe billing router

dotenv.config();

const app = express();

// 1. Mount billing webhook FIRST (Requires RAW body parsing for Stripe signatures)
app.use('/api/billing', billingRouter);

// 2. Standard body parsing for all other JSON payloads
app.use(express.json());

// 3. API Routes
app.use('/api/auth', authRouter);
app.use('/api/rules', rulesRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/broadcasts', broadcastsRouter);
app.use('/api/flows', flowsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 DMwise backend running on port ${PORT}`);
});
// Central Base Application Routing Assignments
app.get('/', (req, res) => res.send('DMwise Core API Running'));
app.use('/api/auth', authRouter);
app.use('/api/rules', rulesRouter);
app.use('/api/leads', leadsRouter); // 👈 Bind export routes to /api/leads/*

import analyticsRouter from './routes/analytics.js';
// ...
app.use('/api/analytics', analyticsRouter);

// ... Webhook validation engine routines and handling queues remain here intact below ...

app.listen(PORT, () => {
  console.log(`🚀 DMwise backend running on port ${PORT}`);
});

import broadcastsRouter from './routes/broadcasts.js';
// ...
app.use('/api/broadcasts', broadcastsRouter);

const PORT = process.env.PORT || 5000;
// '0.0.0.0' is required for Docker/Render environments
app.listen(PORT, '0.0.0.0', () => { 
  console.log(`🚀 DMwise backend running on port ${PORT}`);
});

import cors from 'cors';

app.use(cors({
  origin: process.env.FRONTEND_URL, // e.g., https://dmwise-app.vercel.app
  credentials: true
}));