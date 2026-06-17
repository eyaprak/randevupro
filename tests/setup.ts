import "dotenv/config";
import { afterAll, beforeAll } from "vitest";
import { BASE, cleanupTestData, prisma } from "./helpers";

beforeAll(async () => {
  try {
    await fetch(BASE);
  } catch {
    throw new Error(
      `Sunucuya ulasilamiyor: ${BASE} — once 'npm run dev' ile sunucuyu baslatin.`
    );
  }
  // Onceki yarim kalmis kosumlarin kalintilarini temizle
  await cleanupTestData();
});

afterAll(async () => {
  await cleanupTestData();
  await prisma.$disconnect();
});
