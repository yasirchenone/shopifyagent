import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function checkData() {
  console.log("📊 Checking Turso Database Data\n");
  console.log("Database:", process.env.DATABASE_URL, "\n");

  try {
    // Check CustomerContact
    const contacts = await client.execute("SELECT * FROM CustomerContact ORDER BY createdAt DESC LIMIT 10");
    console.log("📞 CustomerContact Table:");
    console.log("─".repeat(80));
    if (contacts.rows.length === 0) {
      console.log("  (empty - no contacts yet)");
    } else {
      contacts.rows.forEach((row, i) => {
        console.log(`  ${i + 1}. Phone: ${row.phoneNumber}`);
        console.log(`     Store: ${row.storeId}`);
        console.log(`     Created: ${new Date(Number(row.createdAt)).toLocaleString()}`);
        console.log("");
      });
    }
    console.log(`  Total: ${contacts.rows.length} contacts\n`);

    // Check AbandonedCart
    const carts = await client.execute("SELECT * FROM AbandonedCart ORDER BY createdAt DESC LIMIT 5");
    console.log("🛒 AbandonedCart Table:");
    console.log("─".repeat(80));
    if (carts.rows.length === 0) {
      console.log("  (empty - no carts yet)");
    } else {
      carts.rows.forEach((row, i) => {
        console.log(`  ${i + 1}. Customer: ${row.customerName || "N/A"}`);
        console.log(`     Phone: ${row.customerPhone || "N/A"}`);
        console.log(`     Email: ${row.customerEmail || "N/A"}`);
        console.log(`     Total: ${row.totalPrice || "N/A"}`);
        console.log("");
      });
    }
    console.log(`  Total: ${carts.rows.length} carts\n`);

    // Check Merchant
    const merchants = await client.execute("SELECT * FROM Merchant");
    console.log("🏪 Merchant Table:");
    console.log("─".repeat(80));
    if (merchants.rows.length === 0) {
      console.log("  (empty - no merchants yet)");
    } else {
      merchants.rows.forEach((row, i) => {
        console.log(`  ${i + 1}. Shop: ${row.shopDomain}`);
        console.log("");
      });
    }
    console.log(`  Total: ${merchants.rows.length} merchants\n`);

  } catch (error) {
    console.error("❌ Error:", error.message);
  }

  process.exit(0);
}

checkData();
