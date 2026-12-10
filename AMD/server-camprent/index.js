const express = require('express');
const pelangganRouter = require('./router/pelangganRouter');
const alatRouter = require('./router/alatRouter');
const penyewaanRouter = require('./router/penyewaanRouter');
const detailPenyewaanRouter = require('./router/detailPenyewaanRouter');
const pembayaranRouter = require('./router/pembayaranRouter');

const app = express();
const PORT = 3000;

app.use(express.json());

// Registrasi seluruh router
app.use('/pelanggan', pelangganRouter);
app.use('/alat', alatRouter);
app.use('/penyewaan', penyewaanRouter);
app.use('/detail-penyewaan', detailPenyewaanRouter);
app.use('/pembayaran', pembayaranRouter);

app.get('/', (req, res) => {
  res.json({
    message: 'REST API Sistem Penyewaan Alat Camping (db_camprent2) berjalan normal',
    endpoints: ['/pelanggan', '/alat', '/penyewaan', '/detail-penyewaan', '/pembayaran']
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});