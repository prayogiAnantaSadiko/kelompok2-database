const db = require('../config/db');

exports.getAll = (req, res) => {
  db.query('SELECT * FROM pelanggan ORDER BY id_pelanggan DESC', (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.getById = (req, res) => {
  db.query('SELECT * FROM pelanggan WHERE id_pelanggan = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.json(results[0]);
  });
};

exports.create = (req, res) => {
  const { nama_lengkap, no_telepon, no_identitas, alamat } = req.body;
  const sql = 'INSERT INTO pelanggan (nama_lengkap, no_telepon, no_identitas, alamat) VALUES (?, ?, ?, ?)';
  db.query(sql, [nama_lengkap, no_telepon, no_identitas, alamat], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Nomor identitas sudah terdaftar' });
      return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
    res.status(201).json({ message: 'Pelanggan berhasil ditambahkan', id_pelanggan: result.insertId });
  });
};

exports.update = (req, res) => {
  const { nama_lengkap, no_telepon, no_identitas, alamat } = req.body;
  const sql = 'UPDATE pelanggan SET nama_lengkap = ?, no_telepon = ?, no_identitas = ?, alamat = ? WHERE id_pelanggan = ?';
  db.query(sql, [nama_lengkap, no_telepon, no_identitas, alamat, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.json({ message: 'Data pelanggan berhasil diperbarui' });
  });
};

exports.remove = (req, res) => {
  db.query('DELETE FROM pelanggan WHERE id_pelanggan = ?', [req.params.id], (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({ message: 'Pelanggan tidak dapat dihapus karena memiliki riwayat penyewaan' });
      }
      return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    res.json({ message: 'Pelanggan berhasil dihapus' });
  });
};