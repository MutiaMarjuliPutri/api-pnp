const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/test", (req, res) => {
  res.json({ message: "COURSE ROUTE OK" });
});

// GET all courses
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        m.id,
        m.kode_matakuliah,
        m.nama_matakuliah,
        s.nama_semester
      FROM matakuliah m
      LEFT JOIN semester s ON m.semester_id = s.id
      ORDER BY m.id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("GET COURSE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST course
router.post("/", async (req, res) => {
  const { kode_matakuliah, nama_matakuliah, semester_id } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO matakuliah 
       (kode_matakuliah, nama_matakuliah, semester_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [kode_matakuliah, nama_matakuliah, semester_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("POST COURSE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update course
router.put("/:id", async (req, res) => {
  const id = req.params.id;
  const { kode_matakuliah, nama_matakuliah, semester_id } = req.body;

  try {
    const result = await pool.query(
      `UPDATE matakuliah
       SET kode_matakuliah = $1,
           nama_matakuliah = $2,
           semester_id = $3
       WHERE id = $4
       RETURNING *`,
      [kode_matakuliah, nama_matakuliah, semester_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({
      message: "Course updated successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("PUT COURSE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE course
router.delete("/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const result = await pool.query(
      "DELETE FROM matakuliah WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({
      message: "Course deleted successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("DELETE COURSE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
