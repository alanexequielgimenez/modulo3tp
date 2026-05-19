const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const router = express.Router();
const productosPath = path.join(__dirname, "..", "data", "products.json");
const ordenesPath = path.join(__dirname, "..", "data", "orders.json");

async function leerJson(rutaArchivo) {
  const contenido = await fs.readFile(rutaArchivo, "utf-8");
  return JSON.parse(contenido);
}

async function escribirJson(rutaArchivo, data) {
  await fs.writeFile(rutaArchivo, JSON.stringify(data, null, 2), "utf-8");
}

function validarPayloadOrden(body) {
  if (!body.userId || typeof body.userId !== "string" || !body.userId.trim()) {
    return "El campo userId es obligatorio.";
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return "El campo items debe ser un array con al menos un producto.";
  }

  for (const item of body.items) {
    if (!item.productId || typeof item.productId !== "string") {
      return "Cada item debe incluir productId como texto.";
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      return "Cada item debe incluir quantity como entero mayor a cero.";
    }
  }

  return null;
}

router.post("/", async (req, res) => {
  try {
    const errorValidacion = validarPayloadOrden(req.body);

    if (errorValidacion) {
      return res.status(400).json({ ok: false, message: errorValidacion });
    }

    const [productos, ordenes] = await Promise.all([
      leerJson(productosPath),
      leerJson(ordenesPath)
    ]);

    let total = 0;

    for (const item of req.body.items) {
      const producto = productos.find((p) => p.id === item.productId);

      if (!producto) {
        return res.status(400).json({
          ok: false,
          message: `El producto ${item.productId} no existe.`
        });
      }

      total += producto.precio * item.quantity;
    }

    const nuevaOrden = {
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: req.body.userId.trim(),
      items: req.body.items,
      total,
      createdAt: new Date().toISOString()
    };

    ordenes.push(nuevaOrden);
    await escribirJson(ordenesPath, ordenes);

    return res.status(201).json({
      ok: true,
      message: "Orden creada con exito.",
      data: nuevaOrden
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "No se pudo crear la orden."
    });
  }
});

module.exports = router;
