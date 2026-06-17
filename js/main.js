// Common Navigation Header & Footer HTML injector
document.addEventListener('DOMContentLoaded', () => {
  // 1. Header scroll effect
  const header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
    // Trigger once on load in case of refresh
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    }
  }

  // 2. Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      // Animation of toggle bar
      const spans = menuToggle.querySelectorAll('span');
      if (navMenu.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }

  // 3. Mock Shopping Cart Init
  let cartCount = parseInt(localStorage.getItem('cartCount') || '0');
  updateCartBadge(cartCount);

  // 4. Determine Page Type and Run Context Specific Logic
  const path = window.location.pathname;
  const pageName = path.substring(path.lastIndexOf('/') + 1);

  if (pageName === 'index.html' || pageName === '') {
    initHomePage();
  } else if (pageName === 'product.html') {
    initProductDetailPage();
  } else if (['cookies.html', 'nuts.html', 'meat.html', 'chocolate.html', 'others.html'].includes(pageName)) {
    const category = pageName.replace('.html', '');
    initCategoryPage(category);
  } else if (pageName === 'contact.html') {
    initContactPage();
  }
});

// Helper: Update Cart Badge Count
function updateCartBadge(count) {
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach(badge => {
    badge.textContent = count;
    if (count === 0) {
      badge.style.display = 'none';
    } else {
      badge.style.display = 'flex';
    }
  });
  localStorage.setItem('cartCount', count.toString());
}

// Helper: Generate Rating Stars HTML
function getStarsHtml(rating) {
  let starsHtml = '';
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      starsHtml += '<i class="star-full">★</i>';
    } else if (i === fullStars + 1 && hasHalf) {
      starsHtml += '<i class="star-half">★</i>'; // CSS can style half
    } else {
      starsHtml += '<i class="star-empty">☆</i>';
    }
  }
  return starsHtml;
}

// Helper: Create HTML card for a product
function createProductCard(product) {
  return `
    <div class="product-card" data-id="${product.id}">
      <span class="product-card-badge">${product.origin.split(' ')[0]}</span>
      <a href="product.html?id=${product.id}" class="product-card-img-wrapper">
        <img class="product-card-img" src="${product.image}" alt="${product.name}" loading="lazy">
      </a>
      <span class="product-card-origin">${product.origin}</span>
      <h3 class="product-card-title">
        <a href="product.html?id=${product.id}">${product.name}</a>
      </h3>
      <p class="product-card-desc">${product.description}</p>
      <div class="product-card-meta">
        <span class="product-card-price">${product.price}</span>
        <button class="product-card-btn add-to-cart-btn" data-id="${product.id}" title="加入購物車">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
          </svg>
        </button>
      </div>
    </div>
  `;
}

// Initialize Home Page Logic
function initHomePage() {
  // Render Featured Products (highest rated)
  const featuredContainer = document.getElementById('featured-products-grid');
  if (featuredContainer && typeof PRODUCTS !== 'undefined') {
    // Sort by rating desc, take top 4
    const featured = [...PRODUCTS]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);

    featuredContainer.innerHTML = featured.map(createProductCard).join('');
    setupAddToCartListeners();
  }

  // Showcase Slider Animation (mock auto switch image)
  const showcaseImg = document.querySelector('.showcase-card img');
  const showcaseName = document.querySelector('.showcase-name');
  const showcasePrice = document.querySelector('.showcase-price');
  const showcaseTag = document.querySelector('.showcase-tag');
  const showcaseLink = document.querySelector('.showcase-card');

  if (showcaseImg && typeof PRODUCTS !== 'undefined') {
    let index = 0;
    const heroItems = PRODUCTS.filter(p => ['cookies_macarons', 'chocolate_truffles', 'meat_pork_jerky', 'nuts_mango'].includes(p.id));
    
    if (heroItems.length > 0) {
      setInterval(() => {
        index = (index + 1) % heroItems.length;
        const item = heroItems[index];
        // Fade out
        showcaseImg.style.opacity = '0';
        showcaseImg.style.transform = 'scale(0.8) rotate(-10deg)';
        
        setTimeout(() => {
          showcaseImg.src = item.image;
          showcaseName.textContent = item.name;
          showcasePrice.textContent = `NT$ ${item.price}`;
          showcaseTag.textContent = item.origin.split(' ')[0] + '手工製作';
          if (showcaseLink) {
            showcaseLink.href = `product.html?id=${item.id}`;
          }
          // Fade in
          showcaseImg.style.opacity = '1';
          showcaseImg.style.transform = 'scale(1) rotate(0deg)';
        }, 300);
      }, 5000);
    }
  }
}

