import { v4 as uuidv4 } from 'uuid';
import { EarlyBuySubscription } from '../models/EarlyBuySubscription';
import { EarlyBuyNotificationLog } from '../models/EarlyBuyNotificationLog';
import { IEarlyBuySubscription } from '../models/EarlyBuySubscription';

export class EarlyBuyService {
  /**
   * Crear suscripción para un artículo sin stock
   */
  async createSubscription(
    userId: string,
    articleId: string,
    email: string
  ): Promise<IEarlyBuySubscription> {
    // Verificar si ya existe una suscripción ACTIVE para este usuario + artículo
    const existingSubscription = await EarlyBuySubscription.findOne({
      userId,
      articleId,
      status: 'ACTIVE',
    });

    if (existingSubscription) {
      throw new Error('CONFLICT: Suscripción activa ya existe para este artículo');
    }

    // Crear nueva suscripción
    const subscription = new EarlyBuySubscription({
      userId,
      articleId,
      email,
      status: 'ACTIVE',
      notifiedAt: null,
    });

    await subscription.save();
    return subscription;
  }

  /**
   * Obtener suscripción por usuario y artículo
   */
  async getSubscriptionByArticle(
    userId: string,
    articleId: string
  ): Promise<IEarlyBuySubscription | null> {
    return EarlyBuySubscription.findOne({
      userId,
      articleId,
    });
  }

  /**
   * Obtener todas las suscripciones activas del usuario
   */
  async getUserSubscriptions(userId: string): Promise<IEarlyBuySubscription[]> {
    return EarlyBuySubscription.find({
      userId,
      status: { $in: ['ACTIVE', 'NOTIFIED'] },
    }).lean();
  }

  /**
   * Cancelar suscripción
   */
  async cancelSubscription(userId: string, articleId: string): Promise<IEarlyBuySubscription | null> {
    const subscription = await EarlyBuySubscription.findOneAndUpdate(
      {
        userId,
        articleId,
        status: 'ACTIVE',
      },
      {
        status: 'CANCELED',
      },
      { new: true }
    );

    return subscription;
  }

  /**
   * Obtener suscripciones activas para un artículo (para notificación)
   */
  async getActiveSubscriptionsForArticle(articleId: string): Promise<IEarlyBuySubscription[]> {
    return EarlyBuySubscription.find({
      articleId,
      status: 'ACTIVE',
    });
  }

  /**
   * Marcar suscripción como notificada
   */
  async markAsNotified(subscriptionId: string): Promise<IEarlyBuySubscription | null> {
    return EarlyBuySubscription.findByIdAndUpdate(
      subscriptionId,
      {
        status: 'NOTIFIED',
        notifiedAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Registrar log de notificación
   */
  async logNotification(
    subscriptionId: string,
    type: 'EMAIL' | 'EVENT',
    error?: string
  ): Promise<any> {
    const log = new EarlyBuyNotificationLog({
      subscriptionId,
      notificationType: type,
      sentAt: error ? null : new Date(),
      error: error || null,
      retries: 0,
    });

    await log.save();
    return log;
  }

  /**
   * Actualizar estado de suscripción con timestamp
   */
  async updateSubscriptionStatus(
    subscriptionId: string,
    status: 'ACTIVE' | 'NOTIFIED' | 'CANCELED',
    notifiedAt?: Date
  ): Promise<IEarlyBuySubscription | null> {
    const updateData: any = { status };
    if (status === 'NOTIFIED' && notifiedAt) {
      updateData.notifiedAt = notifiedAt;
    }

    return EarlyBuySubscription.findByIdAndUpdate(subscriptionId, updateData, { new: true });
  }

  /**
   * Limpiar suscripciones expiradas (más de 30 días)
   */
  async cleanupExpiredSubscriptions(): Promise<any> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const result = await EarlyBuySubscription.deleteMany({
      status: { $in: ['NOTIFIED', 'CANCELED'] },
      createdAt: { $lt: thirtyDaysAgo },
    });

    console.log(`🧹 Limpieza completada: ${result.deletedCount} documentos eliminados`);
    return result;
  }
}

export default new EarlyBuyService();
