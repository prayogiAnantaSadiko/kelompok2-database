const db = require('../config/db');

exports.getAll = (req, res) => {
  let sql = `SELECT p.*, pl.nama_lengkap, pl.no_telepon
             FROM penyewaan p
             JOIN pelanggan pl ON p.id_pelanggan = pl.id_pelanggan
             WHERE 1=1`;
  const params = [];
  if (req.query.status) {
    sql += ' AND p.status_sewa = ?';
    params.push(req.query.status);
  }
  sql += ' ORDER BY p.id_sewa DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.getById = (req, res) => {
  const idSewa = req.params.id;
  const sqlHeader = `SELECT p.*, pl.nama_lengkap, pl.no_telepon, pl.no_identitas
                     FROM penyewaan p
                     JOIN pelanggan pl ON p.id_pelanggan = pl.id_pelanggan
                     WHERE p.id_sewa = ?`;

  db.query(sqlHeader, [idSewa], (err, headerRes) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (headerRes.length === 0) return res.status(404).json({ message: 'Transaksi penyewaan tidak ditemukan' });

    const sqlItems = `SELECT dp.*, a.kode_alat, a.nama_alat, a.harga_sewa_per_hari
                      FROM detail_penyewaan dp
                      JOIN alat_camping a ON dp.id_alat = a.id_alat
                      WHERE dp.id_sewa = ?`;

    db.query(sqlItems, [idSewa], (errItem, itemRes) => {
      if (errItem) return res.status(500).json({ message: 'Internal Server Error', error: errItem.message });

      db.query('SELECT * FROM pembayaran WHERE id_sewa = ?', [idSewa], (errBayar, bayarRes) => {
        if (errBayar) return res.status(500).json({ message: 'Internal Server Error', error: errBayar.message });

        res.json({
          ...headerRes[0],
          detail_item: itemRes,
          riwayat_pembayaran: bayarRes
        });
      });
    });
  });
};

exports.getDetailBySewa = (req, res) => {
  const sql = `SELECT dp.*, a.kode_alat, a.nama_alat
               FROM detail_penyewaan dp
               JOIN alat_camping a ON dp.id_alat = a.id_alat
               WHERE dp.id_sewa = ?`;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.getPembayaranBySewa = (req, res) => {
  db.query('SELECT * FROM pembayaran WHERE id_sewa = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    res.json(results);
  });
};

exports.create = (req, res) => {
  const { id_pelanggan, tanggal_sewa, tanggal_kembali_rencana, total_biaya, status_sewa, items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Daftar items alat yang disewa wajib diisi' });
  }

  const sqlHeader = `INSERT INTO penyewaan (id_pelanggan, tanggal_sewa, tanggal_kembali_rencana, total_biaya, status_sewa)
                     VALUES (?, ?, ?, ?, ?)`;

  db.query(sqlHeader, [id_pelanggan, tanggal_sewa, tanggal_kembali_rencana, total_biaya || 0, status_sewa || 'Disewa'], (err, result) => {
    if (err) return res.status(500).json({ message: 'Gagal membuat transaksi penyewaan', error: err.message });

    const newIdSewa = result.insertId;
    const itemValues = items.map((item) => [
      newIdSewa,
      item.id_alat,
      item.jumlah || 1,
      item.subtotal,
      item.catatan || null
    ]);

    const sqlDetail = 'INSERT INTO detail_penyewaan (id_sewa, id_alat, jumlah, subtotal, catatan) VALUES ?';
    db.query(sqlDetail, [itemValues], (errDetail) => {
      if (errDetail) return res.status(500).json({ message: 'Gagal menyimpan detail item sewa', error: errDetail.message });
      res.status(201).json({ message: 'Transaksi penyewaan berhasil dibuat', id_sewa: newIdSewa });
    });
  });
};

exports.update = (req, res) => {
  const { tanggal_kembali_rencana, tanggal_kembali_aktual, total_biaya, status_sewa } = req.body;
  const sql = `UPDATE penyewaan
               SET tanggal_kembali_rencana = ?, tanggal_kembali_aktual = ?, total_biaya = ?, status_sewa = ?
               WHERE id_sewa = ?`;
  db.query(sql, [tanggal_kembali_rencana, tanggal_kembali_aktual || null, total_biaya, status_sewa, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaksi penyewaan tidak ditemukan' });
    res.json({ message: 'Transaksi penyewaan berhasil diperbarui' });
  });
};

exports.remove = (req, res) => {
  db.query('DELETE FROM penyewaan WHERE id_sewa = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Internal Server Error', error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaksi penyewaan tidak ditemukan' });
    res.json({ message: 'Transaksi penyewaan berhasil dihapus' });
  });
};