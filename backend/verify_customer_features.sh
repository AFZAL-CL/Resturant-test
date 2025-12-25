#!/bin/bash

BASE_URL="http://localhost:5000/api"

echo "1. Getting Branch..."
BRANCH_RES=$(curl -s -X GET "$BASE_URL/branches")
BRANCH_ID=$(echo $BRANCH_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Branch ID: $BRANCH_ID"

echo "2. Testing Customer Floor Map Access (Public)..."
MAP_RES=$(curl -s -X GET "$BASE_URL/tables/branch/$BRANCH_ID/floormap")
if [[ $MAP_RES == *"occupied"* ]] || [[ $MAP_RES == *"available"* ]]; then
  echo "SUCCESS: Floor map accessible publicly."
else
  echo "FAILURE: Floor map not accessible or empty. Response: $MAP_RES"
fi

echo "3. Testing Table Details for QR Scan..."
# Get a table ID from the map
TABLE_ID=$(echo $MAP_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Table ID: $TABLE_ID"

TABLE_RES=$(curl -s -X GET "$BASE_URL/tables/$TABLE_ID")
if [[ $TABLE_RES == *"number"* ]]; then
  echo "SUCCESS: Table details fetched successfully."
else
  echo "FAILURE: Could not fetch table details. Response: $TABLE_RES"
fi

echo "Done."
