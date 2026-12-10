const db = require('../config/db');

exports.getAll = (req, res) => {
  let sql = 'SELECT * FROM alat_camping WHERE 1=1';
  const params = [];
  if (req.query.kategori) {
    sql += ' AND kategori = ?';
    params.push(req.query.kategori);
  }
  if (req.query.kondisi) {
    sql += ' AND kondisi = ?';
    params.push(req.query.kondisi);
  }
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.getById = (req, res) => {
  db.query('SELECT * FROM alat_camping WHERE id_alat = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Alat tidak ditemukan' });
    res.json(results[0]);
  });
};

exports.create = (req, res) => {
  const { kode_alat, nama_alat, kategori, harga_sewa_per_hari, stok, kondisi } = req.body;
  const sql = `INSERT INTO alat_camping (kode_alat, nama_alat, kategori, harga_sewa_per_hari, stok, kondisi)
               VALUES (?, ?, ?, ?, ?, ?)`;
  db.query(sql, [kode_alat, nama_alat, kategori, harga_sewa_per_hari, stok || 0, kondisi || 'Baik'], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Kode alat sudah digunakan' });
      return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
    res.status(201).json({ message: 'Alat camping berhasil ditambahkan', id_alat: result.insertId });
  });
};

exports.update = (req, res) => {
  const { kode_alat, nama_alat, kategori, harga_sewa_per_hari, stok, kondisi } = req.body;
  const sql = `UPDATE alat_camping
               SET kode_alat = ?, nama_alat = ?, kategori = ?, harga_sewa_per_hari = ?, stok = ?, kondisi = ?
               WHERE id_alat = ?`;
  db.query(sql, [kode_alat, nama_alat, kategori, harga_sewa_per_hari, stok, kondisi, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Alat tidak ditemukan' });
    res.json({ message: 'Data alat camping berhasil diperbarui' });
  });
};

exports.remove = (req, res) => {
  db.query('DELETE FROM alat_camping WHERE id_alat = ?', [req.params.id], (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ message: 'Alat tidak dapat dihapus karena tercatat dalam riwayat transaksi' });
      }
      return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Alat tidak ditemukan' });
    res.json({ message: 'Alat camping berhasil dihapus' });
  });
};