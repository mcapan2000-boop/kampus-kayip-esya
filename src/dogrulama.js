// Sunucu tarafındaki form kontrolleri. Tarayıcıdaki kontrol atlansa bile burası çalışır.
const KATEGORILER = ['Elektronik', 'Kart ve kimlik', 'Anahtar', 'Çanta', 'Giyim', 'Kitap ve defter', 'Diğer'];

function metniTemizle(deger) {
  return typeof deger === 'string' ? deger.trim() : '';
}

function uzunlukHatasi(metin, enAz, enCok) {
  if (metin.length < enAz) return `En az ${enAz} karakter yazın.`;
  if (metin.length > enCok) return `En fazla ${enCok} karakter yazabilirsiniz.`;
  return null;
}

// Türkiye saatine göre bugünün tarihi: 2027-01-04 biçiminde.
function bugun() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
}

function tarihHatasi(tarih) {
  const gun = new Date(`${tarih}T00:00:00Z`);
  const gecerli = /^\d{4}-\d{2}-\d{2}$/.test(tarih)
    && !Number.isNaN(gun.getTime())
    && gun.toISOString().slice(0, 10) === tarih;
  if (!gecerli) return 'Geçerli bir tarih seçin.';
  if (tarih > bugun()) return 'Tarih bugünden ileri olamaz.';
  return null;
}

function iletisimHatasi(iletisim) {
  const eposta = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(iletisim);
  const telefon = /^[+\d][\d\s()-]{9,18}$/.test(iletisim);
  return (eposta || telefon) && iletisim.length <= 80 ? null : 'E-posta adresi veya telefon numarası yazın.';
}

// Boş olmayan hataları tek nesnede toplar: { baslik: '...', tarih: '...' }
function hatalariTopla(kontroller) {
  return Object.fromEntries(Object.entries(kontroller).filter(([, hata]) => hata));
}

function ilanDogrula(govde) {
  const ilan = {};
  for (const alan of ['tur', 'baslik', 'kategori', 'konum', 'tarih', 'aciklama', 'ad_soyad', 'iletisim']) {
    ilan[alan] = metniTemizle(govde[alan]);
  }
  const hatalar = hatalariTopla({
    tur: ['kayip', 'bulundu'].includes(ilan.tur) ? null : 'İlan türünü seçin.',
    baslik: uzunlukHatasi(ilan.baslik, 3, 60),
    kategori: KATEGORILER.includes(ilan.kategori) ? null : 'Listeden bir kategori seçin.',
    konum: uzunlukHatasi(ilan.konum, 3, 60),
    tarih: tarihHatasi(ilan.tarih),
    aciklama: uzunlukHatasi(ilan.aciklama, 10, 500),
    ad_soyad: uzunlukHatasi(ilan.ad_soyad, 3, 60),
    iletisim: ilan.iletisim ? iletisimHatasi(ilan.iletisim) : null, // isteğe bağlı
  });
  return { ilan, hatalar };
}

function mesajDogrula(govde) {
  const mesaj = {
    ad_soyad: metniTemizle(govde.ad_soyad),
    iletisim: metniTemizle(govde.iletisim),
    mesaj: metniTemizle(govde.mesaj),
  };
  const hatalar = hatalariTopla({
    ad_soyad: uzunlukHatasi(mesaj.ad_soyad, 3, 60),
    iletisim: iletisimHatasi(mesaj.iletisim),
    mesaj: uzunlukHatasi(mesaj.mesaj, 10, 500),
  });
  return { mesaj, hatalar };
}

module.exports = { ilanDogrula, mesajDogrula };
