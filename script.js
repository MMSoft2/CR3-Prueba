// ---------- Datos iniciales ----------
let productos = [
  {
    id: "b1",
    title: "Bici de Ruta",
    description: "Ligera y rápida",
    price: 250000,
    stock: 5,
    image: "https://picsum.photos/600/400?random=101",
  },
  {
    id: "b2",
    title: "Mountain Bike",
    description: "Robusta, para terrenos difíciles",
    price: 300000,
    stock: 3,
    image: "https://picsum.photos/600/400?random=102",
  },
  {
    id: "b3",
    title: "Bici Urbana",
    description: "Cómoda y práctica para la ciudad",
    price: 180000,
    stock: 7,
    image: "https://picsum.photos/600/400?random=103",
  },
];

let currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
let carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
let pedidos = JSON.parse(localStorage.getItem("pedidos") || "[]");

// ---------- Funciones de alerta ----------
function showAlert(msg) {
  const alertBox = document.createElement("div");
  alertBox.className =
    "fixed top-4 right-4 bg-red-600 text-white px-4 py-2 rounded shadow-lg z-50 animate-fadeIn";
  alertBox.textContent = msg;
  document.body.appendChild(alertBox);
  setTimeout(() => alertBox.remove(), 2500);
}

// ---------- Render productos ----------
function renderProductos() {
  const cont = document.getElementById("lista-productos");
  cont.innerHTML = "";
  productos.forEach((p) => {
    const card = document.createElement("div");
    card.className = "bg-white rounded-xl shadow-lg overflow-hidden";
    card.innerHTML = `
      <img src="${p.image}" class="w-full h-48 object-cover">
      <div class="p-4">
        <h3 class="text-xl font-semibold">${p.title}</h3>
        <p class="text-gray-600">${p.description}</p>
        <div class="mt-2 flex justify-between items-center">
          <span class="text-red-600 font-bold">$${p.price.toLocaleString()}</span>
          <button class="bg-red-600 text-white px-3 py-1 rounded btn-add" data-id="${
            p.id
          }">Agregar</button>
        </div>
      </div>
    `;
    cont.appendChild(card);
  });
  document
    .querySelectorAll(".btn-add")
    .forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.id)));
}

// ---------- Carrito badge animado ----------
function animateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (badge) {
    badge.classList.add("pop");
    setTimeout(() => badge.classList.remove("pop"), 300);
  }
}

// ---------- Agregar al carrito ----------
function addToCart(id) {
  const prod = productos.find((p) => p.id === id);
  const item = carrito.find((i) => i.id === id);
  if (item) item.qty++;
  else carrito.push({ ...prod, qty: 1 });
  localStorage.setItem("carrito", JSON.stringify(carrito));
  renderUserState();
  animateCartBadge();
  showAlert("Producto agregado al carrito");
}

// ---------- Render usuario ----------
function renderUserState() {
  const cont = document.getElementById("userSection");
  cont.innerHTML = "";
  if (currentUser) {
    cont.innerHTML = `
      <span>Hola, ${currentUser.email}</span>
      <button class="ml-2 border px-2 py-1" id="btnLogout">Salir</button>
      <button class="ml-2 bg-red-600 text-white px-2 py-1 rounded relative" id="btnCart">
        Carrito <span id="cartBadge">${carrito.reduce(
          (a, c) => a + c.qty,
          0
        )}</span>
      </button>
      ${
        currentUser.role === "admin"
          ? '<button class="ml-2 border px-2 py-1" id="btnAdmin">Admin</button>'
          : ""
      }
    `;
    document.getElementById("btnLogout").onclick = () => {
      currentUser = null;
      localStorage.removeItem("currentUser");
      renderUserState();
    };
    document.getElementById("btnCart").onclick = showCart;
    if (currentUser.role === "admin")
      document.getElementById("btnAdmin").onclick = showAdmin;
  } else {
    cont.innerHTML = `<button class="border px-3 py-1" id="btnLogin">Login</button>`;
    document.getElementById("btnLogin").onclick = showLogin;
  }
}

