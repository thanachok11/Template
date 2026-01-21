import { Router } from "express";
import type { PushSubscription } from "web-push";
import { PushService, type PushPayload } from "../services/push.service";

const router = Router();

router.get("/vapid", (_req, res) => {
    try {
        return res.json({ publicKey: PushService.getPublicVapidKey() });
    } catch (e: any) {
        return res.status(500).json({ message: e?.message ?? "FAILED_TO_GET_VAPID" });
    }
});

router.post("/subscribe", async (req, res) => {
    try {
        const { subscription, userId } = req.body as { subscription: PushSubscription; userId?: string | null };
        const ua = req.headers["user-agent"];
        const doc = await PushService.upsertSubscription({
            subscription,
            userId: userId ?? null,
            userAgent: typeof ua === "string" ? ua : null,
        });
        return res.json({ ok: true, subscriptionId: doc._id });
    } catch (e: any) {
        const msg = e?.message ?? "SUBSCRIBE_FAILED";
        return res.status(msg === "INVALID_SUBSCRIPTION" ? 400 : 500).json({ message: msg });
    }
});

router.post("/unsubscribe", async (req, res) => {
    try {
        const { endpoint } = req.body as { endpoint: string };
        const r = await PushService.unsubscribe(endpoint);
        return res.json({ ok: true, ...r });
    } catch (e: any) {
        const msg = e?.message ?? "UNSUBSCRIBE_FAILED";
        return res.status(msg === "ENDPOINT_REQUIRED" ? 400 : 500).json({ message: msg });
    }
});

router.post("/send", async (req, res) => {
    try {
        const { payload } = req.body as { payload: PushPayload };
        if (!payload?.title || !payload?.body) return res.status(400).json({ message: "TITLE_AND_BODY_REQUIRED" });
        const r = await PushService.sendToAll(payload);
        return res.json(r);
    } catch (e: any) {
        return res.status(500).json({ message: e?.message ?? "SEND_FAILED" });
    }
});

export default router;
