import { createClient } from "@libsql/client";

const client = createClient({
  url: "libsql://abandoncart-danial.aws-us-east-1.turso.io",
  authToken: "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjI2NTc5MDIsImlkIjoiNWFiNGQxOGUtMjYwZS00MzczLWEwYjUtOGUzZDkwNDk2ZDIzIiwicmlkIjoiZDljMDljNzEtYTQ3NC00NmRkLThmOWUtOTBhMjEwMzczOGM0In0.ME_HR2HnybuTSGUnq3v5z51emcfv5BswcScCK7Zyt-Yr7ubFBVNb2L8nooAvTNdwdiWoh1gYzCkE_wVui5aXDA",
});

async function testInsert() {
  console.log("🧪 Testing Turso database insert...\n");

  try {
    // Insert a test record
    const testPhone = `+92300${Math.floor(Math.random() * 10000000)}`;
    const testId = crypto.randomUUID();
    const timestamp = Date.now();

    console.log(`📝 Inserting test record:`);
    console.log(`   ID: ${testId}`);
    console.log(`   Phone: ${testPhone}`);
    console.log(`   Store: test-store`);
    console.log("");

    await client.execute({
      sql: "INSERT INTO CustomerContact (id, storeId, phoneNumber, createdAt) VALUES (?, ?, ?, ?)",
      args: [testId, "test-store", testPhone, timestamp],
    });

    console.log("✅ Insert successful!\n");

    // Query to verify
    const result = await client.execute("SELECT * FROM CustomerContact ORDER BY createdAt DESC LIMIT 5");
    
    console.log("📊 Latest records in Turso:");
    console.log("─".repeat(80));
    result.rows.forEach((row, i) => {
      console.log(`${i + 1}. Phone: ${row.phoneNumber}`);
      console.log(`   Store: ${row.storeId}`);
      console.log(`   Created: ${new Date(Number(row.createdAt)).toLocaleString()}`);
      console.log("");
    });

    console.log(`Total records: ${result.rows.length}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error(error);
  }

  process.exit(0);
}

testInsert();
