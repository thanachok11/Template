import webpush, { type PushSubscription } from "web-push";
import { env } from "../config/env";
import { PushSubscriptionModel } from "../models/PushSubscription";

if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
} else {
    console.warn("⚠️ Missing VAPID keys. Push sending will fail until set.");
}

export type PushPayload = {
    title: string;
    body: string;
    url?: string;
    icon?: string;
    badge?: string;
    data?: Record<string, any>;
};

export class PushService {
    static getPublicVapidKey() {
        if (!env.VAPID_PUBLIC_KEY) throw new Error("VAPID_PUBLIC_KEY_MISSING");
        return env.VAPID_PUBLIC_KEY;
    }

    static async upsertSubscription(params: {
        subscription: PushSubscription;
        userId?: string | null;
        userAgent?: string | null;
    }) {
        const { subscription, userId = null, userAgent = null } = params;

        if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
            throw new Error("INVALID_SUBSCRIPTION");
        }

        const doc = await PushSubscriptionModel.findOneAndUpdate(
            { endpoint: subscription.endpoint },
            {
                $set: {
                    userId,
                    endpoint: subscription.endpoint,
                    keys: subscription.keys,
                    userAgent,
                    isActive: true,
                },
            },
            { new: true, upsert: true }
        );

        return doc;
    }

    static async unsubscribe(endpoint: string) {
        if (!endpoint) throw new Error("ENDPOINT_REQUIRED");
        const r = await PushSubscriptionModel.deleteOne({ endpoint });
        return { deleted: r.deletedCount ?? 0 };
    }

    static async sendToAll(payload: PushPayload) {
        const subs = await PushSubscriptionModel.find({ isActive: true }).lean();
        const results = await Promise.allSettled(
            subs.map((s) =>
                this.sendOne({ endpoint: s.endpoint, keys: s.keys } as PushSubscription, payload)
            )
        );
        return this.summarize(results, subs.map((s) => s.endpoint));
    }

    private static async sendOne(subscription: PushSubscription, payload: PushPayload) {
        if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) {
            throw new Error("VAPID_KEYS_NOT_CONFIGURED");
        }

        const data = JSON.stringify({
            title: payload.title,
            body: payload.body,
            url: payload.url ?? "/",
            icon: payload.icon,
            badge: payload.badge,
            data: payload.data ?? {},
            ts: Date.now(),
        });

        return webpush.sendNotification(subscription, data);
    }

    private static async summarize(results: PromiseSettledResult<any>[], endpoints: string[]) {
        let sent = 0;
        let failed = 0;
        const toRemove: string[] = [];

        results.forEach((r, idx) => {
            if (r.status === "fulfilled") {
                sent += 1;
                return;
            }
            failed += 1;
            const err: any = r.reason;
            const code = err?.statusCode;
            if (code === 404 || code === 410) toRemove.push(endpoints[idx]);
        });

        let removed = 0;
        if (toRemove.length) {
            const del = await PushSubscriptionModel.deleteMany({ endpoint: { $in: toRemove } });
            removed = del.deletedCount ?? 0;
        }

        return { ok: true, total: results.length, sent, failed, removed };
    }
}
