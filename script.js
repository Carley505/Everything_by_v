/**
 * Everything by V - Storefront Logic
 * Vanilla JavaScript implementation for dynamic routing, wishlist, filters, and lightbox.
 */

// Global Variables
let allProducts = [];
let wishlist = JSON.parse(localStorage.getItem('ev_wishlist')) || [];
const whatsappNumber = "254794675397";

document.addEventListener('DOMContentLoaded', () => {
  initGlobalUI();
  initWishlist();
  
  // Detect current page
  const pagePath = window.location.pathname;
  const isHome = pagePath.endsWith('index.html') || pagePath === '/' || pagePath.endsWith('/');
  const isShop = pagePath.includes('shop.html');
  const isProduct = pagePath.includes('product.html');
  const isContact = pagePath.includes('contact.html');
  const isAbout = pagePath.includes('about.html');

  // Load product data globally for all pages to support the wishlist drawer items
  fetchProducts().then(data => {
    allProducts = data;
    if (isHome) initHomePage();
    if (isShop) initShopPage();
    if (isProduct) initProductDetailPage();
    
    // Force render wishlist items once data is loaded (this enables it on About/Contact too)
    renderWishlistItems();
  }).catch(err => {
    console.error("Error loading products:", err);
    showToast("Could not load products. Please check connection.");
    if (isHome) renderFetchError('featuredProductsGrid');
    if (isShop) renderFetchError('shopProductsGrid');
    if (isProduct) renderProductFetchError();
  });

  if (isContact) {
    initContactPage();
  }

  // Set active nav link
  setupActiveNavLink();
});

/* ==========================================================================
   Global UI Components (Nav, Footer, Mob Drawer, Drawer Overlay)
   ========================================================================== */

function initGlobalUI() {
  const header = document.querySelector('header');
  const menuToggleBtn = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerCloseBtn = document.querySelector('.drawer-close');
  const drawerOverlay = document.getElementById('drawerOverlay');

  // Sticky Header on Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile Drawer Toggle
  if (menuToggleBtn && mobileDrawer) {
    menuToggleBtn.addEventListener('click', () => {
      mobileDrawer.classList.add('open');
      drawerOverlay.style.display = 'block';
    });
  }

  if (drawerCloseBtn && mobileDrawer) {
    drawerCloseBtn.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      drawerOverlay.style.display = 'none';
    });
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', () => {
      if (mobileDrawer) mobileDrawer.classList.remove('open');
      const wishlistDrawer = document.getElementById('wishlistDrawer');
      if (wishlistDrawer) wishlistDrawer.classList.remove('open');
      drawerOverlay.style.display = 'none';
    });
  }

  // Newsletter Signups
  const broadcastForm = document.getElementById('broadcastForm');
  if (broadcastForm) {
    broadcastForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phoneInput = broadcastForm.querySelector('.broadcast-input');
      const phoneNumber = phoneInput.value.trim();
      if (phoneNumber) {
        localStorage.setItem('ev_subscribed_broadcast', phoneNumber);
        showToast("🌸 Welcome! You've been added to our WhatsApp VIP updates.");
        phoneInput.value = '';
      }
    });
  }

  // Contact Form Submission (WhatsApp Redirect)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const phoneEl = document.getElementById('contactPhone');
      const phone = phoneEl ? phoneEl.value.trim() : '';
      const message = document.getElementById('contactMessage').value.trim();
      if (name && message) {
        showToast(`Thank you, ${name}! Redirecting you to WhatsApp...`);
        setTimeout(() => {
          let msg = `Hi V, my name is ${name}.`;
          if (phone) msg += ` (Phone: ${phone})`;
          msg += ` I visited your website and wanted to say: ${message}`;
          const encodedText = encodeURIComponent(msg);
          window.open(`https://wa.me/${whatsappNumber}?text=${encodedText}`, '_blank');
        }, 1500);
        contactForm.reset();
      }
    });
  }

  // Handle Escape key to close drawers & lightbox
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const mobileDrawer = document.getElementById('mobileDrawer');
      const wishlistDrawer = document.getElementById('wishlistDrawer');
      const filterSidebar = document.getElementById('filterSidebar');
      const lightboxModal = document.getElementById('lightboxModal');
      const drawerOverlay = document.getElementById('drawerOverlay');

      let closedAny = false;

      if (mobileDrawer && mobileDrawer.classList.contains('open')) {
        mobileDrawer.classList.remove('open');
        closedAny = true;
      }
      if (wishlistDrawer && wishlistDrawer.classList.contains('open')) {
        wishlistDrawer.classList.remove('open');
        closedAny = true;
      }
      if (filterSidebar && filterSidebar.classList.contains('open')) {
        filterSidebar.classList.remove('open');
        closedAny = true;
      }
      if (lightboxModal && lightboxModal.style.display === 'flex') {
        closeLightbox();
        closedAny = true;
      }

      if (closedAny && drawerOverlay) {
        drawerOverlay.style.display = 'none';
      }
    }
  });
}

