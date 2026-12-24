import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";

if (!existsSync(".env")) {
  copyFileSync(".env.example", ".env");
  console.log("Created .env");
}
for (const command of ["prisma generate", "prisma migrate deploy", "prisma db seed"]) {
  execSync(`npx ${command}`, { stdio: "inherit" });
}
console.log("\nReady. Run: npm run dev");
