import mongoose, { Schema } from "mongoose";

const PushSubscriptionSchema = new Schema(
    {
        userId: { type: String, default: null, index: true },
        endpoint: { type: String, required: true, unique: true, index: true },
        keys: {
            p256dh: { type: String, required: true },
            auth: { type: String, required: true },
        },
        userAgent: { type: String, default: null },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const PushSubscriptionModel =
    mongoose.models.PushSubscription ||
    mongoose.model("PushSubscription", PushSubscriptionSchema);
