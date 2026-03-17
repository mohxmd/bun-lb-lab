#!/bin/bash

# Default values
URL="http://localhost:8080"
REQUESTS=10

if [ -n "$1" ]; then
    REQUESTS=$1
fi

if [ -n "$2" ]; then
    URL=$2
fi

echo "Sending $REQUESTS requests to $URL..."
echo "----------------------------------------"

for ((i=1; i<=REQUESTS; i++))
do
   # Send request and run in background so they are concurrent
   curl -s $URL &
done

# Wait for all background requests to finish
wait

echo ""
echo "----------------------------------------"
echo "Done."
