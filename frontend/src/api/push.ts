import { api } from "./client";

export async function getVapidPublicKey() {
    const { data } = await api.get("/api/push/vapid");
    return data.publicKey as string;
}

export async function subscribePush(subscription: PushSubscription) {
    const { data } = await api.post("/api/push/subscribe", { subscription, userId: null });
    return data as { ok: boolean; subscriptionId: string };
}

export async function unsubscribePush(endpoint: string) {
    const { data } = await api.post("/api/push/unsubscribe", { endpoint });
    return data as { ok: boolean; deleted: number };
}

export async function sendBroadcast(payload: { title: string; body: string; url?: string }) {
    const { data } = await api.post("/api/push/send", { payload });
    return data as { ok: boolean; total: number; sent: number; failed: number; removed: number };
}
