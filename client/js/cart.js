import { crearOrden } from "./api.js";
import {
  obtenerCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  limpiarCarrito,
  obtenerTotal,
  obtenerCantidadTotal
} from "./store.js";

const contenedorCarrito = document.getElementById("contenedor-carrito");
const totalElement = document.getElementById("total");
const badgeCarrito = document.getElementById("badge-carrito");
const inputUserId = document.getElementById("userId");
const botonComprar = document.getElementById("boton-comprar");
const alerta = document.getElementById("alerta");

function formatearPrecio(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(valor);
}

function actualizarBadge() {
  badgeCarrito.textContent = obtenerCantidadTotal();
}

function mostrarAlerta(mensaje, tipo = "error") {
  alerta.textContent = mensaje;
  alerta.className =
    tipo === "error"
      ? "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      : "rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700";
  alerta.classList.remove("hidden");
}

function ocultarAlerta() {
  alerta.classList.add("hidden");
}

function renderCarrito() {
  const carrito = obtenerCarrito();

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = `
      <div class="tarjeta text-center">
        <h2 class="text-xl font-semibold text-slate-800">Tu carrito esta vacio</h2>
        <p class="mt-2 text-sm text-slate-500">Agrega productos desde el catalogo para continuar.</p>
        <a href="./index.html" class="boton-primario mt-4 inline-flex">Ver productos</a>
      </div>
    `;
    totalElement.textContent = formatearPrecio(0);
    botonComprar.disabled = true;
    actualizarBadge();
    return;
  }

  contenedorCarrito.innerHTML = carrito
    .map(
      (item) => `
      <article class="tarjeta flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex gap-3">
          <img src="${item.imagen}" alt="${item.nombre}" class="h-20 w-20 rounded-xl object-cover" />
          <div>
            <h3 class="font-semibold text-slate-800">${item.nombre}</h3>
            <p class="text-sm text-slate-500">Precio unitario: ${formatearPrecio(item.precio)}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <input
            type="number"
            min="1"
            value="${item.cantidad}"
            data-action="cantidad"
            data-id="${item.id}"
            class="w-20 rounded-xl border border-slate-300 px-3 py-2"
          />
          <button data-action="eliminar" data-id="${item.id}" class="boton-secundario">Eliminar</button>
        </div>
      </article>
    `
    )
    .join("");

  totalElement.textContent = formatearPrecio(obtenerTotal());
  botonComprar.disabled = false;
  actualizarBadge();
}

contenedorCarrito.addEventListener("change", (event) => {
  const input = event.target.closest('input[data-action="cantidad"]');

  if (!input) {
    return;
  }

  actualizarCantidad(input.dataset.id, Number(input.value));
  renderCarrito();
});

contenedorCarrito.addEventListener("click", (event) => {
  const button = event.target.closest('button[data-action="eliminar"]');

  if (!button) {
    return;
  }

  eliminarDelCarrito(button.dataset.id);
  renderCarrito();
});

botonComprar.addEventListener("click", async () => {
  const userId = inputUserId.value.trim();
  const carrito = obtenerCarrito();

  if (!userId) {
    mostrarAlerta("Debes ingresar un userId para comprar.");
    return;
  }

  if (carrito.length === 0) {
    mostrarAlerta("No hay productos en el carrito.");
    return;
  }

  try {
    botonComprar.disabled = true;
    ocultarAlerta();

    const payload = {
      userId,
      items: carrito.map((item) => ({
        productId: item.id,
        quantity: item.cantidad
      }))
    };

    const orden = await crearOrden(payload);
    limpiarCarrito();
    renderCarrito();
    mostrarAlerta(`Compra realizada con exito. Orden: ${orden.id}`, "ok");
  } catch (error) {
    mostrarAlerta(error.message);
  } finally {
    botonComprar.disabled = false;
  }
});

renderCarrito();
