// Yeni ilan: form gönderilince ilan numarası ve yönetim kodu gösterilir.
new IlanFormu({
  dugmeYazisi: 'İlanı yayınla',
  gonderilince: async (veri) => {
    const { id, kod } = await Api.ilanEkle(veri);
    document.querySelector('#form-bolumu').hidden = true;
    document.querySelector('#yeni-numara').textContent = numaraYaz(id);
    document.querySelector('#yeni-kod').textContent = kod;
    document.querySelector('#ilana-git').href = `detay.html?id=${id}`;
    const sonuc = document.querySelector('#sonuc');
    sonuc.hidden = false;
    sonuc.focus();
  },
}).yerlestir('#form');

document.querySelector('#kopyala').addEventListener('click', async (olay) => {
  const numara = document.querySelector('#yeni-numara').textContent;
  const kod = document.querySelector('#yeni-kod').textContent;
  try {
    await navigator.clipboard.writeText(`İlan no: ${numara}, yönetim kodu: ${kod}`);
    olay.target.textContent = 'Kopyalandı';
  } catch {
    olay.target.textContent = 'Kopyalanamadı, elle not al';
  }
});
