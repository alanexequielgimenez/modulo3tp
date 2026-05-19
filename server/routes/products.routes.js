const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const router = express.Router();
const productosPath = path.join(__dirname, "..", "data", "products.json");

async function leerProductos() {
  const contenido = await fs.readFile(productosPath, "utf-8");
  return JSON.parse(contenido);
}

router.get("/", async (req, res) => {
  try {
    const categoria = req.query.category;
    const productos = await leerProductos();

    if (!categoria) {
      return res.json({ ok: true, data: productos });
    }

    const categoriaNormalizada = categoria.trim().toLowerCase();
    const filtrados = productos.filter(
      (producto) => producto.categoria.toLowerCase() === categoriaNormalizada
    );

    return res.json({ ok: true, data: filtrados });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "No se pudieron obtener los productos."
    });
  }
});

module.exports = router;
