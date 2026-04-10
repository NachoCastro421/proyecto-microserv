import mongoose, { Document, Schema } from 'mongoose';

export interface IEarlyBuyNotificationLog extends Document {
  subscriptionId: string;
  notificationType: 'EMAIL' | 'EVENT';
  sentAt: Date | null;
  error: string | null;
  retries: number;
  createdAt: Date;
}

const earlyBuyNotificationLogSchema = new Schema<IEarlyBuyNotificationLog>(
  {
    subscriptionId: {
      type: String,
      required: true,
      index: true,
    },
    notificationType: {
      type: String,
      enum: ['EMAIL', 'EVENT'],
      required: true,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    error: {
      type: String,
      default: null,
    },
    retries: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: 'createdAt' },
  }
);

export const EarlyBuyNotificationLog = mongoose.model<IEarlyBuyNotificationLog>(
  'EarlyBuyNotificationLog',
  earlyBuyNotificationLogSchema
);
