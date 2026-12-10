const db = require('../config/db');

exports.getAll = (req, res) => {
  const sql = `SELECT dp.*, a.kode_alat, a.nama_alat
               FROM detail_penyewaan dp
               JOIN alat_camping a ON dp.id_alat = a.id_alat`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.create = (req, res) => {
  const { id_sewa, id_alat, jumlah, subtotal, catatan } = req.body;
  const sql = 'INSERT INTO detail_penyewaan (id_sewa, id_alat, jumlah, subtotal, catatan) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [id_sewa, id_alat, jumlah || 1, subtotal, catatan || null], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.status(201).json({ message: 'Item berhasil ditambahkan ke detail penyewaan', id_detail: result.insertId });
  });
};

exports.update = (req, res) => {
  const { id_alat, jumlah, subtotal, catatan } = req.body;
  const sql = 'UPDATE detail_penyewaan SET id_alat = ?, jumlah = ?, subtotal = ?, catatan = ? WHERE id_detail = ?';
  db.query(sql, [id_alat, jumlah, subtotal, catatan || null, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Detail penyewaan tidak ditemukan' });
    res.json({ message: 'Detail penyewaan berhasil diperbarui' });
  });
};

exports.remove = (req, res) => {
  db.query('DELETE FROM detail_penyewaan WHERE id_detail = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Detail penyewaan tidak ditemukan' });
    res.json({ message: 'Item berhasil dihapus dari detail penyewaan' });
  });
};