// SQLite bağlantısı, tabloların oluşturulması ve örnek kayıtlar.
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { kodunOzeti } = require('./yonetimKodu');
const ornekIlanlar = require('./ornekIlanlar');

const dosyaYolu = path.join(__dirname, '..', 'veritabani', 'kampus.sqlite');
fs.mkdirSync(path.dirname(dosyaYolu), { recursive: true });

const db = new sqlite3.Database(dosyaYolu, (hata) => {
  if (hata) return console.error('Bağlantı hatası:', hata.message);
  console.log('SQLite bağlantısı kuruldu');
});

// db.run, db.all ve db.get geri çağırım (callback) ile çalışır.
// Bu üç yardımcı, async/await kullanabilmek için onları Promise'e çevirir.
function calistir(sql, degerler = []) {
  return new Promise((tamam, ret) => {
    db.run(sql, degerler, function (hata) {
      if (hata) return ret(hata);
      tamam({ id: this.lastID, etkilenen: this.changes });
    });
  });
}

function hepsiniGetir(sql, degerler = []) {
  return new Promise((tamam, ret) => {
    db.all(sql, degerler, (hata, satirlar) => (hata ? ret(hata) : tamam(satirlar)));
  });
}

function biriniGetir(sql, degerler = []) {
  return new Promise((tamam, ret) => {
    db.get(sql, degerler, (hata, satir) => (hata ? ret(hata) : tamam(satir)));
  });
}

const ILANLAR_TABLOSU = `
  CREATE TABLE IF NOT EXISTS ilanlar (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    tur         TEXT NOT NULL CHECK (tur IN ('kayip', 'bulundu')),
    baslik      TEXT NOT NULL,
    kategori    TEXT NOT NULL,
    konum       TEXT NOT NULL,
    tarih       TEXT NOT NULL,
    aciklama    TEXT NOT NULL,
    ad_soyad    TEXT NOT NULL,
    iletisim    TEXT NOT NULL DEFAULT '',
    durum       TEXT NOT NULL DEFAULT 'acik' CHECK (durum IN ('acik', 'teslim')),
    arama_metni TEXT NOT NULL,
    kod_ozeti   TEXT NOT NULL,
    olusturma   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`;

const MESAJLAR_TABLOSU = `
  CREATE TABLE IF NOT EXISTS mesajlar (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    ilan_id   INTEGER NOT NULL,
    ad_soyad  TEXT NOT NULL,
    iletisim  TEXT NOT NULL,
    mesaj     TEXT NOT NULL,
    olusturma TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ilan_id) REFERENCES ilanlar (id) ON DELETE CASCADE
  )`;

async function veritabaniniHazirla() {
  await calistir('PRAGMA foreign_keys = ON');
  await calistir(ILANLAR_TABLOSU);
  await calistir(MESAJLAR_TABLOSU);

  // Veritabanı boşsa site boş görünmesin diye örnek kayıtlar eklenir.
  const { adet } = await biriniGetir('SELECT COUNT(*) AS adet FROM ilanlar');
  if (adet === 0) await ornekleriEkle();
}

async function ornekleriEkle() {
  // Sorgu dosyası bu dosyayı kullandığı için burada, ihtiyaç anında çağrılır.
  const { ilanEkle, mesajEkle } = require('./ilanSorgulari');
  for (const { gunOnce, mesaj, kod, durum, ...ilan } of ornekIlanlar) {
    const gun = new Date(Date.now() - gunOnce * 24 * 60 * 60 * 1000);
    ilan.tarih = gun.toISOString().slice(0, 10);
    const id = await ilanEkle(ilan, kodunOzeti(kod));
    if (durum) await calistir('UPDATE ilanlar SET durum = ? WHERE id = ?', [durum, id]);
    if (mesaj) await mesajEkle(id, mesaj);
  }
}

module.exports = { calistir, hepsiniGetir, biriniGetir, veritabaniniHazirla };