// Fetch products from JSON
async function fetchProducts() {
  const response = await fetch('products.json');
  if (!response.ok) {
    throw new Error('Failed to fetch products.json');
  }
  return await response.json();
}

function setupActiveNavLink() {
  const path = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link, .drawer-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    
    // Normalize matching
    if ((path.endsWith('index.html') || path.endsWith('/')) && (href === 'index.html' || href === './')) {
      link.classList.add('active');
    } else if (path.includes(href) && href !== 'index.html' && href !== './') {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ==========================================================================
   Wishlist System
   ========================================================================== */

function initWishlist() {
  const wishlistBtn = document.getElementById('wishlistBtn');
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  const wishlistClose = document.querySelector('.wishlist-close');
  const drawerOverlay = document.getElementById('drawerOverlay');

  if (wishlistBtn && wishlistDrawer) {
    wishlistBtn.addEventListener('click', () => {
      wishlistDrawer.classList.add('open');
      drawerOverlay.style.display = 'block';
      renderWishlistItems();
    });
  }

  if (wishlistClose && wishlistDrawer) {
    wishlistClose.addEventListener('click', () => {
      wishlistDrawer.classList.remove('open');
      drawerOverlay.style.display = 'none';
    });
  }

  updateWishlistCount();
}

function updateWishlistCount() {
  const countBadges = document.querySelectorAll('.action-badge');
  countBadges.forEach(badge => {
    badge.textContent = wishlist.length;
    badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  });
}

function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  const isAdded = index === -1;

  if (isAdded) {
    wishlist.push(productId);
    showToast("💖 Dress added to your Wishlist!");
  } else {
    wishlist.splice(index, 1);
    showToast("💔 Removed from Wishlist");
  }

  localStorage.setItem('ev_wishlist', JSON.stringify(wishlist));
  updateWishlistCount();
  updateWishlistButtons(productId, isAdded);
  renderWishlistItems();
}

function updateWishlistButtons(productId, isActive) {
  const buttons = document.querySelectorAll(`.product-wishlist-btn[data-id="${productId}"], .product-detail-wishlist[data-id="${productId}"]`);
  buttons.forEach(btn => {
    if (isActive) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function renderWishlistItems() {
  const itemsContainer = document.getElementById('wishlistItems');
  const totalPriceEl = document.getElementById('wishlistTotalPrice');
  const wishlistFooter = document.querySelector('.wishlist-footer');
  
  if (!itemsContainer) return;
  
  if (wishlist.length === 0) {
    itemsContainer.innerHTML = `
      <div class="wishlist-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <p>Your wishlist is empty.<br>Explore our dresses and save your favorites!</p>
        <a href="shop.html" class="btn btn-primary btn-sm" style="font-size:0.85rem; padding:10px 20px;">Browse Catalog</a>
      </div>
    `;
    if (totalPriceEl) totalPriceEl.textContent = "KES 0";
    if (wishlistFooter) wishlistFooter.style.display = 'none';
    return;
  }

  if (wishlistFooter) wishlistFooter.style.display = 'flex';
  itemsContainer.innerHTML = '';
  
  let total = 0;
  
  // Find products matching wishlist IDs
  wishlist.forEach(id => {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;
    
    total += product.price;
    
    // Safely escape product names and parameters to prevent XSS
    const escapedId = escapeHtml(product.id);
    const escapedName = escapeHtml(product.name);
    const escapedImage = escapeHtml(product.image);
    
    const itemHtml = `
      <div class="wishlist-item" data-id="${escapedId}">
        <img src="${escapedImage}" alt="${escapedName}" class="wishlist-item-img">
        <div class="wishlist-item-details">
          <a href="product.html?id=${escapedId}" class="wishlist-item-name">${escapedName}</a>
          <span class="wishlist-item-price">KES ${product.price.toLocaleString()}</span>
        </div>
        <button class="wishlist-item-remove" onclick="toggleWishlist('${escapedId}')" title="Remove Item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;
    itemsContainer.insertAdjacentHTML('beforeend', itemHtml);
  });
  
  if (totalPriceEl) totalPriceEl.textContent = `KES ${total.toLocaleString()}`;
}

// Inquire details about wishlist via WhatsApp
function inquireWishlistWhatsApp() {
  if (wishlist.length === 0) return;
  
  let message = "Hi V! 🌸 I'm interested in ordering these items from my website wishlist:\n\n";
  let total = 0;
  
  wishlist.forEach((id, index) => {
    const product = allProducts.find(p => p.id === id);
    if (product) {
      message += `${index + 1}. *${product.name}* - KES ${product.price.toLocaleString()} (${product.availability})\n`;
      total += product.price;
    }
  });
  
  message += `\n*Total Wishlist Price:* KES ${total.toLocaleString()}\n`;
  message += `Please advise on available fabrics and size options. Thanks!`;
  
  const encodedText = encodeURIComponent(message);
  window.open(`https://wa.me/${whatsappNumber}?text=${encodedText}`, '_blank');
}

/* ==========================================================================
   Home Page Logic
   ========================================================================== */

function initHomePage() {
  const featuredGrid = document.getElementById('featuredProductsGrid');
  if (!featuredGrid) return;
  
  // Show first 4 items as New Arrivals
  const featured = allProducts.slice(0, 4);
  featuredGrid.innerHTML = '';
  
  featured.forEach(product => {
    const cardHtml = createProductCardHtml(product);
    featuredGrid.insertAdjacentHTML('beforeend', cardHtml);
  });
  
  // Bind category cards to click-through filters
  const categoryCards = document.querySelectorAll('.category-card');
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.getAttribute('data-category');
      window.location.href = `shop.html?category=${cat}`;
    });
  });
}

/* ==========================================================================
   Catalog Page Logic
   ========================================================================== */

let currentFilters = {
  categories: [],
  availabilities: [],
  priceMax: 6000,
  sortBy: 'featured'
};

function initShopPage() {
  const productGrid = document.getElementById('shopProductsGrid');
  if (!productGrid) return;

  // Initialize Price range selector
  const priceSlider = document.getElementById('priceSlider');
  const priceMaxVal = document.getElementById('priceMaxVal');
  if (priceSlider && priceMaxVal) {
    priceSlider.addEventListener('input', (e) => {
      currentFilters.priceMax = parseInt(e.target.value);
      priceMaxVal.textContent = `KES ${currentFilters.priceMax.toLocaleString()}`;
      filterAndRenderProducts();
    });
  }

  // Checkboxes
  const checkboxes = document.querySelectorAll('.filter-checkbox');
  checkboxes.forEach(box => {
    box.addEventListener('change', () => {
      const type = box.getAttribute('name');
      const val = box.getAttribute('value');
      
      if (type === 'category') {
        if (box.checked) {
          currentFilters.categories.push(val);
        } else {
          currentFilters.categories = currentFilters.categories.filter(c => c !== val);
        }
      } else if (type === 'availability') {
        if (box.checked) {
          currentFilters.availabilities.push(val);
        } else {
          currentFilters.availabilities = currentFilters.availabilities.filter(a => a !== val);
        }
      }
      filterAndRenderProducts();
    });
  });

  // Sorting
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentFilters.sortBy = e.target.value;
      filterAndRenderProducts();
    });
  }

  // Mobile Filters Panel
  const mobileFilterOpenBtn = document.getElementById('mobileFilterOpenBtn');
  const filterSidebar = document.getElementById('filterSidebar');
  const drawerOverlay = document.getElementById('drawerOverlay');

  if (mobileFilterOpenBtn && filterSidebar) {
    mobileFilterOpenBtn.addEventListener('click', () => {
      filterSidebar.classList.add('open');
      drawerOverlay.style.display = 'block';
    });
  }

  // Parse URL queries (e.g. ?category=traditional)
  const urlParams = new URLSearchParams(window.location.search);
  const urlCategory = urlParams.get('category');
  if (urlCategory) {
    const matchingCheckbox = document.querySelector(`.filter-checkbox[name="category"][value="${urlCategory}"]`);
    if (matchingCheckbox) {
      matchingCheckbox.checked = true;
      currentFilters.categories.push(urlCategory);
    }
  }

  filterAndRenderProducts();
}

