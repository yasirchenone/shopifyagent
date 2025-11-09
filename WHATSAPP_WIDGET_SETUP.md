# WhatsApp Widget Setup Guide

Your WhatsApp opt-in widget has been deployed! Here's how to add it to your storefront in multiple places.

## 🎨 Theme App Extension Blocks (Recommended)

The extension provides 3 customizable blocks that can be added via the theme editor:

### 1. **WhatsApp Banner**
A prominent banner with customizable colors and text.

**How to add:**
1. Go to **Shopify Admin** → **Online Store** → **Themes** → **Customize**
2. Navigate to the page where you want the banner (Cart, Product, Homepage, etc.)
3. Click **Add block** or **Add section**
4. Under **Apps**, select **WhatsApp Banner**
5. Customize the text, colors, and styling in the settings panel
6. Click **Save**

**Best for:** Cart page, Product pages, Homepage

---

### 2. **WhatsApp Popup**
A popup that appears after a delay or on exit intent.

**How to add:**
1. Go to **Theme Customizer**
2. Click **App embeds** (usually in the left sidebar or at the bottom)
3. Find **WhatsApp Popup** and toggle it ON
4. Configure:
   - **Trigger Type**: "After Delay" or "Exit Intent"
   - **Delay**: How many seconds before showing (default: 5s)
   - Customize heading and description
5. Click **Save**

**Best for:** Homepage, Collection pages (captures abandoning visitors)

---

### 3. **WhatsApp Floating Button**
A sticky button that follows users as they scroll.

**How to add:**
1. Go to **Theme Customizer**
2. Click **App embeds**
3. Find **WhatsApp Floating Button** and toggle it ON
4. Configure:
   - **Position**: Left or Right
   - **Distance from bottom**: Adjust spacing
   - **Button text**: Customize label
   - **Hide text on mobile**: Show icon only on small screens
5. Click **Save**

**Best for:** All pages (persistent call-to-action)

---

## 📝 Manual Liquid Code (Alternative)

If you prefer to manually edit your theme files, use these snippets:

### Option A: Cart Page Banner

1. Go to **Online Store** → **Themes** → **Actions** → **Edit code**
2. Find `sections/main-cart-items.liquid` or `templates/cart.liquid`
3. Add this code where you want the banner to appear:

```liquid
<div style="padding: 16px; background: #f0f8f5; border: 2px solid #25D366; border-radius: 8px; margin: 16px 0; text-align: center;">
  <p style="margin: 0 0 8px; font-weight: 600; font-size: 18px;">📱 Get WhatsApp Order Updates</p>
  <p style="margin: 0 0 12px; font-size: 14px; color: #4a4a4a;">Never miss order updates. Get notifications on WhatsApp.</p>
  <a href="/apps/contact" style="display: inline-block; padding: 12px 24px; background: #25D366; color: white; text-decoration: none; border-radius: 6px; font-weight: 600;">
    Enable WhatsApp Updates
  </a>
</div>
```

---

### Option B: Product Page Notice

1. Edit `sections/main-product.liquid` or `templates/product.liquid`
2. Add below the "Add to Cart" button:

```liquid
<div style="margin-top: 16px; padding: 12px; background: #fff3cd; border-left: 4px solid #25D366; border-radius: 4px;">
  <p style="margin: 0; font-size: 14px;">
    📱 <strong>Get order updates on WhatsApp</strong> — 
    <a href="/apps/contact" style="color: #25D366; text-decoration: underline;">Enable now</a>
  </p>
</div>
```

---

### Option C: Homepage Banner

1. In Theme Customizer, add a **Custom Liquid** section to your homepage
2. Paste this code:

```liquid
<div style="padding: 32px 20px; background: linear-gradient(135deg, #25D366 0%, #128C7E 100%); color: white; text-align: center; margin: 20px 0;">
  <h2 style="margin: 0 0 12px; font-size: 28px;">📱 Stay Updated with WhatsApp</h2>
  <p style="margin: 0 0 20px; font-size: 16px; opacity: 0.95;">Get instant order notifications directly on WhatsApp</p>
  <a href="/apps/contact" style="display: inline-block; padding: 14px 32px; background: white; color: #25D366; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 16px;">
    Enable WhatsApp Updates →
  </a>
</div>
```

---

### Option D: Navigation Menu Link

1. Go to **Online Store** → **Navigation**
2. Select your main menu (e.g., "Main menu")
3. Click **Add menu item**
4. Name: "WhatsApp Updates" or "📱 Order Updates"
5. Link: `/apps/contact`
6. Click **Save**

---

## 🧪 Testing

1. Visit your storefront: `https://nutralist.myshopify.com`
2. Navigate to pages where you added the widget
3. Click the WhatsApp CTA
4. Submit a test phone number (e.g., `+923112223344`)
5. Verify in admin: Run `sqlite3 prisma/dev.sqlite 'SELECT * FROM CustomerContact;'`

---

## 🎯 Recommended Setup

For maximum opt-ins, use this combination:

✅ **Floating Button** (all pages) - Persistent, non-intrusive  
✅ **Cart Page Banner** - High-intent users  
✅ **Exit Intent Popup** (homepage) - Capture abandoning visitors  
✅ **Product Page Notice** - Inform during browsing  

---

## 📊 Next Steps

1. ✅ Widget is live at `/apps/contact`
2. ⏭️ Export abandoned checkouts CSV from Shopify Admin
3. ⏭️ Import via `/app/cart-import` in your app
4. ⏭️ Send WhatsApp messages from `/app/cart-recovery`

---

## 🔧 Customization

All theme extension blocks are fully customizable via the theme editor:
- Colors
- Text
- Spacing
- Button styles
- Trigger timing (for popup)
- Position (for floating button)

No code changes needed!
