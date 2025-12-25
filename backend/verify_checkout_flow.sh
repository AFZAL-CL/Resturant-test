#!/bin/bash

BASE_URL="http://localhost:5000/api"

echo "1. Getting Branch..."
BRANCH_RES=$(curl -s -X GET "$BASE_URL/branches")
BRANCH_ID=$(echo $BRANCH_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Branch ID: $BRANCH_ID"

echo "2. Getting Menu Item..."
MENU_RES=$(curl -s -X GET "$BASE_URL/menu/branch/$BRANCH_ID")
ITEM_ID=$(echo $MENU_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Item ID: $ITEM_ID"

echo "3. Getting Available Table..."
MAP_RES=$(curl -s -X GET "$BASE_URL/tables/branch/$BRANCH_ID/floormap")
TABLE_ID=$(echo $MAP_RES | grep -o '"_id":"[^"]*' | head -1 | cut -d'"' -f4)
echo "Table ID: $TABLE_ID"

echo "4. Placing Dine-In Order..."
ORDER_DATA="{\"branchId\":\"$BRANCH_ID\",\"items\":[{\"menuItemId\":\"$ITEM_ID\",\"name\":\"Test Item\",\"quantity\":1,\"price\":100,\"totalPrice\":100}],\"type\":\"dine-in\",\"subtotal\":100,\"tax\":5,\"deliveryFee\":0,\"total\":105,\"paymentMethod\":\"cash\",\"tableId\":\"$TABLE_ID\",\"status\":\"pending\",\"paymentStatus\":\"pending\",\"guestInfo\":{\"name\":\"Test Guest\",\"phone\":\"1234567890\"}}"

ORDER_RES=$(curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -d "$ORDER_DATA")

if [[ $ORDER_RES == *"_id"* ]]; then
  echo "SUCCESS: Dine-In Order placed successfully."
  echo "Response: $ORDER_RES"
else
  echo "FAILURE: Failed to place order. Response: $ORDER_RES"
fi

echo "Done."
