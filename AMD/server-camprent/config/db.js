const mysql = require('mysql');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // Sesuaikan dengan password MySQL XAMPP
  database: 'db_camprent'
});

db.connect((err) => {
  if (err) {
    console.error('Koneksi database gagal:', err.message);
  } else {
    console.log('Berhasil terhubung ke MySQL (db_camprent)');
  }
});

module.exports = db;