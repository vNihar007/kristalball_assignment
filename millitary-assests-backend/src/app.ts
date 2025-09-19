import express from 'express';
import cors from 'cors';
import pino from 'pino-http';
import { simpleRateLimiter } from '@/middleware/rateLimiter';
import { errorHandler } from '@/middleware/errorHandler';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from '@/modules/auth/routes';
import equipmentRoutes from '@/modules/equipment/routes';
import txRoutes from '@/modules/transactions/routes';
import dashboardRoutes from '@/modules/dashboard/routes';
import basesRoutes from "@/modules/bases/routes";
import personnelRoutes from '@/modules/personnel/routes';
import assignmentsRoutes from '@/modules/assignments/routes';
import stockRoutes from '@/modules/stock/routes';
import ledgerRoutes from '@/modules/ledger/routes';



const app = express();
app.use(cors());
app.use(express.json());
app.use(pino());
app.use(simpleRateLimiter);

app.get('/healthz', (_req, res) => res.json({ ok: true }));
app.use(helmet());
app.use(rateLimit({ windowMs: 60_000, max: 600 })); // 600 req/min per IP

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/equipment', equipmentRoutes);
app.use('/api/v1/tx', txRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use("/api/v1/bases", basesRoutes);
app.use('/api/v1/personnel', personnelRoutes);
app.use('/api/v1/assignments', assignmentsRoutes);
app.use('/api/v1/stock', stockRoutes);
app.use('/api/v1/ledger', ledgerRoutes);




app.use(errorHandler);
export default app;
