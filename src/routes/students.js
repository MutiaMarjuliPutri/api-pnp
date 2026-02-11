const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET all students (with pagination)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    const totalResult = await pool.query(
      "SELECT COUNT(*) FROM mahasiswa"
    );
    const totalData = parseInt(totalResult.rows[0].count);
    const totalPages = Math.ceil(totalData / limit);

    const result = await pool.query(
      `SELECT m.id, m.nim, m.nama, s.nama_semester
       FROM mahasiswa m
       LEFT JOIN semester s ON m.semester_id = s.id
       ORDER BY m.id ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      page,
      limit,
      totalData,
      totalPages,
      data: result.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET student by ID
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const result = await pool.query(
      `SELECT m.id, m.nim, m.nama, s.nama_semester
       FROM mahasiswa m
       LEFT JOIN semester s ON m.semester_id = s.id
       WHERE m.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST student
router.post("/", async (req, res) => {
  try {
    const { nim, nama, semester_id } = req.body;

    const result = await pool.query(
      `INSERT INTO mahasiswa (nim, nama, semester_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [nim, nama, semester_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update student
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { nim, nama, semester_id } = req.body;

    const result = await pool.query(
      `UPDATE mahasiswa
       SET nim = $1, nama = $2, semester_id = $3
       WHERE id = $4
       RETURNING *`,
      [nim, nama, semester_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      message: "Student updated successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE student
router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const result = await pool.query(
      `DELETE FROM mahasiswa WHERE id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      message: "Student deleted successfully",
      data: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