function filterAndRenderProducts() {
  const productGrid = document.getElementById('shopProductsGrid');
  const resultsCount = document.getElementById('resultsCount');
  
  if (!productGrid) return;

  let filtered = [...allProducts];

  // Category Filter
  if (currentFilters.categories.length > 0) {
    filtered = filtered.filter(p => currentFilters.categories.includes(p.category));
  }

  // Availability Filter
  if (currentFilters.availabilities.length > 0) {
    filtered = filtered.filter(p => currentFilters.availabilities.includes(p.availability));
  }

  // Price Max Filter
  filtered = filtered.filter(p => p.price <= currentFilters.priceMax);

  // Sorting logic
  if (currentFilters.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentFilters.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentFilters.sortBy === 'newest') {
    // Stable sort: sort by descending index in allProducts
    filtered.sort((a, b) => {
      const indexA = allProducts.findIndex(p => p.id === a.id);
      const indexB = allProducts.findIndex(p => p.id === b.id);
      return indexB - indexA;
    });
  }

  // Render Grid
  productGrid.innerHTML = '';
  
  if (filtered.length === 0) {
    productGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--color-text-muted);">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:15px; color:var(--color-primary-light);">
          <path d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <p style="font-weight:600; font-size:1.1rem; color:var(--color-text); margin-bottom:5px;">No Dresses Found</p>
        <p>Try clearing some filters to expand your search options.</p>
      </div>
    `;
    if (resultsCount) resultsCount.textContent = "Showing 0 products";
    return;
  }

  filtered.forEach(product => {
    const cardHtml = createProductCardHtml(product);
    productGrid.insertAdjacentHTML('beforeend', cardHtml);
  });

  if (resultsCount) {
    resultsCount.textContent = `Showing ${filtered.length} product${filtered.length > 1 ? 's' : ''}`;
  }
}

// Global Helper to Render a Product Card
function createProductCardHtml(product) {
  const isWishlisted = wishlist.includes(product.id) ? 'active' : '';
  const wishlistIconFill = wishlist.includes(product.id) ? 'var(--color-primary)' : 'none';
  
  const badgeClass = product.availability === 'In Stock' ? 'product-badge-in-stock' : 'product-badge-made-to-order';
  const priceDisplay = `KES ${product.price.toLocaleString()}`;

  const messageText = `Hi V! 🌸 I'm interested in ordering the *${product.name}* (KES ${product.price.toLocaleString()}). Please let me know how to proceed.`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageText)}`;

  return `
    <article class="product-card" data-id="${product.id}">
      <div class="product-badge-container">
        <span class="product-badge ${badgeClass}">${product.availability}</span>
      </div>
      
      <button class="product-wishlist-btn ${isWishlisted}" data-id="${product.id}" onclick="toggleWishlist('${product.id}')" aria-label="Add to Wishlist">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="${wishlistIconFill}" stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
      </button>

      <div class="product-image-container">
        <a href="product.html?id=${product.id}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <a href="product.html?id=${product.id}" class="product-quick-view">Quick View</a>
      </div>

      <div class="product-details">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">
          <a href="product.html?id=${product.id}">${product.name}</a>
        </h3>
        <div class="product-meta">
          <span class="product-price">${priceDisplay}</span>
          <a href="${whatsappUrl}" target="_blank" class="product-btn-order" aria-label="Order on WhatsApp">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.504-5.714-1.466L0 24zm6.59-4.846c1.6.95 3.197 1.451 4.793 1.453 5.421 0 9.83-4.407 9.834-9.828.002-2.626-1.02-5.094-2.883-6.959C16.48 1.956 14.015.932 11.393.931c-5.424 0-9.835 4.41-9.839 9.83-.001 1.77.472 3.493 1.368 5.05L1.87 20.3l4.777-1.146z"/>
            </svg>
            <span>Order</span>
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Product Detail Page Template Loader
   ========================================================================== */

let selectedSize = '';

function initProductDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    window.location.href = 'shop.html';
    return;
  }

  const product = allProducts.find(p => p.id === productId);
  if (!product) {
    renderProductNotFoundError();
    return;
  }

  // Set page titles and meta values dynamically
  document.title = `${product.name} | Everything by V`;
  
  // Set values on HTML elements
  document.getElementById('pdName').textContent = product.name;
  document.getElementById('pdPrice').textContent = `KES ${product.price.toLocaleString()}`;
  document.getElementById('pdDesc').textContent = product.description;
  document.getElementById('pdCategory').textContent = product.category;
  
  const mainImage = document.getElementById('pdMainImage');
  mainImage.setAttribute('src', product.image);
  mainImage.setAttribute('alt', product.name);

  // Setup Gallery Lightbox Trigger
  const galleryMain = document.getElementById('pdGalleryMain');
  if (galleryMain) {
    galleryMain.addEventListener('click', () => {
      openLightbox(product.image, product.name);
    });
  }

  // Thumbnails
  const thumbsContainer = document.getElementById('pdThumbs');
  if (thumbsContainer) {
    thumbsContainer.innerHTML = '';
    
    // Always include main image as first thumbnail
    const allGalleryImages = [product.image, ...(product.gallery || [])];
    const uniqueImages = [...new Set(allGalleryImages)]; // remove duplicates
    
    uniqueImages.forEach((imgSrc, idx) => {
      const thumbHtml = `
        <div class="product-gallery-thumb ${idx === 0 ? 'active' : ''}" data-src="${imgSrc}">
          <img src="${imgSrc}" alt="${product.name} view ${idx + 1}" loading="lazy">
        </div>
      `;
      thumbsContainer.insertAdjacentHTML('beforeend', thumbHtml);
    });

    // Thumb click handler
    const thumbs = document.querySelectorAll('.product-gallery-thumb');
    thumbs.forEach(t => {
      t.addEventListener('click', () => {
        thumbs.forEach(other => other.classList.remove('active'));
        t.classList.add('active');
        const newSrc = t.getAttribute('data-src');
        mainImage.setAttribute('src', newSrc);
      });
    });
  }

  // Badges
  const badgeContainer = document.getElementById('pdBadges');
  if (badgeContainer) {
    const badgeClass = product.availability === 'In Stock' ? 'product-badge-in-stock' : 'product-badge-made-to-order';
    badgeContainer.innerHTML = `<span class="product-badge ${badgeClass}">${product.availability}</span>`;
  }

  // Wishlist Heart Button Linkage
  const wishlistBtn = document.getElementById('pdWishlistBtn');
  if (wishlistBtn) {
    wishlistBtn.setAttribute('data-id', product.id);
    if (wishlist.includes(product.id)) {
      wishlistBtn.classList.add('active');
      wishlistBtn.querySelector('svg').style.fill = 'var(--color-primary)';
    }
    wishlistBtn.addEventListener('click', () => {
      toggleWishlist(product.id);
    });
  }

  // Render Sizes Choices
  const sizeContainer = document.getElementById('pdSizes');
  if (sizeContainer) {
    sizeContainer.innerHTML = '';
    
    product.sizes.forEach(size => {
      const btn = document.createElement('button');
      btn.className = 'product-size-btn';
      btn.textContent = size;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.product-size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSize = size;
      });
      sizeContainer.appendChild(btn);
    });

    // Default select first size
    if (product.sizes.length > 0) {
      sizeContainer.children[0].classList.add('selected');
      selectedSize = product.sizes[0];
    }
  }

  // Care and Fabric Specifications
  document.getElementById('specFabric').textContent = product.fabric || 'Premium Blend';
  document.getElementById('specCare').textContent = product.care || 'Hand wash cold.';

  // Order Details Click
  const orderBtn = document.getElementById('pdOrderBtn');
  if (orderBtn) {
    orderBtn.addEventListener('click', () => {
      const messageText = `Hi V! 🌸 I'm interested in ordering the *${product.name}* (KES ${product.price.toLocaleString()}) in Size: *${selectedSize}*. Please let me know how to pay and schedule delivery.`;
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageText)}`;
      window.open(whatsappUrl, '_blank');
    });
  }

  // Initialize Accordions
  const accordions = document.querySelectorAll('.accordion-header');
  accordions.forEach(item => {
    item.addEventListener('click', () => {
      const parent = item.parentElement;
      parent.classList.toggle('active');
    });
  });

  // Render Related Products
  renderRelatedProducts(product);
}

function renderRelatedProducts(currentProduct) {
  const relatedGrid = document.getElementById('relatedProductsGrid');
  if (!relatedGrid) return;

  const related = allProducts
    .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
    .slice(0, 4);

  // If we don't have enough category mates, pull other categories
  if (related.length < 3) {
    const extras = allProducts
      .filter(p => p.id !== currentProduct.id && !related.find(r => r.id === p.id))
      .slice(0, 4 - related.length);
    related.push(...extras);
  }

  relatedGrid.innerHTML = '';
  related.forEach(product => {
    const cardHtml = createProductCardHtml(product);
    relatedGrid.insertAdjacentHTML('beforeend', cardHtml);
  });
}

/* ==========================================================================
   Lightbox Overlay
   ========================================================================== */

function openLightbox(imgSrc, title) {
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  if (lightbox && lightboxImg) {
    lightboxImg.setAttribute('src', imgSrc);
    if (lightboxCaption) lightboxCaption.textContent = title;
    lightbox.style.display = 'flex';
  }
}

function closeLightbox() {
  const lightbox = document.getElementById('lightboxModal');
  if (lightbox) {
    lightbox.style.display = 'none';
  }
}

/* ==========================================================================
   Contact Page Map
   ========================================================================== */

function initContactPage() {
  // Free interactive map rendering using Leaflet.js
  const mapElement = document.getElementById('leafletMap');
  if (mapElement) {
    // Ruiru, Nairobi coordinates
    const ruiruCoords = [-1.1500, 36.9667];
    
    // Load Leaflet assets dynamically if stylesheet/script aren't loaded
    if (!window.L) {
      // Add Leaflet CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);

      // Add Leaflet JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        setupLeafletMap(ruiruCoords);
      };
      document.head.appendChild(script);
    } else {
      setupLeafletMap(ruiruCoords);
    }
  }
}

function setupLeafletMap(coords) {
  // Initialize Leaflet Map
  const map = L.map('leafletMap').setView(coords, 14);

  // Load beautiful map tiles (CartoDB Positron is very elegant and clean, fitting our soft design)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map);

  // Custom Icon styling
  const customIcon = L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="background-color: var(--color-primary); width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid var(--color-white); box-shadow: var(--shadow-medium);">
        <div style="background-color: var(--color-white); width: 10px; height: 10px; border-radius: 50%; transform: rotate(45deg);"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  });

  // Add marker to map
  L.marker(coords, { icon: customIcon })
    .addTo(map)
    .bindPopup(`
      <div style="font-family: var(--font-body); font-size: 0.85rem; padding: 5px;">
        <strong style="color: var(--color-primary); font-family: var(--font-heading); font-size: 1rem;">Everything by V</strong><br>
        Ruiru, Nairobi<br>
        <span style="font-size:0.75rem; color:var(--color-text-muted);">Pickup Point: Pickup Mtaani CS</span>
      </div>
    `)
    .openPopup();
}

/* ==========================================================================
   Helper Utilities
   ========================================================================== */

function showToast(message) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  
  // Safe XSS-free DOM assignment
  const contentSpan = document.createElement('span');
  contentSpan.textContent = message;
  const closeSpan = document.createElement('span');
  closeSpan.className = 'toast-close';
  closeSpan.innerHTML = '&times;'; // safe static glyph
  
  toast.appendChild(contentSpan);
  toast.appendChild(closeSpan);
  container.appendChild(toast);

  // Bind close button
  closeSpan.addEventListener('click', () => {
    toast.style.animation = 'fadeOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  });

  // Auto remove toast after 3.5 seconds
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s forwards';
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 300);
  }, 3500);
}

/* Helper: Escape HTML strings to prevent XSS injection */
function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

/* Fallback: Render error message in a products grid on fetch failure */
function renderFetchError(gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = `
    <div style="grid-column: 1/-1; text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
      <i class="fa-solid fa-triangle-exclamation" style="font-size:2rem; color:var(--color-gold); margin-bottom:10px;"></i>
      <p style="font-weight:600; color:var(--color-text); margin-bottom:5px;">Unable to load products</p>
      <p style="font-size:0.9rem; margin-bottom:15px;">Please check your internet connection and try again.</p>
      <button class="btn btn-secondary btn-sm" onclick="retryFetch()" style="padding: 8px 16px; font-size: 0.85rem; border-radius:50px;">
        <i class="fa-solid fa-rotate-right"></i> Retry Loading
      </button>
    </div>
  `;
}

/* Fallback: Render product details page error state when product id is invalid */
function renderProductNotFoundError() {
  const main = document.querySelector('main');
  if (!main) return;
  main.innerHTML = `
    <div style="text-align: center; padding: 80px 20px; color: var(--color-text-muted); max-width: 600px; margin: 0 auto;">
      <i class="fa-solid fa-face-frown" style="font-size:3.5rem; color:var(--color-primary-light); margin-bottom:20px;"></i>
      <h1 style="font-size:2rem; color:var(--color-text); margin-bottom:10px; font-family:var(--font-heading); font-style:italic;">Dress Not Found</h1>
      <p style="margin-bottom:25px;">The dress you are looking for might have been sold out, removed, or the link is invalid. Explore our catalog to find more beautiful designs!</p>
      <a href="shop.html" class="btn btn-primary">
        <i class="fa-solid fa-bag-shopping"></i>
        <span>Explore Catalog</span>
      </a>
    </div>
  `;
}

/* Fallback: Render product details page load failure error state */
function renderProductFetchError() {
  const main = document.querySelector('main');
  if (!main) return;
  main.innerHTML = `
    <div style="text-align: center; padding: 80px 20px; color: var(--color-text-muted); max-width: 600px; margin: 0 auto;">
      <i class="fa-solid fa-triangle-exclamation" style="font-size:3.5rem; color:var(--color-gold); margin-bottom:20px;"></i>
      <h1 style="font-size:2rem; color:var(--color-text); margin-bottom:10px; font-family:var(--font-heading); font-style:italic;">Unable to Load Details</h1>
      <p style="margin-bottom:25px;">We couldn't connect to our product catalog. Please check your internet connection and try again.</p>
      <button class="btn btn-primary" onclick="retryFetch()">
        <i class="fa-solid fa-rotate-right"></i>
        <span>Retry Loading</span>
      </button>
    </div>
  `;
}

/* Retry logic: Re-fetches the database and re-runs page initialization logic */
function retryFetch() {
  const pagePath = window.location.pathname;
  const isHome = pagePath.endsWith('index.html') || pagePath === '/' || pagePath.endsWith('/');
  const isShop = pagePath.includes('shop.html');
  const isProduct = pagePath.includes('product.html');
  
  // Show spinner again on whichever grid is present
  const grids = ['featuredProductsGrid', 'shopProductsGrid'];
  grids.forEach(id => {
    const grid = document.getElementById(id);
    if (grid) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--color-text-muted);">
          <i class="fa-solid fa-spinner fa-spin" style="font-size:2rem; color:var(--color-primary);"></i>
          <p style="margin-top:10px;">Loading beautiful dresses...</p>
        </div>
      `;
    }
  });

  fetchProducts().then(data => {
    allProducts = data;
    if (isHome) initHomePage();
    if (isShop) initShopPage();
    if (isProduct) initProductDetailPage();
    renderWishlistItems();
  }).catch(err => {
    console.error("Error retrying products load:", err);
    showToast("Could not load products. Please check connection.");
    if (isHome) renderFetchError('featuredProductsGrid');
    if (isShop) renderFetchError('shopProductsGrid');
    if (isProduct) renderProductFetchError();
  });
}
