RabbitMQ Integration Guide - Early Buy Microservice

## 📋 Contenido

1. [Configuración de RabbitMQ](#configuración-de-rabbitmq)
2. [Arquitectura](#arquitectura)
3. [Ejecutar el Microservicio](#ejecutar-el-microservicio)
4. [Prueba de Mensajería](#prueba-de-mensajería)
5. [Flujo de Eventos](#flujo-de-eventos)
6. [Troubleshooting](#troubleshooting)

---

## 🐰 Configuración de RabbitMQ

### Verificar si tengo RabbitMQ

El puerto **15672** es la interfaz de Management (UI web). El puerto **5672** es el puerto AMQP (protocolo de mensajería).

```powershell
# Ver contenedores Docker
docker ps -a | grep rabbit
```

### Crear/Iniciar RabbitMQ en Docker

#### Si NO existe el contenedor:

```powershell
docker run -d `
  --name rabbitmq `
  -p 5672:5672 `
  -p 15672:15672 `
  -e RABBITMQ_DEFAULT_USER=guest `
  -e RABBITMQ_DEFAULT_PASS=guest `
  rabbitmq:3.12-management
```

#### Si ya existe pero está detenido:

```powershell
docker start rabbitmq
```

### Acceder a Management UI

- **URL**: http://localhost:15672
- **Usuario**: guest
- **Contraseña**: guest

En la UI podrás ver:

- 📊 Exchanges (temas de mensajes)
- 📦 Queues (colas)
- 📡 Connections (conexiones activas)

---

## 🏗️ Arquitectura

### Exchanges y Queues Implementadas

#### `catalog.events` (Fanout Exchange)

- **Tipo**: Fanout (broadcast a todos los subscribers)
- **Propósito**: Recibir eventos de actualización de stock desde Catalog microservice
- **Queue**: `earlybuy.stock-updates` se suscribe aquí

#### `catalog.events.dlq` (Direct Exchange)

- **Tipo**: Direct (mensaje dirigido)
- **Propósito**: Dead Letter Queue para errores
- **Queue**: `earlybuy.dlq` para almacenar mensajes fallidos

#### `earlybuy.events` (Fanout Exchange)

- **Tipo**: Fanout (será usado por otros microservicios)
- **Propósito**: Publicar eventos de notificación a usuarios
- **Routing Key**: `user.notified`

### Estructura del Evento de Stock

Cuando Catalog publica un evento, tiene este formato:

```json
{
  "articleId": "article-001",
  "stock": 50,
  "previousStock": 0,
  "timestamp": "2025-03-21T14:30:00Z",
  "source": "catalog-microservice"
}
```

El Early Buy Microservice:

1. ✅ Recibe el evento en `earlybuy.stock-updates`
2. ✅ Verifica si hay suscripciones ACTIVE para ese artículo
3. ✅ Cambia su estado a NOTIFIED
4. ✅ Publica evento `earlybuy-notified` a otros servicios

---

## 🚀 Ejecutar el Microservicio

### 1. Verificar Variables de Entorno

Confirma que `.env` tenga:

```env
MONGO_URL=mongodb://localhost:27017/earlybuy
RABBITMQ_URL=amqp://guest:guest@localhost:5672
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Iniciar el Servidor

```bash
# Modo desarrollo (con auto-reload)
npm run dev

# O modo producción
npm run build
npm run start
```

### Esperado en Consola

```
🐰 Conectando a RabbitMQ...
✅ Conectado a RabbitMQ
📡 Inicializando consumers de Early Buy...
✅ Consumers de Early Buy inicializados

╔════════════════════════════════════════╗
║   🚀 Early Buy Microservice activo    ║
║   📡 Puerto: 3005                      ║
║   📊 DB: MongoDB                       ║
║   🐰 RabbitMQ: Conectado               ║
║   📖 Swagger: http://localhost:3005/docs║
╚════════════════════════════════════════╝
```

---

## 🧪 Prueba de Mensajería

### Script de Prueba Incluido

```bash
npm run test:rabbit
```

Este script:

1. Conecta a RabbitMQ
2. Declara el exchange `catalog.events`
3. Publica un evento simulado de stock para `article-001`
4. Desconecta

### Resultado Esperado

En consola verás:

```
📤 Mensaje publicado a exchange 'catalog.events' con routing key ''
💡 Verifica la consola del microservicio para ver si procesa el evento
✨ Test completado
```

Y en la consola del microservicio:

```
📦 Evento de stock recibido: { articleId: 'article-001', stock: 50, previousStock: 0, ... }
✅ Artículo article-001 ahora tiene stock disponible
📬 Notificando a X usuario(s) para artículo article-001
📧 Notificación enviada a juan@example.com
📤 Mensaje publicado a exchange 'earlybuy.events' con routing key 'user.notified'
```

### Test Manual con RabbitMQ Management

1. Abre http://localhost:15672
2. Ve a **Exchanges** → `catalog.events`
3. Ingresa en **Publish message**:

```json
{
  "articleId": "article-001",
  "stock": 50,
  "previousStock": 0,
  "timestamp": "2025-03-21T14:30:00Z"
}
```

4. Click **Publish message**
5. Revisa la consola del microservicio para confirmar que procesó el evento

---

## 📊 Flujo de Eventos

### Escenario: Artículo regresa a stock

```
┌─────────────────────────────────────────────────────────────┐
│   1. Catalog Microservice detecta que article-001 tiene    │
│      stock (pasó de 0 a 50 unidades)                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   2. Catalog publica evento en exchange 'catalog.events'    │
│      {                                                      │
│        "articleId": "article-001",                          │
│        "stock": 50,                                         │
│        "previousStock": 0                                   │
│      }                                                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   3. Early Buy recibe evento en queue                       │
│      'earlybuy.stock-updates'                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   4. Early Buy consulta BD:                                 │
│      - Busca suscripciones ACTIVE para article-001          │
│      - Encuentra: juan@example.com, maria@example.com       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   5. Early Buy actualiza BD:                                │
│      - Cambia estado de ACTIVE → NOTIFIED                   │
│      - Registra timestamp de notificación                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   6. Early Buy publica evento 'earlybuy-notified' a        │
│      otros servicios (Email service, Notification service)  │
│      {                                                      │
│        "subscriptionId": "...",                             │
│        "userId": "user-123",                                │
│        "articleId": "article-001",                          │
│        "email": "juan@example.com",                         │
│        "timestamp": "2025-03-21T14:30:00Z"                  │
│      }                                                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│   7. Otros servicios procesan la notificación               │
│      (envían email, guarda en log, etc)                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Troubleshooting

### ❌ "Connection refused" o "ECONNREFUSED"

**Causa**: RabbitMQ no está corriendo

**Solución**:

```powershell
# Verificar si el contenedor existe
docker ps -a | grep rabbitmq

# Iniciarlo si existe
docker start rabbitmq

# O crearlo si no existe
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 -e RABBITMQ_DEFAULT_USER=guest -e RABBITMQ_DEFAULT_PASS=guest rabbitmq:3.12-management
```

### ❌ "⚠️ RabbitMQ no disponible - continuando sin messaging"

**Causa**: RabbitMQ no responde al conectar

**Por qué es OK**: El microservicio continúa funcionando sin RabbitMQ (las suscripciones REST siguen trabajando)

**Acción**: Inicia RabbitMQ y el consumer se activará cuando vuelva a conectar

### ❌ "Error: Canal RabbitMQ no inicializado"

**Causa**: Intentaste usar publish/consume sin estar conectado

**Solución**: Verifica que el servidor está en la función `connect()` y espera a que complete

### ✅ "Mensaje no publicado (Buffer lleno)"

**Causa**: El canal está ocupado

**Solución**: Normalmente se resuelve solo, pero puedes reiniciar el servidor

---

## 📚 Comandos Útiles

```bash
# Iniciar servidor en desarrollo
npm run dev

# Compilar TypeScript
npm run build

# Generar datos de prueba
npm run seed

# Prueba de RabbitMQ
npm run test:rabbit

# Limpiar base de datos (reinicia desde seed)
npm run db:reset
```

---

## 🔐 Variables de Entorno Disponibles

```env
# Microservicio
PORT=3005
NODE_ENV=development

# Base de Datos
MONGO_URL=mongodb://localhost:27017/earlybuy

# Mensajería
RABBITMQ_URL=amqp://guest:guest@localhost:5672

# Logging (opcional)
FLUENT_URL=localhost:24224
```

---

## 📞 Endpoints REST Disponibles

Una vez iniciado el servidor, accede a:

- **API Docs**: http://localhost:3005/docs (Swagger UI)
- **Health Check**: http://localhost:3005/health
- **RabbitMQ UI**: http://localhost:15672 (usuario/contrasña: guest/guest)

---

## 🎯 Próximos Pasos

1. ✅ RabbitMQ configurado e inicializado
2. ✅ Consumer escuchando eventos de stock
3. ⏳ **PRÓXIMO**: Integrar con Catalog Microservice (esperar eventos reales)
4. ⏳ **PRÓXIMO**: Implementar Email/Notification service para procesar `earlybuy-notified`
5. ⏳ **PRÓXIMO**: Agregar reintentos y manejo de errores más robusto

---

¿Necesitas ayuda con los próximos pasos?
