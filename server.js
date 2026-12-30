// Sunucunun başlangıç dosyası: veritabanını hazırlar, sonra istekleri dinler.
const http = require('http');
const { veritabaniniHazirla } = require('./src/veritabani');
const { istegiYonlendir } = require('./src/yonlendirici');

const PORT = process.env.PORT || 3000;

veritabaniniHazirla()
  .then(() => {
    const sunucu = http.createServer(istegiYonlendir);
    sunucu.on('error', (hata) => {
      const mesaj = hata.code === 'EADDRINUSE' ? `${PORT} numaralı port başka bir programda açık.` : hata.message;
      console.error('Sunucu başlatılamadı:', mesaj);
      process.exit(1);
    });
    sunucu.listen(PORT, () => {
      console.log(`Site hazır: http://localhost:${PORT}`);
    });
  })
  .catch((hata) => {
    console.error('Veritabanı açılamadı:', hata.message);
    process.exit(1);
  });
