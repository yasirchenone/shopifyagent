# Production Database Setup Complete! ✅

Your Turso database is configured and migrations are applied.

## ✅ What's Done:
- Turso database created: `abandoncart-danial`
- All migrations applied successfully
- Prisma client configured with libSQL adapter
- App deployed (version 21)

## ⚠️ IMPORTANT: Add Environment Variables to Production

Your production app needs these environment variables. Add them to your hosting platform:

```bash
DATABASE_URL="libsql://abandoncart-danial.aws-us-east-1.turso.io"
TURSO_AUTH_TOKEN="eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjI2NTc5MDIsImlkIjoiNWFiNGQxOGUtMjYwZS00MzczLWEwYjUtOGUzZDkwNDk2ZDIzIiwicmlkIjoiZDljMDljNzEtYTQ3NC00NmRkLThmOWUtOTBhMjEwMzczOGM0In0.ME_HR2HnybuTSGUnq3v5z51emcfv5BswcScCK7Zyt-Yr7ubFBVNb2L8nooAvTNdwdiWoh1gYzCkE_wVui5aXDA"
```

### If deploying to Shopify (Oxygen):
Shopify apps deployed via `shopify app deploy` run on Shopify's infrastructure. You need to set environment variables in your `shopify.app.toml` or via Shopify Partners dashboard.

**Option 1: Via shopify.app.toml (NOT RECOMMENDED for secrets)**
Add to `shopify.app.toml`:
```toml
[env]
DATABASE_URL = "libsql://abandoncart-danial.aws-us-east-1.turso.io"
TURSO_AUTH_TOKEN = "your-token-here"
```

**Option 2: Via Shopify Partners Dashboard (RECOMMENDED)**
1. Go to https://partners.shopify.com/
2. Select your app: **whatsapprecovercart**
3. Go to **Configuration** → **Environment variables**
4. Add:
   - `DATABASE_URL` = `libsql://abandoncart-danial.aws-us-east-1.turso.io`
   - `TURSO_AUTH_TOKEN` = `[your token]`

### If deploying to other platforms:

**Vercel:**
```bash
vercel env add DATABASE_URL
vercel env add TURSO_AUTH_TOKEN
```

**Netlify:**
Site settings → Environment variables → Add variables

**Railway/Render/Fly.io:**
Dashboard → Environment variables → Add variables

---

## 🧪 Test the Production Widget

Once environment variables are set:

1. Visit: `https://nutralist.myshopify.com/apps/contact`
2. Enter a phone number
3. Submit the form
4. Check Turso database:
   ```bash
   ~/.turso/turso db shell abandoncart-danial "SELECT * FROM CustomerContact;"
   ```

---

## 📊 View Your Data

**Via Turso CLI:**
```bash
~/.turso/turso db shell abandoncart-danial
```

Then run SQL:
```sql
SELECT * FROM CustomerContact;
SELECT * FROM AbandonedCart;
SELECT * FROM Merchant;
```

**Via Turso Dashboard:**
https://turso.tech/app

---

## 🔄 Future Migrations

When you add new models or fields:

1. Create migration:
   ```bash
   npx prisma migrate dev --name your_migration_name
   ```

2. Apply to Turso:
   ```bash
   node --env-file=.env scripts/setup-turso.js
   ```

3. Deploy:
   ```bash
   shopify app deploy
   ```

---

## ✅ Summary

Your WhatsApp cart recovery app now has:
- ✅ Production database (Turso)
- ✅ Persistent storage (survives deployments)
- ✅ WhatsApp opt-in widget deployed
- ✅ Floating button on storefront
- ⏭️ **Next**: Add environment variables to production
- ⏭️ **Next**: Test form submission on live store
- ⏭️ **Next**: Import abandoned carts CSV
- ⏭️ **Next**: Send WhatsApp messages

🎉 You're almost there!
