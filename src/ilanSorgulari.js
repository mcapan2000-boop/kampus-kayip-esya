// Bütün SQL sorguları bu dosyadadır. Değerler ? ile verilir (SQL injection önlemi).
const { calistir, hepsiniGetir, biriniGetir } = require('./veritabani');

// Kod özeti ve arama metni tarayıcıya gönderilmez.
const ALANLAR = 'id, tur, baslik, kategori, konum, tarih, aciklama, ad_soyad, iletisim, durum, olusturma';

// SQLite'ın LIKE komutu İ, Ş, Ğ gibi harfleri küçültemez; bu yüzden metin önceden küçültülür.
function aramaMetni(ilan) {
  // Bulunan eşyanın yeri gizlidir; aramayla da öğrenilememesi için metne eklenmez.
  const konum = ilan.tur === 'bulundu' ? '' : ilan.konum;
  return `${ilan.baslik} ${konum} ${ilan.aciklama}`.toLocaleLowerCase('tr');
}

function ilanlariListele({ tur, kategori, durum, ara, sinir }) {
  const kosullar = [];
  const degerler = [];
  if (tur) { kosullar.push('tur = ?'); degerler.push(tur); }
  if (kategori) { kosullar.push('kategori = ?'); degerler.push(kategori); }
  if (durum) { kosullar.push('durum = ?'); degerler.push(durum); }
  if (ara) { kosullar.push('instr(arama_metni, ?) > 0'); degerler.push(ara.toLocaleLowerCase('tr')); }

  const nerede = kosullar.length ? `WHERE ${kosullar.join(' AND ')}` : '';
  const enFazla = Number(sinir);
  degerler.push(enFazla > 0 && enFazla < 60 ? Math.floor(enFazla) : 60);
  return hepsiniGetir(
    `SELECT ${ALANLAR} FROM ilanlar ${nerede} ORDER BY tarih DESC, id DESC LIMIT ?`,
    degerler
  );
}

function ilanGetir(id) {
  return biriniGetir(`SELECT ${ALANLAR} FROM ilanlar WHERE id = ?`, [id]);
}

function kodDogruMu(id, kodOzeti) {
  return biriniGetir('SELECT id FROM ilanlar WHERE id = ? AND kod_ozeti = ?', [id, kodOzeti]);
}

async function ilanEkle(ilan, kodOzeti) {
  const sonuc = await calistir(
    `INSERT INTO ilanlar (tur, baslik, kategori, konum, tarih, aciklama, ad_soyad, iletisim, arama_metni, kod_ozeti)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [ilan.tur, ilan.baslik, ilan.kategori, ilan.konum, ilan.tarih,
      ilan.aciklama, ilan.ad_soyad, ilan.iletisim, aramaMetni(ilan), kodOzeti]
  );
  return sonuc.id;
}

function ilanGuncelle(id, ilan) {
  return calistir(
    `UPDATE ilanlar
     SET tur = ?, baslik = ?, kategori = ?, konum = ?, tarih = ?,
         aciklama = ?, ad_soyad = ?, iletisim = ?, arama_metni = ?
     WHERE id = ?`,
    [ilan.tur, ilan.baslik, ilan.kategori, ilan.konum, ilan.tarih,
      ilan.aciklama, ilan.ad_soyad, ilan.iletisim, aramaMetni(ilan), id]
  );
}

function durumDegistir(id, durum) {
  return calistir('UPDATE ilanlar SET durum = ? WHERE id = ?', [durum, id]);
}

function ilanSil(id) {
  return calistir('DELETE FROM ilanlar WHERE id = ?', [id]);
}

function mesajEkle(ilanId, { ad_soyad, iletisim, mesaj }) {
  return calistir(
    'INSERT INTO mesajlar (ilan_id, ad_soyad, iletisim, mesaj) VALUES (?, ?, ?, ?)',
    [ilanId, ad_soyad, iletisim, mesaj]
  );
}

function mesajlariGetir(ilanId) {
  return hepsiniGetir(
    `SELECT mesajlar.id, mesajlar.ad_soyad, mesajlar.iletisim, mesajlar.mesaj,
            mesajlar.olusturma, ilanlar.baslik AS ilan_basligi
     FROM mesajlar
     INNER JOIN ilanlar ON ilanlar.id = mesajlar.ilan_id
     WHERE mesajlar.ilan_id = ?
     ORDER BY mesajlar.id DESC`,
    [ilanId]
  );
}

function ozetGetir() {
  return biriniGetir(
    `SELECT COUNT(CASE WHEN durum = 'acik' AND tur = 'kayip' THEN 1 END)   AS kayip,
            COUNT(CASE WHEN durum = 'acik' AND tur = 'bulundu' THEN 1 END) AS bulundu,
            COUNT(CASE WHEN durum = 'teslim' THEN 1 END)                   AS teslim
     FROM ilanlar`
  );
}

module.exports = {
  ilanlariListele, ilanGetir, kodDogruMu, ilanEkle, ilanGuncelle,
  durumDegistir, ilanSil, mesajEkle, mesajlariGetir, ozetGetir,
};
