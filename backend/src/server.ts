import http from "http";
import { Server } from "socket.io";
import { app } from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import { setupSocket } from "./socket";

async function bootstrap() {
    await connectDB();

    const server = http.createServer(app);
    const io = new Server(server, {
        cors: { origin: env.CORS_ORIGINS, methods: ["GET", "POST"] },
    });

    setupSocket(io);

    server.listen(env.PORT, () => {
        console.log(`🚀 backend http://localhost:${env.PORT}`);
    });
}

bootstrap().catch((e) => {
    console.error("❌ bootstrap failed:", e);
    process.exit(1);
});
