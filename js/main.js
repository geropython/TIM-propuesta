const themeToggle = document.querySelector("#theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const savedTheme = localStorage.getItem("tim-theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-label", isDark ? "Activar modo claro" : "Activar modo oscuro");
  themeToggle.title = isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  themeColor.content = isDark ? "#171517" : "#f8f5f0";
}

const initialTheme = savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : systemPrefersDark ? "dark" : "light";
applyTheme(initialTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("tim-theme", nextTheme);
});

const services = window.TIM_SERVICES;
const serviceGrid = document.querySelector("#service-grid");
const serviceResults = document.querySelector("#service-results");

if (!Array.isArray(services)) {
  throw new Error("No se pudo cargar el catálogo de tratamientos.");
}

function setInfoState(card, isOpen) {
  const button = card.querySelector(".service-info-button");
  const panel = card.querySelector(".service-info-panel");

  card.classList.toggle("is-info-open", isOpen);
  button.setAttribute("aria-expanded", String(isOpen));
  panel.setAttribute("aria-hidden", String(!isOpen));
}

function createServiceCard(service, index) {
  const panelId = `service-info-${index + 1}`;
  const card = document.createElement("article");
  card.className = "service-card";
  card.dataset.category = service.category;
  card.innerHTML = `
    <div class="service-visual">
      <img class="service-image" src="assets/services/${service.image}" alt="Imagen de ${service.name}" loading="lazy" decoding="async">
      <span class="service-category">${service.categoryLabel}</span>
      <button class="service-info-button" type="button" aria-expanded="false" aria-controls="${panelId}" aria-label="Ver información de ${service.name}">
        <span aria-hidden="true">i</span> Info
      </button>
      <div class="service-info-panel" id="${panelId}" aria-hidden="true">
        <p>${service.description}</p>
        <span class="service-info-note">Duración y valor: consultanos al reservar.</span>
        <a class="service-info-link" href="#contacto" data-service="${service.name}">Consultar tratamiento <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="service-copy">
      <h3>${service.name}</h3>
    </div>
  `;

  const button = card.querySelector(".service-info-button");
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") {
      button.dataset.hoverOpened = "true";
      setInfoState(card, true);
    }
  });
  button.addEventListener("pointerdown", (event) => {
    button.dataset.pointerType = event.pointerType;
    button.dataset.openBeforePointer = String(button.getAttribute("aria-expanded") === "true");
  });
  button.addEventListener("focus", () => setInfoState(card, true));
  button.addEventListener("click", (event) => {
    if (event.detail === 0) {
      setInfoState(card, true);
    } else if (button.dataset.pointerType === "touch") {
      setInfoState(card, button.dataset.openBeforePointer !== "true");
    } else if (!window.matchMedia("(hover: hover)").matches) {
      const wasOpenedBeforeClick = button.dataset.hoverOpened === "true"
        || button.dataset.openBeforePointer !== "true";
      button.dataset.hoverOpened = "false";
      setInfoState(card, wasOpenedBeforeClick);
    }
  });
  card.addEventListener("pointerleave", () => {
    button.dataset.hoverOpened = "false";
    setInfoState(card, false);
  });
  card.addEventListener("focusout", (event) => {
    if (!card.contains(event.relatedTarget)) {
      setInfoState(card, false);
    }
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setInfoState(card, false);
      button.focus();
    }
  });

  return card;
}

services.forEach((service, index) => {
  serviceGrid.append(createServiceCard(service, index));
});

const serviceSelect = document.querySelector("#service");
const adviceOption = serviceSelect.querySelector('[value="asesoramiento"]');
services.forEach((service) => {
  serviceSelect.insertBefore(new Option(service.name, service.name), adviceOption);
});

document.querySelectorAll("[data-filter]").forEach((filterButton) => {
  const category = filterButton.dataset.filter;
  const count = category === "all"
    ? services.length
    : services.filter((service) => service.category === category).length;
  filterButton.querySelector("[data-filter-count]").textContent = count;

  filterButton.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const isActive = button === filterButton;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    let visibleCount = 0;
    serviceGrid.querySelectorAll(".service-card").forEach((card) => {
      const isVisible = category === "all" || card.dataset.category === category;
      card.hidden = !isVisible;
      if (!isVisible) {
        setInfoState(card, false);
      } else {
        visibleCount++;
      }
    });
    serviceResults.textContent = `Mostrando ${visibleCount} ${visibleCount === 1 ? "tratamiento" : "tratamientos"}`;
  });
});

serviceResults.textContent = `Mostrando ${services.length} tratamientos`;

const menuButton = document.querySelector(".nav-toggle");
const menu = document.querySelector("#nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
  menu.classList.toggle("is-open", !isOpen);
});

menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
  }
});

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    serviceSelect.value = link.dataset.service;
  });
});

document.querySelector("#booking-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const details = [
    `Hola, soy ${form.get("name")}.`,
    `Mi e-mail es ${form.get("email")}.`,
    form.get("service") ? `Me interesa: ${form.get("service")}.` : "",
    form.get("message") ? `Consulta: ${form.get("message")}` : ""
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/5491123802901?text=${encodeURIComponent(details)}`, "_blank", "noopener,noreferrer");
});

document.querySelector("#year").textContent = new Date().getFullYear();
