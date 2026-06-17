#!/bin/sh
set -e
export PATH="/app/node_modules/.bin:$PATH"   # tsx/prisma/next bulunabilsin

echo "[entrypoint] migrate deploy..."
prisma migrate deploy

SERVICE_COUNT=$(node -e 'const{PrismaClient}=require("@prisma/client");const p=new PrismaClient();p.service.count().then(n=>{console.log(n);return p.$disconnect()}).catch(()=>{console.log(0)})' 2>/dev/null || echo 0)
if [ "$SERVICE_COUNT" = "0" ]; then
  echo "[entrypoint] DB bos -> seed calistiriliyor..."
  tsx prisma/seed.ts || echo "[entrypoint] UYARI: seed basarisiz, app yine de basliyor."
else
  echo "[entrypoint] DB dolu -> seed atlandi."
fi

echo "[entrypoint] uygulama basliyor..."
exec npm run start