// ---------- Login / Registro ----------
function showLogin() {
  const modal = document.createElement("div");
  modal.className =
    "fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50";
  modal.innerHTML = `
    <div class="bg-white p-6 rounded-xl w-96 relative">
      <button class="absolute top-2 right-4 text-xl" id="closeLogin">&times;</button>
      <h2 class="text-xl font-bold mb-4">Login / Registro</h2>
      <input id="email" placeholder="Email" class="w-full p-2 border mb-2"/>
      <input id="pass" type="password" placeholder="Password" class="w-full p-2 border mb-2"/>
      <div class="flex gap-2">
        <button id="btnLogin" class="bg-red-600 text-white px-3 py-1 rounded">Login</button>
        <button id="btnReg" class="bg-gray-800 text-white px-3 py-1 rounded">Registro</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("closeLogin").onclick = () => modal.remove();
  document.getElementById("btnLogin").onclick = doLogin;
  document.getElementById("btnReg").onclick = doRegister;
}

function doLogin() {
  const email = document.getElementById("email").value;
  const pass = document.getElementById("pass").value;
  if (email === "admin@local" && pass === "admin123")
    currentUser = { email, role: "admin" };
  else currentUser = { email, role: "customer" };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  renderUserState();
  document.querySelector(".fixed").remove();
  showAlert("Login correcto");
}

function doRegister() {
  const email = document.getElementById("email").value;
  currentUser = { email, role: "customer" };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  renderUserState();
  document.querySelector(".fixed").remove();
  showAlert("Cuenta registrada");
}

// ---------- Carrito ----------
function showCart() {
  let modal = document.getElementById("cartModal");
  if (modal) modal.remove();
  modal = document.createElement("div");
  modal.id = "cartModal";
  modal.className =
    "fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50";
  let total = carrito.reduce((s, i) => s + i.qty * i.price, 0);
  modal.innerHTML = `
    <div class="bg-white rounded-xl w-11/12 md:w-2/3 p-6 relative">
      <button class="absolute top-4 right-4 text-2xl" id="closeCart">&times;</button>
      <h3 class="text-2xl font-bold mb-4">Carrito</h3>
      <div id="cartContent">${carrito
        .map(
          (i, idx) => `
        <div class="flex justify-between items-center mb-2">
          <div>${i.title} (${i.qty})</div>
          <div>
            <button data-idx="${idx}" class="dec border px-2">-</button>
            <button data-idx="${idx}" class="inc border px-2">+</button>
            <button data-idx="${idx}" class="del text-red-600">Eliminar</button>
          </div>
        </div>
      `
        )
        .join("")}</div>
      <div class="mt-4 font-bold">Total: $${total.toLocaleString()}</div>
      <div class="mt-4 text-right"><button id="checkoutBtn" class="bg-red-600 text-white px-4 py-2 rounded">Checkout</button></div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("closeCart").onclick = () => modal.remove();
  document.querySelectorAll(".inc").forEach(
    (b) =>
      (b.onclick = () => {
        carrito[b.dataset.idx].qty++;
        localStorage.setItem("carrito", JSON.stringify(carrito));
        showCart();
      })
  );
  document.querySelectorAll(".dec").forEach(
    (b) =>
      (b.onclick = () => {
        if (--carrito[b.dataset.idx].qty <= 0) carrito.splice(b.dataset.idx, 1);
        localStorage.setItem("carrito", JSON.stringify(carrito));
        showCart();
      })
  );
  document.querySelectorAll(".del").forEach(
    (b) =>
      (b.onclick = () => {
        carrito.splice(b.dataset.idx, 1);
        localStorage.setItem("carrito", JSON.stringify(carrito));
        showCart();
      })
  );
  document.getElementById("checkoutBtn").onclick = checkout;
}

