const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/tickets", (req, res) => {
  const { name, email, tier } = req.body ?? {};
  if (!name || !email || !tier) {
    return res.status(400).json({ error: "name, email, and tier are required" });
  }
  res.status(201).json({ status: "received", tier });
});

app.listen(PORT, () => console.log(`API running on port ${PORT}`));
