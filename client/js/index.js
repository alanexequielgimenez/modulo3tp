import { obtenerProductos } from "./api.js";
import { agregarAlCarrito, obtenerCantidadTotal } from "./store.js";

const listaProductos = document.getElementById("lista-productos");
const selectCategoria = document.getElementById("select-categoria");
const alerta = document.getElementById("alerta");
const badgeCarrito = document.getElementById("badge-carrito");

let productosCache = [];

function formatearPrecio(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(valor);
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

function actualizarBadgeCarrito() {
  badgeCarrito.textContent = obtenerCantidadTotal();
}

function renderCategorias(productos) {
  const categorias = [...new Set(productos.map((producto) => producto.categoria))];

  selectCategoria.innerHTML = '<option value="">Todas las categorias</option>';
  categorias.forEach((categoria) => {
    const option = document.createElement("option");
    option.value = categoria;
    option.textContent = categoria.charAt(0).toUpperCase() + categoria.slice(1);
    selectCategoria.appendChild(option);
  });
}

function crearCardProducto(producto) {
  return `
    <article class="tarjeta flex h-full flex-col gap-3">
      <img
        src="${producto.imagen}"
        alt="${producto.nombre}"
        class="h-44 w-full rounded-xl object-cover"
      />
      <div class="flex-1">
        <p class="text-xs uppercase tracking-wide text-slate-500">${producto.categoria}</p>
        <h3 class="mt-1 text-lg font-bold text-slate-800">${producto.nombre}</h3>
        <p class="mt-2 text-sm text-slate-600">${producto.descripcion}</p>
      </div>
      <div class="mt-2 flex items-center justify-between">
        <span class="text-base font-bold text-slate-900">${formatearPrecio(producto.precio)}</span>
        <button class="boton-primario" data-id="${producto.id}">Agregar</button>
      </div>
    </article>
  `;
}

function renderProductos(productos) {
  if (productos.length === 0) {
    listaProductos.innerHTML = `
      <div class="col-span-full tarjeta text-center">
        <h3 class="text-lg font-semibold text-slate-700">Sin resultados</h3>
        <p class="mt-2 text-sm text-slate-500">No hay productos para esa categoria.</p>
      </div>
    `;
    return;
  }

  listaProductos.innerHTML = productos.map(crearCardProducto).join("");
}

async function cargarProductos(categoria = "") {
  try {
    ocultarAlerta();
    const productos = await obtenerProductos(categoria);
    renderProductos(productos);
  } catch (error) {
    mostrarAlerta(error.message);
  }
}

listaProductos.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");

  if (!button) {
    return;
  }

  const producto = productosCache.find((item) => item.id === button.dataset.id);

  if (!producto) {
    return;
  }

  agregarAlCarrito(producto);
  actualizarBadgeCarrito();
  mostrarAlerta("Producto agregado al carrito.", "ok");
});

selectCategoria.addEventListener("change", () => {
  cargarProductos(selectCategoria.value);
});

async function init() {
  try {
    productosCache = await obtenerProductos();
    renderCategorias(productosCache);
    renderProductos(productosCache);
    actualizarBadgeCarrito();
  } catch (error) {
    mostrarAlerta(error.message);
  }
}

init();
