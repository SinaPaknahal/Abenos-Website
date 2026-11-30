// Prints the addresses a phone on the same Wi-Fi can open while `npm run dev` is running.
// Reads the IP at start-up, so nothing machine-specific is stored in the project.
import { networkInterfaces } from "node:os";

const port = process.env.PORT || 3000;
const ips = Object.values(networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i.address);

console.log("\n  Abnoos dev server");
console.log(`  This computer:  http://localhost:${port}`);
for (const ip of ips) console.log(`  Phone (Wi-Fi):  http://${ip}:${port}`);
if (!ips.length) console.log("  No network address found: connect this computer to Wi-Fi or Ethernet.");
console.log("");
