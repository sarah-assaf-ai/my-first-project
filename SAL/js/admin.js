// Admin panel logic — uses a simple password and localStorage as "database"
(function(){
  const PRODUCTS_KEY = 'salla_products';
  const ORDERS_KEY = 'salla_orders';
  // Default admin password (change as needed) — documented in README
  const ADMIN_PASS = 'admin123';

  const loginPanel = document.getElementById('login-panel');
  const adminPanel = document.getElementById('admin-panel');
  const loginBtn = document.getElementById('login-btn');

  loginBtn.addEventListener('click', ()=>{
    const val = document.getElementById('admin-password').value;
    if(val === ADMIN_PASS){ loginPanel.classList.add('hidden'); adminPanel.classList.remove('hidden'); loadAdmin(); }
    else alert('كلمة مرور خاطئة');
  });

  function loadProducts(){ return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]'); }
  function saveProducts(p){ localStorage.setItem(PRODUCTS_KEY, JSON.stringify(p)); }

  const productsList = document.getElementById('products-list');
  const ordersList = document.getElementById('orders-list');

  function loadAdmin(){
    renderProductsList();
    renderOrders();
    setupForm();
  }

  function renderProductsList(){
    const list = loadProducts();
    productsList.innerHTML = '';
    list.forEach(p=>{
      const div = document.createElement('div');
      div.className = 'mini';
      div.innerHTML = `<div style="flex:1">
        <strong>${p.title}</strong><div class="muted">${p.desc}</div>
      </div>
      <div style="display:flex;gap:.4rem;align-items:center">
        <button class="btn" data-id="${p.id}" data-action="edit">تعديل</button>
        <button class="btn btn-danger" data-id="${p.id}" data-action="del">حذف</button>
      </div>`;
      productsList.appendChild(div);
    });
    productsList.querySelectorAll('button').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        if(action==='edit') openEdit(id);
        if(action==='del') { if(confirm('هل تريد حذف المنتج؟')){ deleteProduct(id); } }
      });
    });
  }

  function renderOrders(){
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    ordersList.innerHTML = '';
    if(orders.length===0){ ordersList.innerHTML = '<p class="muted">لا توجد طلبات بعد</p>'; return; }
    orders.slice().reverse().forEach(o=>{
      const el = document.createElement('div');
      el.className='mini';
      el.innerHTML = `<div style="flex:1">
        <strong>طلب ${o.id}</strong>
        <div class="muted">${new Date(o.createdAt).toLocaleString('ar-EG')}</div>
        <div>${o.items.map(i=> i.title + ' × '+i.qty).join('<br>')}</div>
      </div>
      <div><strong>${new Intl.NumberFormat('ar-EG').format(o.total)} د.ع</strong></div>`;
      ordersList.appendChild(el);
    });
  }

  // form
  const newBtn = document.getElementById('new-product');
  const productForm = document.getElementById('product-form');
  const formTitle = document.getElementById('form-title');
  const saveBtn = document.getElementById('save-product');
  const cancelBtn = document.getElementById('cancel-product');

  let editingId = null;

  function setupForm(){
    newBtn.addEventListener('click', ()=> { openCreate(); });
    cancelBtn.addEventListener('click', ()=> { closeForm(); });
    saveBtn.addEventListener('click', ()=> { saveForm(); });
  }

  function openCreate(){
    editingId = null;
    formTitle.textContent = 'إضافة منتج';
    productForm.classList.remove('hidden');
    fillForm({title:'',desc:'',price:'',img:''});
  }

  function openEdit(id){
    editingId = id;
    const list = loadProducts();
    const p = list.find(x=>x.id===id);
    if(!p) return alert('المنتج غير موجود');
    formTitle.textContent = 'تعديل منتج';
    productForm.classList.remove('hidden');
    fillForm(p);
  }

  function closeForm(){ productForm.classList.add('hidden'); }

  function fillForm(p){
    document.getElementById('p-title').value = p.title || '';
    document.getElementById('p-desc').value = p.desc || '';
    document.getElementById('p-price').value = p.price || '';
    document.getElementById('p-img').value = p.img || '';
  }

  function saveForm(){
    const title = document.getElementById('p-title').value.trim();
    const desc = document.getElementById('p-desc').value.trim();
    const price = parseFloat(document.getElementById('p-price').value) || 0;
    const img = document.getElementById('p-img').value.trim();

    if(!title){ return alert('أدخل عنوان المنتج'); }

    const list = loadProducts();
    if(editingId){
      const idx = list.findIndex(x=>x.id===editingId);
      if(idx>=0){
        list[idx] = {...list[idx], title, desc, price, img};
      }
    } else {
      const id = 'p' + Date.now();
      list.push({id, title, desc, price, img});
    }
    saveProducts(list);
    renderProductsList();
    closeForm();
    // refresh the store view (if open)
    try{ opener && opener.location && opener.location.reload && opener.location.reload(); }catch(e){}
  }

  function deleteProduct(id){
    let list = loadProducts();
    list = list.filter(x=>x.id!==id);
    saveProducts(list);
    renderProductsList();
  }

})();
