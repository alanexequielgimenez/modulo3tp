const express = require("express");
const cors = require("cors");

const productsRoutes = require("./routes/products.routes");
const ordersRoutes = require("./routes/orders.routes");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ ok: true, message: "API e-commerce operativa" });
});

app.use("/api/products", productsRoutes);
app.use("/api/orders", ordersRoutes);

app.use((req, res) => {
  res.status(404).json({ ok: false, message: "Ruta no encontrada." });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ ok: false, message: "Error interno del servidor." });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
