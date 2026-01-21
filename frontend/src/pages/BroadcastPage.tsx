import { useState } from "react";
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { sendBroadcast } from "../api/push";

export default function BroadcastPage() {
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

    const [title, setTitle] = useState("Starter Kit");
    const [body, setBody] = useState("Broadcast push ✅");
    const [url, setUrl] = useState("/");

    const send = async () => {
        setMsg(null);
        setBusy(true);
        try {
            const r = await sendBroadcast({ title, body, url });
            setMsg({ type: "success", text: `total=${r.total} sent=${r.sent} failed=${r.failed} removed=${r.removed}` });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            setMsg({ type: "error", text: e?.response?.data?.message ?? e?.message ?? "Send failed" });
        } finally {
            setBusy(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Card sx={{ borderRadius: 3, maxWidth: 760, mx: "auto" }}>
                <CardContent>
                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>Send Broadcast</Typography>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        ส่งไปหา “ทุก subscription ใน MongoDB”
                    </Typography>

                    {msg && <Alert severity={msg.type} sx={{ mb: 2 }}>{msg.text}</Alert>}

                    <Stack spacing={2}>
                        <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                        <TextField label="Body" value={body} onChange={(e) => setBody(e.target.value)} multiline minRows={3} />
                        <TextField label="URL on click" value={url} onChange={(e) => setUrl(e.target.value)} />
                        <Button variant="contained" startIcon={<SendIcon />} onClick={send} disabled={busy} sx={{ borderRadius: 2, py: 1.2 }}>
                            Send
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}
