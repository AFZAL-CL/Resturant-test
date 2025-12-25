#!/bin/bash

BASE_URL="http://localhost:5000/api"

echo "1. Logging in..."
LOGIN_RES=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "admin123"}')

echo "Login Response: $LOGIN_RES"

TOKEN=$(echo $LOGIN_RES | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "ERROR: Login failed. Token is empty."
  exit 1
fi

echo "Token: ${TOKEN:0:10}..."

echo "2. Getting Branch..."
BRANCH_RES=$(curl -s -X GET "$BASE_URL/branches")
BRANCH_ID=$(echo $BRANCH_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Branch ID: $BRANCH_ID"

echo "3. Getting Initial Floor Map..."
curl -s -X GET "$BASE_URL/tables/branch/$BRANCH_ID/floormap" \
  -H "Authorization: Bearer $TOKEN" | head -c 200
echo "..."

echo "4. Creating Immediate Reservation..."
START_TIME=$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")
END_TIME=$(date -u -d "+2 hours" +"%Y-%m-%dT%H:%M:%S.000Z")

RES_RES=$(curl -s -X POST "$BASE_URL/reservations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"branchId\": \"$BRANCH_ID\",
    \"partySize\": 2,
    \"startTime\": \"$START_TIME\",
    \"endTime\": \"$END_TIME\",
    \"source\": \"walk-in\"
  }")

echo "Reservation Response: $RES_RES"

echo "5. Getting Updated Floor Map..."
curl -s -X GET "$BASE_URL/tables/branch/$BRANCH_ID/floormap" \
  -H "Authorization: Bearer $TOKEN" | grep "occupied"

echo "Done."
