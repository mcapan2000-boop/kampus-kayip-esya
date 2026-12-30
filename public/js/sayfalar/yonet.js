// İlan sahibinin sayfası: mesajları okuma, düzenleme, teslim edildi yapma ve silme.
const girisFormu = document.querySelector('#giris');
const panel = document.querySelector('#panel');
const teslimDugmesi = document.querySelector('#teslim');
let acikIlan = null;
let kod = '';

function mesajHtml(m) {
  return `
    <li>
      <strong>${guvenli(m.ad_soyad)}</strong> <span class="iletisim">${guvenli(m.iletisim)}</span>
      <p>${guvenli(m.mesaj)}</p>
    </li>`;
}

function paneliDoldur(ilan) {
  acikIlan = ilan;
  new IlanEtiketi(ilan).yerlestir('#etiket');
  teslimDugmesi.textContent = ilan.durum === 'teslim' ? 'İlanı yeniden aç' : 'Teslim edildi yap';
  new IlanFormu({
    ilan,
    dugmeYazisi: 'Değişiklikleri kaydet',
    gonderilince: async (veri) => {
      paneliDoldur(await Api.ilanGuncelle(ilan.id, veri, kod));
      Uyari.goster('#uyari', 'İlan güncellendi.', 'success');
      window.scrollTo({ top: 0 });
    },
  }).yerlestir('#form');
}

girisFormu.addEventListener('submit', async (olay) => {
  olay.preventDefault();
  const id = Number(girisFormu.numara.value);
  kod = girisFormu.kod.value.trim();
  if (!Number.isInteger(id) || id < 1 || !kod) {
    return Uyari.goster('#uyari', 'İlan numarasını ve yönetim kodunu yaz.');
  }
  await dugmeyiBeklet(girisFormu.querySelector('[type=submit]'), async () => {
    try {
      // Kod yanlışsa bu istek 403 döner ve panel açılmaz.
      const mesajlar = await Api.mesajlar(id, kod);
      paneliDoldur(await Api.ilan(id, kod));
      document.querySelector('#mesaj-sayisi').textContent = mesajlar.length;
      document.querySelector('#mesajlar').innerHTML = mesajlar.map(mesajHtml).join('')
        || '<li>Henüz mesaj yok.</li>';
      Uyari.temizle('#uyari');
      girisFormu.hidden = true;
      panel.hidden = false;
    } catch (hata) {
      Uyari.goster('#uyari', hata.message);
    }
  });
});

teslimDugmesi.addEventListener('click', () => dugmeyiBeklet(teslimDugmesi, async () => {
  try {
    const yeniDurum = acikIlan.durum === 'teslim' ? 'acik' : 'teslim';
    paneliDoldur(await Api.durumDegistir(acikIlan.id, yeniDurum, kod));
    Uyari.goster('#uyari', yeniDurum === 'teslim'
      ? 'İlan teslim edildi olarak işaretlendi.' : 'İlan yeniden açıldı.', 'success');
  } catch (hata) {
    Uyari.goster('#uyari', hata.message);
  }
}));

document.querySelector('#sil-onayla').addEventListener('click', async () => {
  bootstrap.Modal.getInstance('#sil-penceresi').hide();
  try {
    await Api.ilanSil(acikIlan.id, kod);
    panel.hidden = true;
    girisFormu.reset();
    girisFormu.hidden = false;
    Uyari.goster('#uyari', 'İlan ve mesajları silindi.', 'success');
  } catch (hata) {
    Uyari.goster('#uyari', hata.message);
  }
});
