/* =========================================================
   AL-BAHAR  |  Main JavaScript
   ========================================================= */

/* ---------- Helpers ---------- */
const money = (n) => n.toFixed(3) + " OMR";

const getCart = () => JSON.parse(localStorage.getItem("albahar_cart") || "[]");

function saveCart(cart) {
  localStorage.setItem("albahar_cart", JSON.stringify(cart));
  updateBadge();
}

function sizeText(size) {
  return size.grams ? `${size.label} (${size.grams})` : size.label;
}

function updateBadge() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => (el.textContent = count));
}

function toast(message) {
  let box = document.getElementById("toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove("show"), 2200);
}

/* image tag is always taken from the product card on the page */
function getCardImage(id) {
  const img = document.querySelector(`.card[data-id="${id}"] img`);
  return img ? img.getAttribute("src") : "";
}

function imgTag(src, alt) {
  return src ? `<img src="${src}" alt="${alt}" onerror="this.style.display='none'">` : "";
}


/* =========================================================
   ADD TO CART POPUP
   ========================================================= */
let currentProduct = null;
let currentQty = 1;

function openModal(id) {
  currentProduct = PRODUCTS.find((p) => p.id === id);
  currentQty = 1;

  const product = currentProduct;
  const image = getCardImage(id);

  const sizeChoices = product.sizes
    .map(
      (size, i) => `
      <label class="choice">
        <input type="radio" name="size" value="${i}" ${i === 0 ? "checked" : ""}>
        <span class="c-name">${size.label}${size.grams ? `<small>${size.grams}</small>` : ""}</span>
        <span class="c-price">${money(size.price)}</span>
      </label>`
    )
    .join("");

  const optionChoices = product.options
    ? `<p class="modal-label">${product.options.label}</p>
       <div class="choices two">
         ${product.options.values
           .map(
             (v, i) => `
           <label class="choice">
             <input type="radio" name="flavor" value="${v}" ${i === 0 ? "checked" : ""}>
             <span class="c-name">${v}</span>
           </label>`
           )
           .join("")}
       </div>`
    : "";

  document.getElementById("modalContent").innerHTML = `
    <div class="modal-head">
      <div class="modal-thumb">${imgTag(image, product.name)}</div>
      <div>
        <small>Select your options</small>
        <h3>${product.name}</h3>
      </div>
      <button class="modal-close" onclick="closeModal()" aria-label="Close">✕</button>
    </div>

    <div class="modal-body">
      <p class="modal-label">Choose Size</p>
      <div class="choices">${sizeChoices}</div>
      ${optionChoices}
      <p class="modal-label">Quantity</p>
      <div class="qty">
        <button type="button" onclick="changeModalQty(-1)">−</button>
        <span id="modalQty">1</span>
        <button type="button" onclick="changeModalQty(1)">+</button>
      </div>
    </div>

    <div class="modal-foot">
      <div class="modal-total"><small>Total</small><strong id="modalTotal"></strong></div>
      <button class="btn" onclick="confirmAdd()">Add to Cart</button>
    </div>`;

  document.querySelectorAll('#modalContent input[name="size"]').forEach((r) => r.addEventListener("change", updateModalTotal));
  updateModalTotal();
  document.getElementById("modal").classList.add("open");
}

function selectedSize() {
  const index = +document.querySelector('#modalContent input[name="size"]:checked').value;
  return currentProduct.sizes[index];
}

function updateModalTotal() {
  document.getElementById("modalTotal").textContent = money(selectedSize().price * currentQty);
}

function changeModalQty(change) {
  currentQty = Math.max(1, currentQty + change);
  document.getElementById("modalQty").textContent = currentQty;
  updateModalTotal();
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
}

function confirmAdd() {
  const size = selectedSize();
  const sizeIndex = currentProduct.sizes.indexOf(size);
  const flavorInput = document.querySelector('#modalContent input[name="flavor"]:checked');
  const flavor = flavorInput ? flavorInput.value : "";
  const key = `${currentProduct.id}-${sizeIndex}-${flavor}`;

  const cart = getCart();
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += currentQty;
  } else {
    cart.push({
      key: key,
      id: currentProduct.id,
      name: currentProduct.name,
      image: getCardImage(currentProduct.id),
      size: sizeText(size),
      flavor: flavor,
      price: size.price,
      qty: currentQty
    });
  }

  saveCart(cart);
  closeModal();
  toast("Added to cart ✓");
}


