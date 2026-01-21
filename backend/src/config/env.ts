import dotenv from "dotenv";
dotenv.config();

const split = (v?: string) =>
    (v ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

export const env = {
    PORT: Number(process.env.PORT || 4000),
    MONGODB_URI: process.env.MONGODB_URI || "",
    CORS_ORIGINS: split(process.env.CORS_ORIGINS || "http://localhost:5173"),

    VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY || "",
    VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY || "",
    VAPID_SUBJECT: process.env.VAPID_SUBJECT || "mailto:example@example.com",
};