// Initialize Category Page Logic
function initCategoryPage(category) {
  const gridContainer = document.getElementById('category-products-grid');
  const titleEl = document.getElementById('category-title');
  const descEl = document.getElementById('category-description');
  const countEl = document.getElementById('results-count');

  if (!gridContainer || typeof PRODUCTS === 'undefined') return;

  // Filter items
  let filtered = PRODUCTS.filter(p => p.category === category);
  
  // If others, show items that are not in the main 4 categories (e.g. if we add others, or show a subset)
  if (category === 'others') {
    // Currently we have 4 categories, if the category is others, we can show a blend or mock placeholder others
    filtered = PRODUCTS.slice(0, 3); // Mock: just grab first 3 as others for illustration
    if (titleEl) titleEl.textContent = '異國特色零食與飲品';
    if (descEl) descEl.textContent = '匯集世界各地的怪趣零食、特色糖果與精選茶飲，給您意想不到的驚喜。';
  }

  // Update counts
  if (countEl) countEl.textContent = `共找到 ${filtered.length} 款精選商品`;

  // Render Grid
  renderGrid(filtered);

  // Setup sorting
  const sortSelect = document.getElementById('sort-products');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      const val = e.target.value;
      let sorted = [...filtered];
      if (val === 'price-low') {
        sorted.sort((a, b) => a.price - b.price);
      } else if (val === 'price-high') {
        sorted.sort((a, b) => b.price - a.price);
      } else if (val === 'rating') {
        sorted.sort((a, b) => b.rating - a.rating);
      } else {
        // Default: alphabetical or default ID
        sorted = filtered;
      }
      renderGrid(sorted);
    });
  }

  function renderGrid(items) {
    if (items.length === 0) {
      gridContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">目前無此類別商品</div>';
    } else {
      gridContainer.innerHTML = items.map(createProductCard).join('');
      setupAddToCartListeners();
    }
  }
}

