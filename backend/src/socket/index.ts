import { Server } from "socket.io";

export function setupSocket(io: Server) {
    io.on("connection", (socket) => {
        console.log("🟢 socket connected:", socket.id);

        socket.on("ping", () => {
            socket.emit("pong", { ts: Date.now() });
        });

        socket.on("broadcast", (data: { message: string }) => {
            io.emit("broadcast", { message: data?.message ?? "", ts: Date.now() });
        });

        socket.on("disconnect", () => {
            console.log("🔴 socket disconnected:", socket.id);
        });
    });
}
