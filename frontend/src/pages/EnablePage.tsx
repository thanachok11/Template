import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { getVapidPublicKey, subscribePush, unsubscribePush } from "../api/push";
import { urlBase64ToUint8Array } from "../utils/vapid";

function canUsePush() {
    return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export default function EnablePage() {
    const [busy, setBusy] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission>(Notification.permission);
    const [sub, setSub] = useState<PushSubscription | null>(null);
    const [msg, setMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

    useEffect(() => {
        (async () => {
            if (!canUsePush()) return;
            await navigator.serviceWorker.register("/sw.js");
            const reg = await navigator.serviceWorker.ready;
            setSub(await reg.pushManager.getSubscription());
            setPermission(Notification.permission);
        })();
    }, []);

    const enable = async () => {
        setMsg(null);
        if (!canUsePush()) return setMsg({ type: "error", text: "Browser ไม่รองรับ Web Push" });

        setBusy(true);
        try {
            const perm = await Notification.requestPermission();
            setPermission(perm);
            if (perm !== "granted") return setMsg({ type: "info", text: "ยังไม่ได้ Allow" });

            const reg = await navigator.serviceWorker.ready;

            // ✅ auto-unsubscribe ถ้าเคยใช้ key เก่า
            const existing = await reg.pushManager.getSubscription();
            if (existing) {
                try { await unsubscribePush(existing.endpoint); } catch { /* empty */ }
                await existing.unsubscribe();
            }

            const publicKey = await getVapidPublicKey();
            const applicationServerKey = urlBase64ToUint8Array(publicKey);

            const newSub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
            await subscribePush(newSub);

            setSub(newSub);
            setMsg({ type: "success", text: "Subscribed ✅" });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            setMsg({ type: "error", text: e?.message ?? "Enable failed" });
        } finally {
            setBusy(false);
        }
    };

    const disable = async () => {
        setMsg(null);
        if (!sub) return;
        setBusy(true);
        try {
            await unsubscribePush(sub.endpoint);
            await sub.unsubscribe();
            setSub(null);
            setMsg({ type: "success", text: "Unsubscribed ✅" });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            setMsg({ type: "error", text: e?.message ?? "Unsubscribe failed" });
        } finally {
            setBusy(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Card sx={{ borderRadius: 3, maxWidth: 760, mx: "auto" }}>
                <CardContent>
                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>Enable Notifications</Typography>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Permission: {permission} • Subscribed: {sub ? "yes" : "no"}
                    </Typography>

                    {msg && <Alert severity={msg.type} sx={{ mb: 2 }}>{msg.text}</Alert>}

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                        <Button
                            variant="contained"
                            startIcon={<NotificationsActiveIcon />}
                            disabled={busy}
                            onClick={enable}
                            sx={{ borderRadius: 2, py: 1.2 }}
                        >
                            Enable
                        </Button>
                        <Button
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteOutlineIcon />}
                            disabled={busy || !sub}
                            onClick={disable}
                            sx={{ borderRadius: 2, py: 1.2 }}
                        >
                            Unsubscribe
                        </Button>
                    </Stack>

                    {sub && (
                        <Typography sx={{ mt: 2, wordBreak: "break-all" }} variant="body2">
                            Endpoint: {sub.endpoint}
                        </Typography>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}
