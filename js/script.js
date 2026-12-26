const searchForm = document.querySelector(".search-form");
const cartItem = document.querySelector(".cart-items-container");
const navbar = document.querySelector(".navbar");

//! buttons
const searchBtn = document.querySelector("#search-btn");
const cartBtn = document.querySelector("#cart-btn");
const menuBtn = document.querySelector("#menu-btn");

const searchBox = document.querySelector("#search-box");
const cartTotal = document.querySelector("#cart-total");
const checkoutBtn = document.querySelector("#checkout-btn");

/* ---------- Yardımcı fonksiyonlar ---------- */
function formatPrice(value) {
  return (
    new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value) + " TL"
  );
}

function parsePrice(text) {
  const match = String(text).match(
    /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?/
  );
  if (!match) return NaN;

  let raw = match[0];
  if (raw.includes(",")) {
    raw = raw.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(?:\.\d{3})+$/.test(raw)) {
    raw = raw.replace(/\./g, "");
  }
  return parseFloat(raw);
}

function closePanels() {
  searchForm.classList.remove("active");
  cartItem.classList.remove("active");
  navbar.classList.remove("active");
}

/* ---------- Açılır paneller ---------- */
searchBtn.addEventListener("click", () => {
  const willOpen = !searchForm.classList.contains("active");
  closePanels();
  if (willOpen) {
    searchForm.classList.add("active");
    searchBox.focus({ preventScroll: true });
  }
});

cartBtn.addEventListener("click", () => {
  const willOpen = !cartItem.classList.contains("active");
  closePanels();
  if (willOpen) cartItem.classList.add("active");
});

menuBtn.addEventListener("click", () => {
  const willOpen = !navbar.classList.contains("active");
  closePanels();
  if (willOpen) navbar.classList.add("active");
});

document.addEventListener("click", (e) => {
  const path = e.composedPath();
  if (
    !path.includes(searchBtn) &&
    !path.includes(searchForm) &&
    searchForm.classList.contains("active")
  ) {
    searchForm.classList.remove("active");
  }
  if (
    !path.includes(cartBtn) &&
    !path.includes(cartItem) &&
    cartItem.classList.contains("active")
  ) {
    cartItem.classList.remove("active");
  }
  if (
    !path.includes(menuBtn) &&
    !path.includes(navbar) &&
    navbar.classList.contains("active")
  ) {
    navbar.classList.remove("active");
  }
});

searchForm.querySelector("i").addEventListener("click", () => {
  searchForm.classList.remove("active");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePanels();
});

// Menüdeki bir bağlantıya tıklanınca mobil menüyü kapat
navbar.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navbar.classList.remove("active"));
});

/* ---------- Sepet ---------- */
function updateCart() {
  const items = cartItem.querySelectorAll(".cart-item");
  const totalRow = cartItem.querySelector(".cart-total");
  let total = 0;

  items.forEach((item) => {
    const price = parseFloat(item.dataset.price) || 0;
    const quantity = parseInt(item.dataset.quantity, 10) || 1;
    total += price * quantity;
  });

  cartTotal.textContent = formatPrice(total);

  let emptyMessage = cartItem.querySelector(".cart-empty");

  if (items.length === 0) {
    if (!emptyMessage) {
      emptyMessage = document.createElement("div");
      emptyMessage.className = "cart-empty";
      emptyMessage.textContent = "Sepetiniz şu anda boş.";
      cartItem.insertBefore(emptyMessage, totalRow);
    }
    totalRow.style.display = "none";
    checkoutBtn.style.display = "none";
  } else {
    if (emptyMessage) emptyMessage.remove();
    totalRow.style.display = "flex";
    checkoutBtn.style.display = "block";
  }
}

