import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let lastCount = 0;

async function checkNewRecords() {
  try {
    const result = await client.execute(
      "SELECT COUNT(*) as count FROM CustomerContact"
    );
    const currentCount = Number(result.rows[0].count);

    if (currentCount > lastCount) {
      console.log(`\n🆕 New contact(s) detected! Total: ${currentCount}`);
      
      // Get the latest records
      const latest = await client.execute(
        "SELECT * FROM CustomerContact ORDER BY createdAt DESC LIMIT 5"
      );
      
      console.log("\n📞 Latest Contacts:");
      console.log("─".repeat(80));
      latest.rows.forEach((row, i) => {
        console.log(`${i + 1}. Phone: ${row.phoneNumber}`);
        console.log(`   Store: ${row.storeId}`);
        console.log(`   Created: ${new Date(Number(row.createdAt)).toLocaleString()}`);
        console.log("");
      });
      
      lastCount = currentCount;
    } else if (lastCount === 0 && currentCount === 0) {
      console.log(`[${new Date().toLocaleTimeString()}] Waiting for submissions... (0 records)`);
      lastCount = 0;
    } else {
      console.log(`[${new Date().toLocaleTimeString()}] No new records. Total: ${currentCount}`);
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

console.log("👀 Watching Turso database for new form submissions...");
console.log("Database:", process.env.DATABASE_URL);
console.log("Press Ctrl+C to stop\n");

// Check immediately
checkNewRecords();

// Then check every 5 seconds
setInterval(checkNewRecords, 5000);
