# 🌸 Everything by V — Digital Storefront

> **Elegance, Delivered.**
> A modern, mobile-first marketing and catalog website for *Everything by V* — a Kenyan micro-business selling women's dresses via WhatsApp and Instagram.

![Everything by V](assets/images/hero_dress.jpg)

---

## ✨ About the Brand

**Everything by V** is a women-led fashion boutique based in **Ruiru, Nairobi**, specializing in elegant, affordable dresses across five categories:

| Category | Style |
|----------|-------|
| 🌿 Casual | Floral wraps, everyday midi dresses |
| 💼 Official | Structured sheaths, tailored office wear |
| 🌙 Evening | Floor-length satin gowns, velvet midis |
| 🎨 Traditional | Ankara-inspired prints, wax cotton designs |
| 💎 Occasion | Wedding guest looks, lace & embroidery pieces |

The business operates exclusively through **WhatsApp Business** and **Instagram**, and this site acts as a beautiful digital storefront that drives visitors to inquire and order via WhatsApp.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Structure** | HTML5 (semantic) |
| **Styling** | Vanilla CSS3 (custom properties, grid, flexbox) |
| **Logic** | Vanilla JavaScript (ES6+) |
| **Fonts** | [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) + [Poppins](https://fonts.google.com/specimen/Poppins) via Google Fonts |
| **Icons** | [Font Awesome 6](https://fontawesome.com/) (CDN) |
| **Maps** | [Leaflet.js](https://leafletjs.com/) with CartoDB Positron tiles (loaded dynamically) |
| **Data** | Static JSON (`products.json`) |
| **Deployment** | Any static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages |

**No build step. No frameworks. No dependencies to install.** Just open `index.html` in a browser or deploy the folder as-is.

---

## 📁 Project Structure

```
yandahVee/
├── index.html              # Home page — hero, features, categories, arrivals, testimonials
├── shop.html               # Catalog page — filterable product grid
├── product.html            # Product detail template — dynamic via ?id= query param
├── about.html              # Brand story — owner bio, values, VIP signup
├── contact.html            # Contact — WhatsApp CTA, form, map, pickup info
│
├── style.css               # Complete design system (1,100+ lines)
├── script.js               # Site-wide logic (wishlist, filters, lightbox, map, toasts)
├── products.json           # Product catalog data (8 dresses, 5 categories)
│
├── assets/
│   └── images/
│       ├── hero_dress.png         # Hero section showcase image
│       ├── casual_dress.png       # Casual category image
│       ├── official_dress.png     # Official category image
│       ├── evening_dress.png      # Evening category image
│       ├── traditional_dress.png  # Traditional/Ankara category image
│       ├── occasion_dress.png     # Occasion wear category image
│       └── owner_styling.png      # Owner portrait for About page
│
└── README.md               # This file
```

---

## 🚀 Getting Started

### Local Development

No installation required. Serve the files with any static server:

```bash
# Python (built-in)
cd yandahVee
python -m http.server 8080

# Node.js (npx)
npx serve .

# VS Code
# Install "Live Server" extension → right-click index.html → "Open with Live Server"
```

Then open **http://localhost:8080** in your browser.

> ⚠️ Opening `index.html` directly via `file://` won't work because `products.json` is loaded with `fetch()`, which requires an HTTP server.

### Deployment

The site is fully static — deploy the entire folder to any static hosting provider:

**GitHub Pages:**
```bash
git init
git add .
git commit -m "Initial commit — Everything by V storefront"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/everything-by-v.git
git push -u origin main
# → Enable Pages in repo Settings → Source: main branch, root folder
```

**Netlify:**
- Drag and drop the `yandahVee` folder onto [app.netlify.com/drop](https://app.netlify.com/drop)
- Or connect the GitHub repository for continuous deployment

**Cloudflare Pages / Vercel:**
- Connect the repository — no build command needed, publish directory is `/`

---

## 🎯 Key Features

### 💬 WhatsApp-First Commerce
Every conversion point deep-links to `https://wa.me/254794675397` with a context-aware, pre-filled message:
- **Product cards** → `Hi V! 🌸 I'm interested in ordering the *Dahlia Ankara Dress* (KES 3,500)...`
- **Product detail** → includes the selected size
- **Wishlist export** → sends a numbered list of all saved dresses with prices
- **Contact form** → redirects the user's typed message to WhatsApp
- **Floating button** → visible on every page with a pulsing animation

### 💖 Browser Wishlist
- Tap the heart icon on any product card or detail page to save favorites
- Wishlist is stored in `localStorage` — persists across sessions, no login required
- Slide-out drawer shows all saved items with images, names, prices, and a running total
- "Order Wishlist on WhatsApp" button sends the full list as a single pre-filled message

### 🔍 Catalog Filters
- **Category** — Casual, Official, Evening, Traditional, Occasion
- **Availability** — In Stock / Made to Order
- **Price Range** — slider from KES 2,000 to KES 6,000
- **Sort** — Featured, Price (low/high), Newest
- URL parameter support — e.g. `shop.html?category=traditional` pre-selects the filter

### 📱 Mobile-First Responsive
- Designed for the primary audience: customers browsing on phones via WhatsApp-shared links
- Hamburger menu with slide-out navigation drawer
- Touch-friendly filter drawer on the catalog page
- Full-width product cards and optimized tap targets

### 🗺️ Interactive Map
- Leaflet.js map on the Contact page, centered on Ruiru, Nairobi
- CartoDB Positron tiles for a clean, elegant aesthetic matching the site design
- Custom brand-colored map pin

### 🔎 SEO & Local Business
- Unique `<title>` and `<meta description>` on every page
- Open Graph and Twitter Card meta tags
- Semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`)
- Consistent **NAP** (Name, Address, Phone) in every footer
- SVG inline favicon derived from the EV sunburst monogram

---

## 🎨 Brand Design System

### Color Palette

| Role | Color | Hex |
|------|-------|-----|
| Background | Soft Blush Pink | `#F9D9E7` |
| Primary Accent | Rose-Magenta | `#E0559E` |
| Body Text | Deep Charcoal Plum | `#2A1A22` |
| Gold Highlights | Metallic Gold | `#D4AF37` |
| Clean Surfaces | White | `#FFFFFF` |

### Typography

| Usage | Font | Weight |
|-------|------|--------|
| Headings, Logo, Quotes | Playfair Display (Italic) | 400–700 |
| Body Text, UI Elements | Poppins | 300–700 |

### Design Motifs
- **Sunburst line dividers** — echoing the EV monogram's radiating lines
- **Asymmetric rounded frames** — `border-radius: 120px 24px 120px 24px` for image containers
- **Floating badge** — animated "Handcrafted in Ruiru, Nairobi" callout on the hero image
- **Rotating dashed circle** — decorative element on the About page

---

## 📝 Replacing Placeholder Content

When the business owner provides real assets, replace the following:

### Product Photos
1. Replace images in `assets/images/` with real product photography
2. Update `products.json` with real dress names, prices, descriptions, and fabric details
3. Add multiple gallery images per product by populating the `gallery` array in each product object

### Owner Bio & Photos
- Replace `assets/images/owner_styling.jpg` with a real portrait
- Edit the story text in `about.html` (search for `Meet V —`)

### Logo
- Replace the inline SVG monogram in each HTML file's `<header>` and `<footer>` with a high-resolution version of the real logo
- Update the favicon `<link>` tag in each `<head>`

---

## 📌 Business Contact Details

| Field | Value |
|-------|-------|
| **WhatsApp** | [+254 794 675 397](https://wa.me/254794675397) |
| **Instagram** | [@everything_by_v](https://instagram.com/everything_by_v) |
| **Location** | Ruiru, Nairobi, Kenya |
| **Pickup Point** | [pickup_mtaani_cs](https://instagram.com/pickup_mtaani_cs) (Pickup Mtaani CS) |
| **Hours** | Monday – Friday, 24 Hours |

---

## 🔮 Future Enhancements (Planned)

These features are noted on the Contact page but not yet implemented:

- **M-Pesa Checkout** — Full e-commerce flow via Safaricom's Daraja API
- **Owner Dashboard** — Admin panel for uploading new dresses and managing orders
- **Customer Reviews** — Star ratings and testimonial submissions
- **Size Guide** — Measurement guide with visual diagrams

---

## 📄 License

This project was built for **Everything by V**. All product imagery is AI-generated placeholder content intended for replacement with real photography.

---

<p align="center">
  <em>Handcrafted with 💖 in Nairobi</em><br>
  <strong>Everything by V</strong> — Elegance, Delivered.
</p>
