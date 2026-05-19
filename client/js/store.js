const CLAVE_CARRITO = "carrito_ecommerce_v1";

function leerCarrito() {
  const carritoGuardado = localStorage.getItem(CLAVE_CARRITO);

  if (!carritoGuardado) {
    return [];
  }

  try {
    const carrito = JSON.parse(carritoGuardado);
    return Array.isArray(carrito) ? carrito : [];
  } catch (error) {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

export function obtenerCarrito() {
  return leerCarrito();
}

export function agregarAlCarrito(producto) {
  const carrito = leerCarrito();
  const itemExistente = carrito.find((item) => item.id === producto.id);

  if (itemExistente) {
    itemExistente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad: 1
    });
  }

  guardarCarrito(carrito);
  return carrito;
}

export function actualizarCantidad(productId, nuevaCantidad) {
  const carrito = leerCarrito();
  const cantidadNormalizada = Number(nuevaCantidad);

  if (!Number.isInteger(cantidadNormalizada) || cantidadNormalizada <= 0) {
    return carrito;
  }

  const item = carrito.find((producto) => producto.id === productId);

  if (!item) {
    return carrito;
  }

  item.cantidad = cantidadNormalizada;
  guardarCarrito(carrito);
  return carrito;
}

export function eliminarDelCarrito(productId) {
  const carrito = leerCarrito().filter((item) => item.id !== productId);
  guardarCarrito(carrito);
  return carrito;
}

export function limpiarCarrito() {
  localStorage.removeItem(CLAVE_CARRITO);
}

export function obtenerCantidadTotal() {
  return leerCarrito().reduce((acumulador, item) => acumulador + item.cantidad, 0);
}

export function obtenerTotal() {
  return leerCarrito().reduce(
    (acumulador, item) => acumulador + item.precio * item.cantidad,
    0
  );
}
