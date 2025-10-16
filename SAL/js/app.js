(function(){
  const PRODUCTS_KEY = 'salla_products';
  const ORDERS_KEY = 'salla_orders';
  const CART_KEY = 'salla_cart';
  const PRODUCTS_VERSION = 'v3'; // غير القيمة عند أي تعديل للمنتجات


  const sample = [
    {
      id: 'p1',
      title: 'قميص قطني',
      desc: 'قميص مريح عالي الجودة',
      price: 25000,
      img: 'https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg'
    },
    {
      id: 'p2',
      title: 'حذاء رياضي',
      desc: 'خفيف ومتين للتمارين',
      price: 42000,
      img: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg'
    },
    {
      id: 'p3',
      title: 'ساعة يد',
      desc: 'تصميم أنيق وعصري',
      price: 75000,
      img: 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg'
    },
    {
      id: 'p4',
      title: 'نظارة شمسية',
      desc: 'نظارات عصرية بحماية UV عالية',
      price: 35000,
      img: 'https://images.pexels.com/photos/46710/pexels-photo-46710.jpeg'
    },
    {
      id: 'p5',
      title: 'حقيبة ظهر',
      desc: 'حقيبة عصرية متعددة الجيوب',
      price: 48000,
      img: 'https://images.pexels.com/photos/374746/pexels-photo-374746.jpeg'
    },
    {
      id: 'p6',
      title: 'سماعات لاسلكية',
      desc: 'سماعات بجودة صوت عالية وعمر بطارية طويل',
      price: 65000,
      img: 'https://images.pexels.com/photos/3394655/pexels-photo-3394655.jpeg'
    }
  ];
  
  
  function loadProducts(){
    const savedVersion = localStorage.getItem('salla_products_version');
    if (savedVersion !== PRODUCTS_VERSION) {
      // تحديث المنتجات والنسخة
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(sample));
      localStorage.setItem('salla_products_version', PRODUCTS_VERSION);
      return sample;
    }

    try {
      return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || sample;
    } catch(e) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(sample));
      localStorage.setItem('salla_products_version', PRODUCTS_VERSION);
      return sample;
    }
  }

  function saveProducts(list){ localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list)); }

  const productsContainer = document.getElementById('products');
  const template = document.getElementById('product-template');

  function formatPrice(n){ return new Intl.NumberFormat('ar-EG').format(n); }

  function renderProducts(){
    const list = loadProducts();
    productsContainer.innerHTML = '';
    list.forEach(p=>{
      const node = template.content.cloneNode(true);
      node.querySelector('.prod-img').src = p.img || 'https://picsum.photos/600/400';
      node.querySelector('.prod-img').alt = p.title;
      node.querySelector('.prod-title').textContent = p.title;
      node.querySelector('.prod-desc').textContent = p.desc;
      node.querySelector('.prod-price').textContent = formatPrice(p.price) + ' د.ع';
      node.querySelector('.add-to-cart').addEventListener('click', ()=> addToCart(p.id));
      productsContainer.appendChild(node);
    });
  }

  function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }

  function addToCart(productId){
    const cart = getCart();
    const found = cart.find(i=>i.id===productId);
    if(found) found.qty++;
    else cart.push({id: productId, qty:1});
    saveCart(cart);
    alert('أضيف المنتج للعربة');
  }

  function updateCartCount(){
    const cart = getCart();
    const count = cart.reduce((s,i)=>s+i.qty,0);
    document.getElementById('cart-count').textContent = count;
  }

  const cartModal = document.getElementById('cart-modal');
  document.getElementById('cart-btn').addEventListener('click', ()=> { renderCart(); cartModal.classList.remove('hidden'); });
  document.getElementById('close-cart').addEventListener('click', ()=> cartModal.classList.add('hidden'));
  document.getElementById('clear-cart').addEventListener('click', ()=> { localStorage.removeItem(CART_KEY); updateCartCount(); renderCart(); });

  function renderCart(){
    const itemsDiv = document.getElementById('cart-items');
    itemsDiv.innerHTML = '';
    const cart = getCart();
    const products = loadProducts();
    let total = 0;
    if(cart.length===0){
      itemsDiv.innerHTML = '<p class="muted">العربة فارغة</p>';
      document.getElementById('cart-total').textContent = formatPrice(0);
      return;
    }
    cart.forEach(item=>{
      const prod = products.find(p=>p.id===item.id);
      if(!prod) return;
      const row = document.createElement('div');
      row.className = 'mini';
      row.style.display='flex';
      row.style.justifyContent='space-between';
      row.innerHTML = `<div>${prod.title} × ${item.qty}</div><div>${formatPrice(prod.price*item.qty)} د.ع</div>`;
      itemsDiv.appendChild(row);
      total += prod.price*item.qty;
    });
    document.getElementById('cart-total').textContent = formatPrice(total);
  }

  document.getElementById('checkout-btn').addEventListener('click', ()=>{
    const cart = getCart();
    if(cart.length===0){ alert('العربة فارغة'); return; }
    const products = loadProducts();
    const orderItems = cart.map(ci=>{
      const p = products.find(x=>x.id===ci.id) || {title:'مُنْتَج مَحَلِّي', price:0};
      return {title: p.title, qty: ci.qty, price: p.price};
    });
    const total = orderItems.reduce((s,i)=>s + i.price*i.qty,0);
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    const order = {id: 'o'+Date.now(), items: orderItems, total, createdAt: new Date().toISOString()};
    orders.push(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    localStorage.removeItem(CART_KEY);
    updateCartCount();
    renderCart();
    alert('تم إنشاء الطلب (دفع وهمي). يمكنك مشاهدة الطلبات في لوحة التحكم.');
  });

  renderProducts();
  updateCartCount();
  renderCart();

})();
// كودات جافاسكريبت أخرى قد تكون موجودة

