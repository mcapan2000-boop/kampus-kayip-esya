// İlan sahibine verilen yönetim kodunu üretir ve doğrulamak için özetini alır.
const crypto = require('crypto');

// Birbirine karışan karakterler (0-O, 1-I gibi) bilerek yok.
const KARAKTERLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function kodUret() {
  let kod = '';
  for (let i = 0; i < 8; i++) kod += KARAKTERLER[crypto.randomInt(KARAKTERLER.length)];
  return kod;
}

// Veritabanında kodun kendisi değil, SHA-256 özeti saklanır.
function kodunOzeti(kod) {
  return crypto.createHash('sha256').update(String(kod).trim().toUpperCase()).digest('hex');
}

module.exports = { kodUret, kodunOzeti };
