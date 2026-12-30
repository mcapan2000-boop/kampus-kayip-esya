// Ana sayfa: son üç açık ilan ve ilan sayıları.
async function anasayfayiYukle() {
  try {
    const [ilanlar, ozet] = await Promise.all([Api.ilanlar({ durum: 'acik', sinir: 3 }), Api.ozet()]);
    document.querySelector('#son-ilanlar').innerHTML = IlanEtiketi.liste(ilanlar)
      || '<p class="bos">Şu an açık ilan yok.</p>';
    document.querySelector('#ozet').textContent =
      `Şu an ${ozet.kayip} kayıp ve ${ozet.bulundu} bulunmuş eşya ilanı açık. ${ozet.teslim} eşya sahibine ulaştı.`;
  } catch (hata) {
    Uyari.goster('#uyari', hata.message);
  }
}

anasayfayiYukle();
