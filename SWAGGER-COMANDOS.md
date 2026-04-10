# 🎯 Comandos para Levantar Swagger - Early Buy Microservice

---

## 1️⃣ Instalar dependencias de Swagger

```bash
npm install swagger-ui-express swagger-jsdoc
npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc
```

**Windows (PowerShell):**

```powershell
npm install swagger-ui-express swagger-jsdoc; npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc
```

---

## 2️⃣ Compilar TypeScript

```bash
npm run build
```

---

## 3️⃣ Levantar el servidor

**Desarrollo (recomendado - con hot reload):**

```bash
npm run dev
```

**Producción:**

```bash
npm start
```

---

## 4️⃣ Acceder a Swagger UI

Una vez que el servidor esté corriendo, abre en tu navegador:

```
http://localhost:3005/docs
```

O directamente desde JSON:

```
http://localhost:3005/docs.json
```

---

## 📋 Flujo completo (copiar-pegar)

### PowerShell

```powershell
# 1. Instalar dependencias
npm install swagger-ui-express swagger-jsdoc
npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc

# 2. Compilar (si quieres)
npm run build

# 3. Levantar servidor en desarrollo
npm run dev
```

### CMD

```cmd
REM 1. Instalar dependencias
npm install swagger-ui-express swagger-jsdoc
npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc

REM 2. Compilar (si quieres)
npm run build

REM 3. Levantar servidor en desarrollo
npm run dev
```

### Bash (Git Bash / WSL)

```bash
# 1. Instalar dependencias
npm install swagger-ui-express swagger-jsdoc && npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc

# 2. Compilar
npm run build

# 3. Levantar servidor
npm run dev
```

---

## ✨ Lo que recibirás en Swagger UI

📍 **URL:** `http://localhost:3005/docs`

Verás:

- ✅ Todos los endpoints dokumentados
- ✅ Parámetros requeridos y opcionales
- ✅ Esquemas de request/response
- ✅ Códigos HTTP esperados
- ✅ **Botón "Try it out"** para probar endpoints directamente desde el navegador
- ✅ Autenticación con Bearer Token

---

## 🧪 Endpoints disponibles en Swagger

1. **POST /v1/earlybuy** - Crear suscripción
2. **GET /v1/earlybuy** - Listar suscripciones del usuario
3. **GET /v1/earlybuy/{articleId}** - Obtener suscripción por artículo
4. **DELETE /v1/earlybuy/{articleId}** - Cancelar suscripción
5. **GET /health** - Health check

---

## 🔐 Autenticar en Swagger

En la interfaz de Swagger:

1. Haz clic en el botón **"Authorize"** (verde arriba a la derecha)
2. Pega tu token JWT en el formato: `Bearer eyJhbGciOi...`
3. Haz clic en **"Authorize"**
4. Ahora todos los requests enviados incluirán tu token

---

## 📝 Notas

- Los archivos fueron creados/actualizados:
  - `src/config/swagger.ts` - Configuración de Swagger
  - `src/routes/earlybuy.ts` - Rutas con documentación JSDoc
  - `src/index.ts` - Integración de Swagger UI

- Swagger se regenera automáticamente cada vez que levantas el servidor
- Los comentarios `@swagger` en las rutas son lo que genera la documentación

---

## ❌ Si no anda

**Problema:** "Cannot find module 'swagger-ui-express'"

```bash
# Solución:
npm install
npm run build
npm run dev
```

**Problema:** TypeScript errors

```bash
# Solución:
npx tsc --noEmit  # Verificar errores
npm run build     # Compilar
```

**Problema:** Puerto 3005 already in use

```bash
# Opción 1: Cambiar en .env
PORT=3006

# Opción 2: Matar proceso en Windows
netstat -ano | findstr :3005
taskkill /PID <PID> /F
```

---

## 🎯 Resumen

| Comando                                                                 | Descripción                    |
| ----------------------------------------------------------------------- | ------------------------------ |
| `npm install swagger-ui-express swagger-jsdoc`                          | Instalar librerías Swagger     |
| `npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc` | Instalar tipos TypeScript      |
| `npm run dev`                                                           | Levantar servidor (desarrollo) |
| `npm run build`                                                         | Compilar TypeScript            |
| `npm start`                                                             | Levantar servidor (producción) |
| Navegar a `http://localhost:3005/docs`                                  | Acceder a Swagger UI           |

---

**¡Listo! Tu API ahora tiene documentación interactiva con Swagger.** 🎉