// ---------- Checkout ----------
function checkout() {
  if (!currentUser) return showAlert("Debes loguearte primero");
  if (!carrito.length) return showAlert("Carrito vacío");

  // Simulación de pago sandbox
  const order = {
    id: "o" + (pedidos.length + 1),
    items: [...carrito],
    total: carrito.reduce((s, i) => s + i.qty * i.price, 0),
    customer: currentUser.email,
    status: "pagado",
  };
  pedidos.push(order);
  localStorage.setItem("pedidos", JSON.stringify(pedidos));
  carrito = [];
  localStorage.setItem("carrito", JSON.stringify(carrito));
  document.getElementById("cartModal").remove();
  showAlert("Pago simulado, orden confirmada");
}

// ---------- Admin ----------
function showAdmin() {
  const modal = document.createElement("div");
  modal.className =
    "fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 overflow-auto";
  modal.innerHTML = `
    <div class="bg-white rounded-xl w-11/12 md:w-2/3 p-6 relative">
      <button class="absolute top-4 right-4 text-2xl" id="closeAdmin">&times;</button>
      <h3 class="text-2xl font-bold mb-4">Pedidos</h3>
      <div>${
        pedidos
          .map(
            (p) =>
              `<div class="border-b py-2"><b>${p.id}</b> - ${
                p.customer
              } - $${p.total.toLocaleString()} - ${p.status}</div>`
          )
          .join("") || "Sin pedidos"
      }</div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("closeAdmin").onclick = () => modal.remove();
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  renderProductos();
  renderUserState();
});
// ---------- Checkout con Mercado Pago Sandbox ----------
function checkout() {
  if (!currentUser) return showAlert("Debes loguearte primero");
  if (!carrito.length) return showAlert("Carrito vacío");

  // Guardar pedido provisional con estado "pendiente"
  const order = {
    id: "o" + (pedidos.length + 1),
    items: [...carrito],
    total: carrito.reduce((s, i) => s + i.qty * i.price, 0),
    customer: currentUser.email,
    status: "pendiente",
  };
  pedidos.push(order);
  localStorage.setItem("pedidos", JSON.stringify(pedidos));

  // Preparar preferencia de pago para Mercado Pago Sandbox
  const preference = {
    items: carrito.map((i) => ({
      title: i.title,
      quantity: i.qty,
      currency_id: "ARS",
      unit_price: i.price,
    })),
    back_urls: {
      success: window.location.href + "?status=success&order=" + order.id,
      failure: window.location.href + "?status=failure&order=" + order.id,
    },
    auto_return: "approved",
  };

  fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer TEST-XXXXXXXXXXXXXXXXXXXXXXXXX", // Reemplaza con tu API Key de prueba
    },
    body: JSON.stringify(preference),
  })
    .then((res) => res.json())
    .then((data) => {
      carrito = [];
      localStorage.setItem("carrito", JSON.stringify(carrito));
      renderUserState();
      document.getElementById("cartModal")?.remove();
      // Redirige al sandbox de Mercado Pago
      window.location.href = data.init_point;
    })
    .catch((err) => showAlert("Error al iniciar el pago"));
}

// ---------- Detectar resultado de pago ----------
document.addEventListener("DOMContentLoaded", () => {
  renderProductos();
  renderUserState();

  // Si viene de Mercado Pago después del pago
  const urlParams = new URLSearchParams(window.location.search);
  const status = urlParams.get("status");
  const orderId = urlParams.get("order");

  if (status && orderId) {
    const order = pedidos.find((p) => p.id === orderId);
    if (order) {
      if (status === "success") {
        order.status = "pagado";
        showAlert(
          `Pago confirmado para ${
            order.customer
          }, total $${order.total.toLocaleString()}`
        );
      } else {
        order.status = "fallido";
        showAlert(`Pago fallido para ${order.customer}`);
      }
      localStorage.setItem("pedidos", JSON.stringify(pedidos));
      renderUserState();
      // Limpiar query params para evitar mostrar alerta otra vez
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
});
