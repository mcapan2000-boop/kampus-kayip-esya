// Veritabanı boşken eklenen örnek kayıtlar. Kişiler ve eşyalar uydurmadır.
module.exports = [
  { tur: 'kayip', baslik: 'Gri kumaş kalemlik', kategori: 'Diğer', konum: 'Zemin kat amfi', gunOnce: 9, kod: 'ORNEK222', durum: 'teslim',
    aciklama: 'Fermuarında kırmızı ip bağlı. İçinde üç kalem ve bir cetvel vardı.', ad_soyad: 'Selin Aksoy', iletisim: '' },
  { tur: 'bulundu', baslik: 'Lacivert atkı', kategori: 'Giyim', konum: 'Servis durağı', gunOnce: 7, kod: 'ORNEK333',
    aciklama: 'Yün atkı. Ucundaki etikette ne yazdığını söyleyen kişiye verilecek.', ad_soyad: 'Kerem Usta', iletisim: '0500 000 00 01' },
  { tur: 'bulundu', baslik: 'Üç anahtarlı halka', kategori: 'Anahtar', konum: 'Kantin girişi', gunOnce: 5, kod: 'ORNEK444',
    aciklama: 'Halkada ahşap bir süs var. Süsün üzerindeki harfi söyleyen kişiye teslim edilecek.', ad_soyad: 'Derya Onat', iletisim: '' },
  { tur: 'kayip', baslik: 'Kablosuz kulaklık kutusu', kategori: 'Elektronik', konum: 'Kütüphane 2. kat', gunOnce: 4, kod: 'ORNEK555',
    aciklama: 'Beyaz kutu, kapağında ince bir çizik var. Cam kenarındaki masalardan birinde kalmış olabilir.', ad_soyad: 'Mert Kaplan', iletisim: '' },
  { tur: 'kayip', baslik: 'Kareli ciltli defter', kategori: 'Kitap ve defter', konum: 'Bilgisayar laboratuvarı', gunOnce: 2, kod: 'ORNEK666',
    aciklama: 'Kapağı yeşil, ilk sayfalarda veri yapıları ders notları var. Final haftası için çok gerekli.', ad_soyad: 'İrem Şahin', iletisim: '' },
  { tur: 'bulundu', baslik: 'Siyah sırt çantası', kategori: 'Çanta', konum: 'Kütüphane girişi', gunOnce: 1, kod: 'DENEME24',
    aciklama: 'Orta boy, iki gözlü çanta. İçindekileri ve nerede kaybettiğini söyleyen kişiye verilecek.', ad_soyad: 'Ömer Yalın', iletisim: '0500 000 00 02',
    mesaj: { ad_soyad: 'Ceren Tunç', iletisim: 'ceren@ornek.com', mesaj: 'Çantamı dün kütüphane girişinde unuttum. Ön gözde mavi bir şemsiye ve hesap makinesi olmalı.' } },
];
