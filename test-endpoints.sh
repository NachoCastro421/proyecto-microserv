#!/bin/bash

# Script para testear endpoints locales

BASE_URL="http://localhost:3005"
TOKEN="Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyMTIzIiwiZW1haWwiOiJ1c2VyQGV4YW1wbGUuY29tIn0.x3K5Z9-test-token"

echo "🧪 Testendo Early Buy Microservice"
echo ""

# Health check
echo "1️⃣  Health Check:"
curl -X GET "$BASE_URL/health"
echo -e "\n"

# Crear suscripción
echo "2️⃣  Crear Suscripción:"
curl -X POST "$BASE_URL/v1/earlybuy" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"articleId":"article-001"}'
echo -e "\n\n"

# Obtener suscripciones del usuario
echo "3️⃣  Obtener Suscripciones del Usuario:"
curl -X GET "$BASE_URL/v1/earlybuy" \
  -H "Authorization: $TOKEN"
echo -e "\n\n"

# Obtener suscripción por artículo
echo "4️⃣  Obtener Suscripción por Artículo:"
curl -X GET "$BASE_URL/v1/earlybuy/article-001" \
  -H "Authorization: $TOKEN"
echo -e "\n\n"

# Cancelar suscripción
echo "5️⃣  Cancelar Suscripción:"
curl -X DELETE "$BASE_URL/v1/earlybuy/article-001" \
  -H "Authorization: $TOKEN"
echo -e "\n\n"

echo "✅ Tests completados"
