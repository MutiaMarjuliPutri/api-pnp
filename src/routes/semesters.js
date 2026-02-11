const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const redisClient = require("../config/redis");

// TEST route
router.get("/test", (req, res) => {
  res.json({ message: "SEMESTER ROUTE OK" });
});

// GET all semesters (with cache)
router.get("/list", async (req, res) => {
  try {
    const cache = await redisClient.get("semesters");
    if (cache) return res.json(JSON.parse(cache));

    const result = await pool.query("SELECT * FROM semester ORDER BY id ASC");
    await redisClient.setEx("semesters", 3600, JSON.stringify(result.rows));

    res.json(result.rows);
  } catch (err) {
    console.error("SEMESTER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