/* =========================================================
   PRODUCTS PAGE  (filter + search on the HTML cards)
   ========================================================= */
function initProductFilters() {
  const cards = document.querySelectorAll("#productGrid .card");
  if (!cards.length) return;

  let category = "All";
  let query = "";

  function apply() {
    let visible = 0;
    cards.forEach((card) => {
      const matchCat = category === "All" || card.dataset.cat === category;
      const matchName = card.dataset.name.toLowerCase().includes(query);
      const show = matchCat && matchName;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });
    document.getElementById("noResult").style.display = visible ? "none" : "block";
  }

  document.querySelectorAll(".filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      category = btn.dataset.cat;
      apply();
    });
  });

  document.getElementById("search").addEventListener("input", (e) => {
    query = e.target.value.toLowerCase();
    apply();
  });
}


/* =========================================================
   CART PAGE
   ========================================================= */
function renderCart() {
  const box = document.getElementById("cartItems");
  if (!box) return;

  const cart = getCart();
  const summary = document.getElementById("cartSummary");

  if (!cart.length) {
    box.innerHTML = `
      <div class="empty">
        <h3>Your cart is empty</h3>
        <a class="btn" href="products.html">Shop Products</a>
      </div>`;
    summary.style.display = "none";
    return;
  }

  summary.style.display = "block";

  box.innerHTML = cart
    .map(
      (item, i) => `
      <div class="cart-row">
        <div class="cart-thumb">${imgTag(item.image, item.name)}</div>
        <div class="cart-info">
          <h4>${item.name}</h4>
          <p>${item.size}${item.flavor ? " • " + item.flavor : ""}</p>
          <p>${money(item.price)} each</p>
        </div>
        <div class="qty">
          <button onclick="changeCartQty(${i}, -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeCartQty(${i}, 1)">+</button>
        </div>
        <strong>${money(item.price * item.qty)}</strong>
        <button class="cart-remove" onclick="removeFromCart(${i})" aria-label="Remove">✕</button>
      </div>`
    )
    .join("");

  document.getElementById("subtotal").textContent = money(cart.reduce((s, i) => s + i.price * i.qty, 0));
}

function changeCartQty(index, change) {
  const cart = getCart();
  cart[index].qty = Math.max(1, cart[index].qty + change);
  saveCart(cart);
  renderCart();
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}


/* =========================================================
   CHECKOUT PAGE
   ========================================================= */
function renderCheckout() {
  const form = document.getElementById("checkoutForm");
  if (!form) return;

  const cart = getCart();

  if (!cart.length) {
    document.getElementById("checkoutLayout").innerHTML = `
      <div class="empty" style="grid-column:1/-1">
        <h3>Your cart is empty</h3>
        <a class="btn" href="products.html">Shop Products</a>
      </div>`;
    return;
  }

  document.getElementById("orderList").innerHTML = cart
    .map(
      (item) => `
      <div class="order-row">
        <div>
          <b>${item.name}</b><br>
          <small>${item.size}${item.flavor ? " • " + item.flavor : ""} × ${item.qty}</small>
        </div>
        <span>${money(item.price * item.qty)}</span>
      </div>`
    )
    .join("");

  document.getElementById("total").textContent = money(cart.reduce((s, i) => s + i.price * i.qty, 0));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const orderId = "AB" + Date.now().toString().slice(-6);
    localStorage.removeItem("albahar_cart");
    updateBadge();

    document.getElementById("checkoutLayout").innerHTML = `
      <div class="success" style="grid-column:1/-1">
        <div class="tick">✓</div>
        <h2>Thank you!</h2>
        <p>Your order <b>#${orderId}</b> has been placed. We will contact you shortly.</p>
        <a class="btn" href="index.html">Back to Home</a>
      </div>`;
  });
}


/* =========================================================
   INIT
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  updateBadge();
  initProductFilters();
  renderCart();
  renderCheckout();

  const burger = document.getElementById("burger");
  if (burger) {
    burger.addEventListener("click", () => document.getElementById("nav").classList.toggle("open"));
  }

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      contactForm.reset();
      toast("Message sent. Thank you!");
    });
  }

  const modal = document.getElementById("modal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
});