function addToCart(name, price, image) {
  const existingItem = Array.from(
    cartItem.querySelectorAll(".cart-item")
  ).find((item) => item.dataset.name === name);

  if (existingItem) {
    existingItem.dataset.price = price;
    const existingPrice = existingItem.querySelector(".content .price");
    if (existingPrice) existingPrice.textContent = formatPrice(price);

    const quantity = (parseInt(existingItem.dataset.quantity, 10) || 1) + 1;
    existingItem.dataset.quantity = quantity;
    existingItem.querySelector(".quantity span").textContent = quantity;
    updateCart();
  } else {
    const item = document.createElement("div");
    item.className = "cart-item";
    item.dataset.name = name;
    item.dataset.price = price;
    item.dataset.quantity = 1;

    const removeBtn = document.createElement("i");
    removeBtn.className = "fas fa-times";
    removeBtn.setAttribute("role", "button");
    removeBtn.setAttribute("tabindex", "0");
    removeBtn.setAttribute("aria-label", `${name} ürününü sepetten çıkar`);

    const img = document.createElement("img");
    img.src = image;
    img.alt = name;

    const content = document.createElement("div");
    content.className = "content";

    const title = document.createElement("h3");
    title.textContent = name;

    const itemPrice = document.createElement("div");
    itemPrice.className = "price";
    itemPrice.textContent = formatPrice(price);

    const quantity = document.createElement("div");
    quantity.className = "quantity";
    quantity.append("Adet: ");
    const quantityValue = document.createElement("span");
    quantityValue.textContent = "1";
    quantity.append(quantityValue);

    content.append(title, itemPrice, quantity);
    item.append(removeBtn, img, content);

    cartItem.insertBefore(item, cartItem.querySelector(".cart-total"));
    updateCart();
  }

  // Sepet ikonuna küçük bir dikkat çekme animasyonu
  if (cartBtn.animate) {
    cartBtn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
      { duration: 250 }
    );
  }
}

function removeCartItem(removeBtn) {
  const item = removeBtn.closest(".cart-item");
  if (item) {
    item.remove();
    updateCart();
  }
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".box");
    const priceElement = card
      ? card.querySelector(".info .price, .box-head .price")
      : null;
    const displayedPrice = priceElement
      ? parsePrice(priceElement.textContent)
      : NaN;
    const price = Number.isFinite(displayedPrice)
      ? displayedPrice
      : parseFloat(button.dataset.price);

    addToCart(button.dataset.name, price, button.dataset.image);
  });
});

cartItem.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".fa-times");
  if (removeBtn) removeCartItem(removeBtn);
});

cartItem.addEventListener("keydown", (e) => {
  if (
    (e.key === "Enter" || e.key === " ") &&
    e.target.classList.contains("fa-times")
  ) {
    e.preventDefault();
    removeCartItem(e.target);
  }
});

checkoutBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const items = cartItem.querySelectorAll(".cart-item");
  if (items.length === 0) return;

  alert(
    "Siparişiniz alındı! Lezzetli yemekleriniz en kısa sürede yola çıkacak."
  );

  items.forEach((item) => item.remove());
  updateCart();
  cartItem.classList.remove("active");
});

/* ---------- İletişim formu ---------- */
const contactForm = document.querySelector("#contact-form");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.");
  contactForm.reset();
});

/* ---------- Alt bölümdeki arama ---------- */
const footerSearchBox = document.querySelector("#footer-search-box");
const footerSearchBtn = document.querySelector("#footer-search-btn");

footerSearchBtn.addEventListener("click", () => {
  const query = footerSearchBox.value.trim();
  if (!query) {
    footerSearchBox.focus({ preventScroll: true });
    return;
  }

  searchBox.value = query;
  window.scrollTo({ top: 0, behavior: "smooth" });
  closePanels();
  searchForm.classList.add("active");
  setTimeout(
    () => searchBox.focus({ preventScroll: true }),
    350
  );
});

footerSearchBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    footerSearchBtn.click();
  }
});

/* ---------- Boş bağlantıların sayfayı yukarı zıplatmasını engelle ---------- */
document.querySelectorAll('a[href="#"]').forEach((link) => {
  link.addEventListener("click", (e) => e.preventDefault());
});

/* ---------- Kaydırdıkça aktif menü bağlantısını güncelle ---------- */
const navLinks = [...document.querySelectorAll(".navbar a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

updateCart();
