import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const zipFile = path.join(rootDir, "bullsheet-deploy.zip");

console.log("--- BUILDING & PACKAGING BULL SHEET SOCIETY ---");

execSync("npm run build", { cwd: rootDir, stdio: "inherit" });

if (!fs.existsSync(distDir) || !fs.existsSync(path.join(distDir, "index.html"))) {
  console.error("Build failed: dist/index.html missing.");
  process.exit(1);
}

if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

execSync(`tar -a -cf "${zipFile}" index.html logo-black.jpg og-logo.jpg assets .htaccess`, {
  cwd: distDir,
  stdio: "inherit",
});

if (fs.existsSync(zipFile)) {
  const stat = fs.statSync(zipFile);
  console.log(`\nREADY FOR HOSTINGER: bullsheet-deploy.zip (${(stat.size / 1024).toFixed(1)} KB)`);
  const list = execSync(`tar -tf "${zipFile}"`, { encoding: "utf8" });
  console.log("\nContents:\n" + list.trim());
} else {
  console.error("Failed to create bullsheet-deploy.zip");
  process.exit(1);
}
