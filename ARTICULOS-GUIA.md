# 📦 Guía - Gestión de Artículos y Suscripciones

Ahora tu microservicio puede **crear artículos con stock** y luego **suscribirse a ellos** para recibir notificaciones cuando vuelva a haber stock.

---

## 🚀 Flujo completo

```
1. Crear artículos (con stock disponible o sin stock)
   ↓
2. Consultar artículos disponibles
   ↓
3. Para artículos SIN STOCK → Crear suscripciones
   ↓
4. Cuando el stock se repone → Se notifica a los suscritos
```

---

## 📝 Ejemplos de Requests

### 1️⃣ CREAR ARTÍCULOS

**POST /v1/articles**

```bash
curl -X POST http://localhost:3005/v1/articles \
  -H "Content-Type: application/json" \
  -d '{
    "articleId": "article-001",
    "name": "Laptop Dell XPS",
    "description": "Laptop de alta gama",
    "price": 1200.99,
    "stock": 50,
    "minStock": 10
  }'
```

**Respuesta (201):**

```json
{
  "id": "507f1f77bcf86cd799439011",
  "articleId": "article-001",
  "name": "Laptop Dell XPS",
  "price": 1200.99,
  "stock": 50,
  "minStock": 10,
  "enabled": true,
  "createdAt": 1711000000000
}
```

---

### 2️⃣ OBTENER TODOS LOS ARTÍCULOS

**GET /v1/articles**

```bash
curl http://localhost:3005/v1/articles
```

**Respuesta (200):**

```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "articleId": "article-001",
    "name": "Laptop Dell XPS",
    "price": 1200.99,
    "stock": 50,
    "minStock": 10,
    "enabled": true,
    "createdAt": 1711000000000
  },
  {
    "id": "507f1f77bcf86cd799439012",
    "articleId": "article-002",
    "name": "Mouse Logitech",
    "price": 99.99,
    "stock": 0,
    "minStock": 20,
    "enabled": true,
    "createdAt": 1711000001000
  }
]
```

---

### 3️⃣ OBTENER UN ARTÍCULO ESPECÍFICO

**GET /v1/articles/{articleId}**

```bash
curl http://localhost:3005/v1/articles/article-001
```

---

### 4️⃣ ACTUALIZAR STOCK DE UN ARTÍCULO

**PUT /v1/articles/{articleId}/stock**

```bash
curl -X PUT http://localhost:3005/v1/articles/article-002/stock \
  -H "Content-Type: application/json" \
  -d '{"stock": 100}'
```

---

### 5️⃣ REPONER STOCK (incrementar)

**POST /v1/articles/{articleId}/restock**

```bash
curl -X POST http://localhost:3005/v1/articles/article-002/restock \
  -H "Content-Type: application/json" \
  -d '{"quantity": 50}'
```

Respuesta: Stock anterior de 0 → 50

---

### 6️⃣ OBTENER ARTÍCULOS SIN STOCK

**GET /v1/articles/status/out-of-stock**

```bash
curl http://localhost:3005/v1/articles/status/out-of-stock
```

**Respuesta:**

```json
[
  {
    "id": "507f1f77bcf86cd799439012",
    "articleId": "article-002",
    "name": "Mouse Logitech",
    "stock": 0,
    "minStock": 20
  }
]
```

---

## 📋 CREAR SUSCRIPCIONES A ARTÍCULOS SIN STOCK

Una vez creados los artículos, te suscribes a los que NO tienen stock:

### Paso 1: Ver artículos sin stock

```bash
curl http://localhost:3005/v1/articles/status/out-of-stock
```

### Paso 2: Suscribirse a un artículo

**POST /v1/earlybuy**

```bash
curl -X POST http://localhost:3005/v1/earlybuy \
  -H "Content-Type: application/json" \
  -d '{
    "articleId": "article-002",
    "userId": "user-123",
    "email": "juan@example.com"
  }'
```

**Respuesta (201):**

```json
{
  "id": "507f1f77bcf86cd799439013",
  "articleId": "article-002",
  "userId": "user-123",
  "status": "ACTIVE",
  "createdAt": 1711000000000
}
```

### Paso 3: Reponer stock

```bash
curl -X POST http://localhost:3005/v1/articles/article-002/restock \
  -H "Content-Type: application/json" \
  -d '{"quantity": 50}'
```

✅ Se notificará automáticamente (cuando conectes RabbitMQ)

---

## 🌱 LEVANTAR CON DATOS DE PRUEBA

Ejecuta el seed que crea 5 artículos + 5 suscripciones:

```bash
npm run seed
```

Esto genera:

- ✅ 5 artículos (2 sin stock, 3 con stock)
- ✅ 5 suscripciones activas
- ✅ 2 logs de notificación

---

## 📚 Resumen de Endpoints

| Método     | Ruta                               | Descripción           |
| ---------- | ---------------------------------- | --------------------- |
| **POST**   | `/v1/articles`                     | Crear artículo        |
| **GET**    | `/v1/articles`                     | Listar artículos      |
| **GET**    | `/v1/articles/{articleId}`         | Obtener artículo      |
| **PUT**    | `/v1/articles/{articleId}/stock`   | Actualizar stock      |
| **POST**   | `/v1/articles/{articleId}/restock` | Reponer stock         |
| **GET**    | `/v1/articles/status/out-of-stock` | Artículos sin stock   |
| **POST**   | `/v1/earlybuy`                     | Crear suscripción     |
| **GET**    | `/v1/earlybuy`                     | Listar suscripciones  |
| **GET**    | `/v1/earlybuy/{articleId}`         | Consultar suscripción |
| **DELETE** | `/v1/earlybuy/{articleId}`         | Cancelar suscripción  |

---

## 🧪 Flujo de Testing Completo

```bash
# 1. Limpiar y recargar datos
npm run seed

# 2. Levantar servidor
npm run dev

# 3. Ver artículos sin stock
curl http://localhost:3005/v1/articles/status/out-of-stock

# 4. Crear suscripción a artículo sin stock (article-002)
curl -X POST http://localhost:3005/v1/earlybuy \
  -H "Content-Type: application/json" \
  -d '{"articleId":"article-002","userId":"new-user","email":"test@example.com"}'

# 5. Reponer stock del artículo
curl -X POST http://localhost:3005/v1/articles/article-002/restock \
  -H "Content-Type: application/json" \
  -d '{"quantity":100}'

# 6. Ver suscripciones del usuario
curl http://localhost:3005/v1/earlybuy \
  -H "Content-Type: application/json" \
  -d '{"userId":"new-user"}'
```

---

## 📖 En Swagger

Abre tu navegador en:

```
http://localhost:3005/docs
```

Verás todas las rutas documentadas:

- **Articles** - Gestión de catálogo y stock
- **Early Buy** - Suscripciones y notificaciones
