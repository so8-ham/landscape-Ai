import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import { connectDB, getDbStatus } from "./config/db.js";
import { LEGAL_DISCLAIMER, sendSuccess } from "./utils/apiResponse.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import extractionRoutes from "./routes/extractionRoutes.js";
import analysisRoutes from "./routes/analysisRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import cmsRoutes from "./routes/cmsRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Trust first reverse proxy (required for accurate IP rate-limiting on Render/Railway)
app.set("trust proxy", 1);

// ─── Security & HTTP Middleware ───────────────────────────────────────────────
app.use(helmet());

const defaultOrigins = [
  "http://localhost:5173",
  "https://landscape-ai-omega.vercel.app",
];

const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error("Not allowed by CORS policy");
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again later.",
    errors: [],
  },
});

app.use("/api", apiLimiter);
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  express.json({
    limit: "5mb",
    verify: (req, res, buf) => {
      if (req.originalUrl?.includes("/api/payments/webhook")) {
        req.rawBody = buf.toString("utf8");
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ─── Root & Health-Check Endpoints ────────────────────────────────────────────
app.get("/", (req, res) => {
  return sendSuccess(res, 200, "PropertyGuard AI Backend API is running", {
    service: "PropertyGuard AI",
    tagline: "Verify Before You Invest.",
    disclaimer: LEGAL_DISCLAIMER,
  });
});

app.get("/api/health", (req, res) => {
  const dbStatus = getDbStatus();
  const isHealthy = dbStatus.connected;

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? "PropertyGuard AI backend is healthy"
      : "Backend running, database not connected",
    data: {
      service: "PropertyGuard AI",
      status: isHealthy ? "UP" : "DEGRADED",
      environment: NODE_ENV,
      aiProvider: "Groq",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: dbStatus,
    },
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api", documentRoutes);
app.use("/api", extractionRoutes);
app.use("/api", analysisRoutes);
app.use("/api", reportRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/cms", cmsRoutes);
app.use("/api/admin", adminRoutes);

// ─── 404 & Centralized Error Handling ─────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server & Graceful Shutdown ─────────────────────────────────────────
let server;

const startServer = async () => {
  await connectDB();

  server = app.listen(PORT, () => {
    console.log(
      `PropertyGuard AI server running in ${NODE_ENV} mode on port ${PORT}`
    );
  });
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log("HTTP server and MongoDB connection closed.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();

export default app;
