
---

# ⚡ Starter Realtime + Web Push Template

### (React + Node.js + Socket.io + MongoDB)

A production-ready **starter kit** for building applications with **Realtime updates** and **Web Push Notifications**. Skip the boilerplate and start building your core features immediately.

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, Material UI (MUI) |
| **Backend** | Node.js, Express, Socket.io |
| **Database** | MongoDB (Mongoose) |
| **Push Service** | Web Push (VAPID) |
| **Deployment** | Render (API), Vercel (Frontend) |

---

## ✨ Features

* ✅ **Realtime (Socket.io):** Live connection status, Ping/Pong connectivity tests, and broadcast events.
* ✅ **Web Push Notifications:** full Service Worker integration, Subscribe/Unsubscribe flow, and automatic cleanup of invalid subscriptions (`404/410 Gone`).
* ✅ **Production Ready:** Pre-configured CORS, environment variables, and deployment scripts for Render and Vercel.
* ✅ **Developer Experience:** Clean folder structure, TypeScript support, and GitHub Actions CI.

---

## 🧩 Use Cases

This template is perfect for:

* **Queue Systems:** Restaurant/Clinic/Kiosk status updates.
* **Kitchen Display Systems (KDS):** Realtime order management.
* **Admin Dashboards:** Broadcast announcements or system alerts.
* **Event-Driven Apps:** Realtime analytics and notification-heavy platforms.

---

## 🗂 Repository Structure

```text
starter-realtime-push/
├── backend/
│   ├── src/
│   │   ├── config/          # DB & Env configs
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Push notification logic
│   │   └── socket/          # Socket.io handlers
│   └── render.yaml          # Render blueprint
├── frontend/
│   ├── public/sw.js         # Service Worker for Push
│   ├── src/
│   │   ├── api/             # Axios clients
│   │   ├── pages/           # Socket & Push demo pages
│   │   └── utils/           # VAPID & Helper functions
└── .github/workflows/       # CI/CD pipelines

```

---

## 🚀 Local Development

### 1. Clone & Install

```bash
git clone https://github.com/<yourname>/<repo>.git
cd <repo>

```

### 2. Backend Setup

1. Navigate to `backend` and install dependencies: `npm install`
2. Create `.env` file from `.env.example`.
3. **Generate VAPID Keys:**
```bash
node -e "const webpush=require('web-push'); console.log(webpush.generateVAPIDKeys())"

```


4. Update your `.env`:
```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/starter
CORS_ORIGINS=http://localhost:5173
VAPID_PUBLIC_KEY=YOUR_PUBLIC_KEY
VAPID_PRIVATE_KEY=YOUR_PRIVATE_KEY
VAPID_SUBJECT=mailto:you@example.com

```


5. Start dev server: `npm run dev`

### 3. Frontend Setup

1. Navigate to `frontend` and install: `npm install`
2. Update `.env`:
```env
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000

```


3. Start app: `npm run dev`

---

## 🌍 Production Deployment

### **Step 1: Backend (Render)**

* **Build Command:** `npm install && npm run build`
* **Start Command:** `npm run start`
* **Env Vars:** Add all keys from your `.env` to Render Dashboard.

### **Step 2: Frontend (Vercel)**

* **Root Directory:** `frontend`
* **Env Vars:** Set `VITE_API_URL` and `VITE_SOCKET_URL` to your Render backend URL.

> [!IMPORTANT]
> **CORS Policy:** หลังจาก Deploy Frontend แล้ว อย่าลืมกลับไปแก้ไข `CORS_ORIGINS` ใน Backend ให้เป็น URL ของ Vercel (e.g., `https://your-app.vercel.app`) และสั่ง Redeploy ครับ

---

## 🛠 Troubleshooting

| Issue | Potential Solution |
| --- | --- |
| **CORS Error** | Ensure `CORS_ORIGINS` in Backend matches your Frontend URL exactly (No trailing slash). |
| **Push Subscribe Error** | If you changed VAPID keys, you must **Unsubscribe** or clear site data before re-subscribing. |
| **Socket Not Connecting** | Check if the backend is on a "Free Plan" (Render); it might be sleeping. Wait 30s for a cold start. |

---

## 🔐 Security Recommendations

1. **Auth:** Implement JWT or Session-based authentication for the `/api/push/send` endpoint.
2. **Validation:** Use **Zod** or **Joi** to validate incoming request bodies.
3. **Rate Limiting:** Add `express-rate-limit` to prevent spamming notifications.

---

## 📌 License

MIT License — Feel free to use this for your personal or commercial projects!

---