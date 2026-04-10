import { Router } from 'express';
import EarlyBuyController from '../controllers/EarlyBuyController';

const router = Router();

/**
 * @swagger
 * /v1/earlybuy:
 *   post:
 *     summary: Suscribirse a producto sin stock
 *     description: Crea una nueva suscripción para un artículo sin stock
 *     tags:
 *       - Early Buy
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSubscriptionRequest'
 *           example:
 *             articleId: "article-002"
 *             userId: "user-123"
 *             email: "juan@example.com"
 *     responses:
 *       201:
 *         description: Suscripción creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EarlyBuySubscription'
 *       400:
 *         description: Falta articleId, userId o email en el body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Ya existe una suscripción activa para este artículo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.post('/v1/earlybuy', EarlyBuyController.createSubscription.bind(EarlyBuyController));

/**
 * @swagger
 * /v1/earlybuy:
 *   get:
 *     summary: Obtener todas las suscripciones del usuario
 *     description: Lista todas las suscripciones activas, notificadas o canceladas del usuario
 *     tags:
 *       - Early Buy
 *     responses:
 *       200:
 *         description: Lista de suscripciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/EarlyBuySubscription'
 *       500:
 *         description: Error interno del servidor
 */
router.get('/v1/earlybuy', EarlyBuyController.getUserSubscriptions.bind(EarlyBuyController));

/**
 * @swagger
 * /v1/earlybuy/{articleId}:
 *   get:
 *     summary: Obtener suscripción por artículo
 *     description: Obtiene la suscripción del usuario para un artículo específico
 *     tags:
 *       - Early Buy
 *     parameters:
 *       - name: articleId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del artículo
 *         example: article-001
 *     responses:
 *       200:
 *         description: Suscripción encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EarlyBuySubscription'
 *       404:
 *         description: No existe suscripción para este artículo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.get(
  '/v1/earlybuy/:articleId',
  EarlyBuyController.getSubscriptionByArticle.bind(EarlyBuyController)
);

/**
 * @swagger
 * /v1/earlybuy/{articleId}:
 *   delete:
 *     summary: Cancelar suscripción
 *     description: Marca la suscripción de un artículo como CANCELED
 *     tags:
 *       - Early Buy
 *     parameters:
 *       - name: articleId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del artículo
 *         example: article-001
 *     responses:
 *       200:
 *         description: Suscripción cancelada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 id:
 *                   type: string
 *       404:
 *         description: No existe suscripción activa para este artículo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 */
router.delete(
  '/v1/earlybuy/:articleId',
  EarlyBuyController.cancelSubscription.bind(EarlyBuyController)
);

export default router;
