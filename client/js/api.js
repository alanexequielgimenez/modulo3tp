const API_BASE_URL = "http://localhost:3000/api";

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json"
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Ocurrio un error en la solicitud.");
    }

    return data;
  } catch (error) {
    throw new Error(error.message || "No se pudo conectar con el servidor.");
  }
}

export async function obtenerProductos(categoria = "") {
  const query = categoria ? `?category=${encodeURIComponent(categoria)}` : "";
  const respuesta = await request(`/products${query}`);
  return respuesta.data;
}

export async function crearOrden(payload) {
  const respuesta = await request("/orders", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  return respuesta.data;
}
