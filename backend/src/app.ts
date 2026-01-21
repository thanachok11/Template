import express from "express";
import cors from "cors";
import { env } from "./config/env";
import pushRoutes from "./routes/push.routes";

export const app = express();
const allowedOrigins = [
    "https://notifyhub-tau.vercel.app",
    "http://localhost:5173",
];

app.use(
    cors({
        origin: (origin, cb) => {
            // allow server-to-server/no-origin (เช่น curl, health check)
            if (!origin) return cb(null, true);

            if (allowedOrigins.includes(origin)) return cb(null, true);

            return cb(new Error(`CORS blocked for origin: ${origin}`));
        },
        methods: ["GET", "POST", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: false,
    })
);

app.use(express.json());

app.get("/", (_req, res) => res.json({ ok: true, name: "starter-backend" }));
app.use("/api/push", pushRoutes);
