import { Request, Response } from 'express';
import EarlyBuyService from '../services/EarlyBuyService';

export class EarlyBuyController {
  /**
   * POST /v1/earlybuy
   * Crear suscripción para un artículo sin stock
   */
  async createSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { articleId, userId, email } = req.body;

      // Validar entrada
      if (!articleId) {
        res.status(400).json({ error: 'articleId es requerido' });
        return;
      }

      if (!userId || !email) {
        res.status(400).json({ error: 'userId y email son requeridos' });
        return;
      }

      // Crear suscripción
      const subscription = await EarlyBuyService.createSubscription(
        userId,
        articleId,
        email
      );

      res.status(201).json({
        id: subscription._id,
        articleId: subscription.articleId,
        userId: subscription.userId,
        status: subscription.status,
        createdAt: subscription.createdAt.getTime(),
      });
    } catch (error: any) {
      if (error.message.includes('CONFLICT')) {
        res.status(409).json({ error: 'El usuario ya tiene una suscripción activa para este artículo' });
      } else {
        console.error('Error creating subscription:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
      }
    }
  }

  /**
   * GET /v1/earlybuy/:articleId
   * Consultar estado de suscripción por artículo
   */
  async getSubscriptionByArticle(req: Request, res: Response): Promise<void> {
    try {
      const { articleId } = req.params;
      const userId = req.body.userId || req.headers['x-user-id'];

      if (!userId) {
        res.status(400).json({ error: 'userId es requerido (en body o header x-user-id)' });
        return;
      }

      const subscription = await EarlyBuyService.getSubscriptionByArticle(userId as string, articleId);

      if (!subscription) {
        res.status(404).json({ error: 'No existe suscripción para este artículo' });
        return;
      }

      res.json({
        id: subscription._id,
        articleId: subscription.articleId,
        userId: subscription.userId,
        status: subscription.status,
        createdAt: subscription.createdAt.getTime(),
        notifiedAt: subscription.notifiedAt ? subscription.notifiedAt.getTime() : null,
      });
    } catch (error) {
      console.error('Error getting subscription:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  /**
   * GET /v1/earlybuy
   * Consultar todas las suscripciones del usuario
   */
  async getUserSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.body.userId || req.headers['x-user-id'];

      if (!userId) {
        res.status(400).json({ error: 'userId es requerido (en body o header x-user-id)' });
        return;
      }

      const subscriptions = await EarlyBuyService.getUserSubscriptions(userId as string);

      const formatted = subscriptions.map((sub) => ({
        id: sub._id,
        articleId: sub.articleId,
        status: sub.status,
        createdAt: sub.createdAt.getTime(),
      }));

      res.json(formatted);
    } catch (error) {
      console.error('Error getting user subscriptions:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  /**
   * DELETE /v1/earlybuy/:articleId
   * Cancelar suscripción
   */
  async cancelSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { articleId } = req.params;
      const userId = req.body.userId || req.headers['x-user-id'];

      if (!userId) {
        res.status(400).json({ error: 'userId es requerido (en body o header x-user-id)' });
        return;
      }

      const subscription = await EarlyBuyService.cancelSubscription(userId as string, articleId);

      if (!subscription) {
        res.status(404).json({ error: 'No existe suscripción activa para este artículo' });
        return;
      }

      res.json({
        message: 'Suscripción cancelada exitosamente',
        id: subscription._id,
      });
    } catch (error) {
      console.error('Error canceling subscription:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
}

export default new EarlyBuyController();
