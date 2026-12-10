const db = require('../config/db');

exports.getAll = (req, res) => {
  let sql = 'SELECT * FROM pembayaran WHERE 1=1';
  const params = [];
  if (req.query.status_bayar) {
    sql += ' AND status_bayar = ?';
    params.push(req.query.status_bayar);
  }
  if (req.query.jenis_bayar) {
    sql += ' AND jenis_bayar = ?';
    params.push(req.query.jenis_bayar);
  }
  sql += ' ORDER BY id_bayar DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.getById = (req, res) => {
  db.query('SELECT * FROM pembayaran WHERE id_bayar = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Data pembayaran tidak ditemukan' });
    res.json(results[0]);
  });
};

exports.create = (req, res) => {
  const { id_sewa, jenis_bayar, metode_bayar, jumlah_bayar, status_bayar } = req.body;
  const sql = `INSERT INTO pembayaran (id_sewa, jenis_bayar, metode_bayar, jumlah_bayar, status_bayar)
               VALUES (?, ?, ?, ?, ?)`;
  db.query(sql, [id_sewa, jenis_bayar, metode_bayar, jumlah_bayar, status_bayar || 'Lunas'], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.status(201).json({ message: 'Pembayaran berhasil dicatat', id_bayar: result.insertId });
  });
};

exports.update = (req, res) => {
  const { jenis_bayar, metode_bayar, jumlah_bayar, status_bayar } = req.body;
  const sql = `UPDATE pembayaran
               SET jenis_bayar = ?, metode_bayar = ?, jumlah_bayar = ?, status_bayar = ?
               WHERE id_bayar = ?`;
  db.query(sql, [jenis_bayar, metode_bayar, jumlah_bayar, status_bayar, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Data pembayaran tidak ditemukan' });
    res.json({ message: 'Data pembayaran berhasil diperbarui' });
  });
};

exports.remove = (req, res) => {
  db.query('DELETE FROM pembayaran WHERE id_bayar = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Data pembayaran tidak ditemukan' });
    res.json({ message: 'Data pembayaran berhasil dihapus' });
  });
};