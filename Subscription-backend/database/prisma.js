import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { DATABASE_URL } from "../config/env.js";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: DATABASE_URL,
    },
  },
  log: ["error", "warn"],
});

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("✅ Connected to MySQL via Prisma");
  } catch (error) {
    console.error("❌ Error connecting to MySQL:", error);
    process.exit(1);
  }
};

export { prisma };
export default connectDB;
