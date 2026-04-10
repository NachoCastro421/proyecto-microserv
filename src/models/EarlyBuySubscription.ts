import mongoose, { Document, Schema } from 'mongoose';

export interface IEarlyBuySubscription extends Document {
  userId: string;
  articleId: string;
  email: string;
  status: 'ACTIVE' | 'NOTIFIED' | 'CANCELED';
  createdAt: Date;
  notifiedAt: Date | null;
}

const earlyBuySubscriptionSchema = new Schema<IEarlyBuySubscription>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    articleId: {
      type: String,
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'NOTIFIED', 'CANCELED'],
      default: 'ACTIVE',
      index: true,
    },
    notifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

// Crear índice único para evitar duplicados (usuario + artículo)
earlyBuySubscriptionSchema.index({ userId: 1, articleId: 1, status: 1 });

export const EarlyBuySubscription = mongoose.model<IEarlyBuySubscription>(
  'EarlyBuySubscription',
  earlyBuySubscriptionSchema
);
