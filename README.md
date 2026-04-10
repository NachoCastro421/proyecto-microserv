# 🚀 Early Buy Microservice

Microservicio para notificaciones de reposición de stock en un ecommerce.

## 📋 Requisitos

- Node.js v16+
- MongoDB
- npm o yarn

## 🔧 Instalación

1. Clonar/acceder al proyecto
2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Crear archivo `.env` basado en `.env.example`:

   ```bash
   cp .env.example .env
   ```

4. Configurar variables de entorno en `.env`:
   ```env
   PORT=3005
   NODE_ENV=development
   MONGO_URL=mongodb://localhost:27017/earlybuy
   JWT_SECRET=tu_secret_key_aqui
   AUTH_SERVICE_URL=http://localhost:3000
   ```

## 🚀 Ejecutar

**Desarrollo (con hot-reload):**

```bash
npm run dev
```

**Producción:**

```bash
npm run build
npm run start
```

## 📡 API Endpoints

### 1. Crear Suscripción

```
POST /v1/earlybuy
Authorization: Bearer <token>
Content-Type: application/json

{
  "articleId": "12345"
}

Response (201):
{
  "id": "efc32a98",
  "articleId": "12345",
  "userId": "4321",
  "status": "ACTIVE",
  "createdAt": 1697223456000
}
```

### 2. Obtener Suscripciones del Usuario

```
GET /v1/earlybuy
Authorization: Bearer <token>

Response (200):
[
  {
    "id": "efc32a98",
    "articleId": "12345",
    "status": "ACTIVE",
    "createdAt": 1697223456000
  }
]
```

### 3. Obtener Suscripción por Artículo

```
GET /v1/earlybuy/:articleId
Authorization: Bearer <token>

Response (200):
{
  "id": "efc32a98",
  "articleId": "12345",
  "userId": "4321",
  "status": "ACTIVE",
  "createdAt": 1697223456000,
  "notifiedAt": null
}
```

### 4. Cancelar Suscripción

```
DELETE /v1/earlybuy/:articleId
Authorization: Bearer <token>

Response (200):
{
  "id": "efc32a98",
  "articleId": "12345",
  "status": "CANCELED",
  "message": "Suscripción cancelada exitosamente"
}
```

## 🗄️ Modelos de Datos

### EarlyBuySubscription

```
{
  _id: ObjectId
  userId: String (requerido)
  articleId: String (requerido)
  email: String (requerido)
  status: String (ACTIVE | NOTIFIED | CANCELED)
  createdAt: Date
  notifiedAt: Date | null
  updatedAt: Date
}
```

### EarlyBuyNotificationLog

```
{
  _id: ObjectId
  subscriptionId: String
  notificationType: String (EMAIL | EVENT)
  sentAt: Date | null
  error: String | null
  retries: Number
  createdAt: Date
}
```

## 🔐 Autenticación

Todos los endpoints requieren un token JWT en el header:

```
Authorization: Bearer <token>
```

El token debe contener:

```json
{
  "userId": "user-id",
  "email": "user@email.com"
}
```

## 🧹 Limpieza de Datos

Para limpiar suscripciones expiradas (>30 días):

```javascript
import EarlyBuyService from "./src/services/EarlyBuyService";
await EarlyBuyService.cleanupExpiredSubscriptions();
```

Puedes ejecutar esto periódicamente con un cron job o scheduler.

## 🔄 Próximos Pasos (Integración con RabbitMQ)

Cuando quieras conectar con el ecommerce:

1. Consumir eventos de `catalog-stock-updated` (cuando hay reposición)
2. Notificar a usuarios suscritos
3. Publicar mensaje en `earlybuy-notified`

## 📞 Endpoints de Referencia (otros servicios)

- **CatalogGo**: `http://localhost:3002`
- **CartGo**: `http://localhost:3003`
- **OrdersGo**: `http://localhost:3004`
- **ImageGo**: `http://localhost:3001`

## 📝 Licencia

ISC
