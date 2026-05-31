#!/bin/sh

set -e

echo "=========================================="
echo "Energy Platform Backend Starting..."
echo "=========================================="
echo ""

echo "=== Step 1: Checking build artifacts ==="
if [ ! -d "/app/dist" ] || [ ! -f "/app/dist/main.js" ]; then
    echo "dist directory not found or incomplete. Running build..."
    npm run build
    echo "Build completed!"
else
    echo "dist directory exists. Skipping build."
fi
echo ""

echo "=== Step 2: Waiting for PostgreSQL ==="
MAX_RETRIES=30
RETRY_COUNT=0

until PGPASSWORD=admin123 psql -h postgres -U admin -d energy_platform -c "SELECT 1" > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo "Failed to connect to PostgreSQL after $MAX_RETRIES attempts. Exiting."
        exit 1
    fi
    echo "PostgreSQL is unavailable - sleeping (attempt $RETRY_COUNT/$MAX_RETRIES)..."
    sleep 2
done

echo "PostgreSQL is ready!"
echo ""

echo "=== Step 3: Running Prisma Generate ==="
npx prisma generate
echo "Prisma generate completed!"
echo ""

echo "=== Step 4: Running Prisma Migrations ==="
npx prisma migrate deploy
echo "Migrations completed!"
echo ""

echo "=== Step 5: Checking and Running Seed ==="

# 检查数据库中是否已有数据（通过查询 users 表）
USER_COUNT=$(PGPASSWORD=admin123 psql -h postgres -U admin -d energy_platform -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' ' | tr -d '\n')

# 如果查询失败或用户数为 0，则执行 seed
if [ "$USER_COUNT" = "0" ] || [ -z "$USER_COUNT" ]; then
    echo "Database is empty. Running seed..."
    npx prisma db seed
    echo "Seed completed!"
else
    echo "Database already has $USER_COUNT users. Skipping seed."
fi

echo ""
echo "=========================================="
echo "All initialization completed!"
echo "Starting application..."
echo "=========================================="
echo ""

exec "$@"
