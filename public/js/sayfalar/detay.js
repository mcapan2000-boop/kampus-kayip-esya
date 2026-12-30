// İlan ayrıntısı ve ilan sahibine mesaj gönderme formu.
const ilanId = adresDegeri('id');
const mesajFormu = document.querySelector('#mesaj-formu');

function ilaniGoster(ilan) {
  document.title = `${ilan.baslik} | Kampüs Kayıp Eşya`;
  new IlanEtiketi(ilan).yerlestir('#etiket');
  document.querySelector('#baslik').textContent = ilan.baslik;
  document.querySelector('#aciklama').textContent = ilan.aciklama;
  document.querySelector('#veren').textContent = `İlanı veren: ${ilan.ad_soyad}`;
  if (ilan.iletisim) {
    document.querySelector('#iletisim-bilgisi').textContent = ilan.iletisim;
    document.querySelector('#iletisim-satiri').hidden = false;
  }
  document.querySelector('#mesaj-basligi').textContent =
    ilan.tur === 'bulundu' ? 'Bu eşya senin mi?' : 'Bu eşyayı gördün mü?';
  document.querySelector('#mesaj-ipucu').textContent = ilan.tur === 'bulundu'
    ? 'Nerede kaybettiğini ve ilanda yazmayan bir ayrıntıyı anlat, böylece senin olduğu anlaşılsın.'
    : 'Nerede gördüğünü veya nereye bıraktığını yaz.';
  document.querySelector('#ilan').hidden = false;
  if (ilan.durum === 'teslim') {
    document.querySelector('#iletisim-satiri').hidden = true;
    document.querySelector('#mesaj-bolumu').innerHTML =
      new Uyari('Bu eşya sahibine teslim edildi. İlan mesaja kapalı.', 'success').html();
  }
}

mesajFormu.addEventListener('submit', async (olay) => {
  olay.preventDefault();
  await dugmeyiBeklet(mesajFormu.querySelector('[type=submit]'), async () => {
    try {
      await Api.mesajGonder(ilanId, Object.fromEntries(new FormData(mesajFormu)));
      document.querySelector('#mesaj-bolumu').innerHTML =
        new Uyari('Mesajın iletildi. İlan sahibi sana yazdığın iletişim bilgisinden ulaşacak.', 'success').html();
    } catch (hata) {
      Uyari.goster('#mesaj-uyari', hata.message);
      alanHatalariniGoster(mesajFormu, hata.alanlar);
    }
  });
});

if (!ilanId) {
  Uyari.goster('#uyari', 'İlan seçilmedi. İlanlar sayfasından bir ilan aç.');
} else {
  Api.ilan(ilanId).then(ilaniGoster).catch((hata) => Uyari.goster('#uyari', hata.message));
}