// Initialize Product Detail Page
function initProductDetailPage() {
  if (typeof PRODUCTS === 'undefined') return;

  // Get product ID from URL query
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  // Find product
  const product = PRODUCTS.find(p => p.id === productId) || PRODUCTS[0]; // fallback to first product

  // Update DOM elements
  document.getElementById('det-category-path').textContent = `首頁 / ${getCategoryNameInChinese(product.category)} / ${product.name}`;
  document.getElementById('det-category-path').href = `${product.category}.html`;
  
  const mainImg = document.getElementById('det-main-img');
  mainImg.src = product.image;
  mainImg.alt = product.name;

  document.getElementById('det-title').textContent = product.name;
  document.getElementById('det-english-title').textContent = product.englishName;
  document.getElementById('det-price').textContent = product.price;
  document.getElementById('det-origin').textContent = product.origin;
  document.getElementById('det-weight').textContent = product.weight;
  
  const starsContainer = document.getElementById('det-stars');
  starsContainer.innerHTML = getStarsHtml(product.rating);
  document.getElementById('det-score').textContent = product.rating;
  document.getElementById('det-reviews').textContent = `(${product.reviewsCount} 則顧客評價)`;

  // Update tabs content
  document.getElementById('pane-desc').innerHTML = `<p>${product.detailDescription}</p>`;
  document.getElementById('pane-ingredients').innerHTML = `
    <h4 style="margin-bottom:0.5rem; font-weight:600;">主要配料：</h4>
    <p>${product.ingredients}</p>
  `;
  document.getElementById('pane-nutrition').innerHTML = `
    <h4 style="margin-bottom:0.5rem; font-weight:600;">營養成分標示 (每 100 毫升/公克)：</h4>
    <p style="white-space: pre-line; line-height: 1.8;">${product.nutrition.replace(/\|/g, '\n')}</p>
  `;

  // Tab switching logic
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      // Add active to current
      btn.classList.add('active');
      const targetPane = document.getElementById(`pane-${btn.dataset.tab}`);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // Quantity selector logic
  const qtyInput = document.getElementById('qty-input');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');
  if (qtyInput && qtyMinus && qtyPlus) {
    qtyMinus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value);
      if (val > 1) qtyInput.value = val - 1;
    });
    qtyPlus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value);
      qtyInput.value = val + 1;
    });
  }

  // Add to cart main logic
  const detailAddBtn = document.getElementById('detail-add-to-cart-btn');
  if (detailAddBtn) {
    detailAddBtn.addEventListener('click', () => {
      const qty = parseInt(qtyInput.value || '1');
      let currentCart = parseInt(localStorage.getItem('cartCount') || '0');
      updateCartBadge(currentCart + qty);
      
      // Show elegant visual success state
      const originalText = detailAddBtn.innerHTML;
      detailAddBtn.style.background = 'var(--success)';
      detailAddBtn.style.color = 'white';
      detailAddBtn.innerHTML = `
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
        </svg> 已成功加入購物車！
      `;
      detailAddBtn.disabled = true;

      setTimeout(() => {
        detailAddBtn.style.background = '';
        detailAddBtn.style.color = '';
        detailAddBtn.innerHTML = originalText;
        detailAddBtn.disabled = false;
      }, 2000);
    });
  }

  // Render Related Products (same category, max 4, exclude current)
  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    if (related.length > 0) {
      relatedGrid.innerHTML = related.map(createProductCard).join('');
      setupAddToCartListeners();
    } else {
      document.querySelector('.related-products').style.display = 'none';
    }
  }
}

// Initialize Contact Page
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Simple validation and success pop-up
      const name = document.getElementById('form-name').value;
      const email = document.getElementById('form-email').value;
      const message = document.getElementById('form-message').value;

      if (!name || !email || !message) return;

      // Render a premium styled dialog or notification in page
      const parent = form.parentElement;
      parent.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--primary);">
          <div style="width: 80px; height: 80px; background: rgba(16, 185, 129, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem auto; color: var(--success); font-size: 2.5rem;">
            ✓
          </div>
          <h2 style="margin-bottom:1rem; font-family:'Outfit', sans-serif;">感謝您的來信，${name}！</h2>
          <p style="color:var(--text-muted); margin-bottom: 2rem;">我們已經收到您的表單，客服專員將在 24 小時內與您聯繫。</p>
          <a href="index.html" class="btn btn-primary">返回首頁</a>
        </div>
      `;
    });
  }
}

// Add click listeners to all quick Add-To-Cart buttons in grids
function setupAddToCartListeners() {
  const addBtns = document.querySelectorAll('.add-to-cart-btn');
  addBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      let currentCart = parseInt(localStorage.getItem('cartCount') || '0');
      updateCartBadge(currentCart + 1);

      // Micro-animation for clicked button
      btn.style.transform = 'scale(1.2)';
      btn.style.backgroundColor = 'var(--success)';
      setTimeout(() => {
        btn.style.transform = '';
        btn.style.backgroundColor = '';
      }, 500);
    });
  });
}

// Helper: Translate category ID to Chinese name
function getCategoryNameInChinese(cat) {
  const mapping = {
    'cookies': '餅乾糕點',
    'nuts': '堅果果乾',
    'meat': '肉製點心',
    'chocolate': '巧克力',
    'others': '其他'
  };
  return mapping[cat] || cat;
}
