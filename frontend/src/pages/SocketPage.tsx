import { useEffect, useRef, useState } from "react";
import { Box, Button, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import { io, type Socket } from "socket.io-client";

export default function SocketPage() {
    const socketUrl = import.meta.env.VITE_SOCKET_URL as string;

    const socketRef = useRef<Socket | null>(null);
    const [message, setMessage] = useState("Hello realtime!");
    const [logs, setLogs] = useState<string[]>([]);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const socket = io(socketUrl, {
            transports: ["websocket", "polling"],
            withCredentials: false,
        });

        socketRef.current = socket;

        socket.on("connect", () => {
            setConnected(true);
            setLogs((l) => [`[connect] id=${socket.id}`, ...l].slice(0, 20));
        });

        socket.on("disconnect", (reason) => {
            setConnected(false);
            setLogs((l) => [`[disconnect] ${reason}`, ...l].slice(0, 20));
        });

        socket.on("connect_error", (err) => {
            setLogs((l) => [`[connect_error] ${err.message}`, ...l].slice(0, 20));
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        socket.on("broadcast", (p: any) =>
            setLogs((l) => [`[broadcast] ${p.message}`, ...l].slice(0, 20))
        );

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        socket.on("pong", (p: any) =>
            setLogs((l) => [`[pong] ts=${p.ts}`, ...l].slice(0, 20))
        );

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [socketUrl]);

    const ping = () => socketRef.current?.emit("ping");
    const broadcast = () => socketRef.current?.emit("broadcast", { message });

    return (
        <Box sx={{ p: 3 }}>
            <Card sx={{ borderRadius: 3, maxWidth: 760, mx: "auto" }}>
                <CardContent>
                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>Realtime Socket</Typography>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Connected: {connected ? "yes" : "no"} ({socketUrl})
                    </Typography>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
                        <Button variant="outlined" onClick={ping} sx={{ borderRadius: 2 }}>
                            Ping
                        </Button>
                        <TextField value={message} onChange={(e) => setMessage(e.target.value)} fullWidth />
                        <Button variant="contained" onClick={broadcast} sx={{ borderRadius: 2 }}>
                            Broadcast
                        </Button>
                    </Stack>

                    <Box sx={{ bgcolor: "#111", color: "white", p: 2, borderRadius: 2, fontFamily: "monospace" }}>
                        {logs.length ? logs.map((x, i) => <div key={i}>{x}</div>) : <div>(no logs)</div>}
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}
