const express = require("express");
const { validatePropertiesQuery } = require("../utils/validateQuery");
const { getProperties } = require("../services/propertyService");
const pool = require("../db/pool");

const router = express.Router();

router.get("/", async (req, res) => {
  const validation = validatePropertiesQuery(req.query);

  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const data = await getProperties(pool, validation.filters);
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch properties",
      message: error.message,
    });
  }
});

module.exports = router;
