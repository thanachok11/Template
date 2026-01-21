self.addEventListener("push", (event) => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch { data = {}; }

    const title = data.title || "Notification";
    const options = {
        body: data.body || "",
        icon: data.icon || "/vite.svg",
        badge: data.badge || "/vite.svg",
        data: { url: data.url || "/" },
    };

    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const url = event.notification?.data?.url || "/";

    event.waitUntil(
        (async () => {
            const all = await clients.matchAll({ type: "window", includeUncontrolled: true });
            for (const c of all) {
                if ("focus" in c) {
                    c.focus();
                    if ("navigate" in c) c.navigate(url);
                    return;
                }
            }
            if (clients.openWindow) await clients.openWindow(url);
        })()
    );
});
