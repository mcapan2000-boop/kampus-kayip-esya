// İlanlar sayfası: arama ve filtreleme. Filtreler adres çubuğunda da saklanır.
const filtreFormu = document.querySelector('#filtre');
const liste = document.querySelector('#liste');
let sonIstek = 0;

filtreFormu.kategori.insertAdjacentHTML('beforeend',
  IlanFormu.KATEGORILER.map((k) => `<option>${k}</option>`).join(''));

for (const [ad, deger] of new URLSearchParams(window.location.search)) {
  if (filtreFormu[ad]) filtreFormu[ad].value = deger;
}

async function listele() {
  const istekNo = ++sonIstek;
  const filtre = Object.fromEntries([...new FormData(filtreFormu)].filter(([, deger]) => deger.trim()));
  history.replaceState(null, '', `?${new URLSearchParams(filtre)}`);
  try {
    const ilanlar = await Api.ilanlar(filtre);
    // Daha yeni bir arama başladıysa eski sonucu ekrana basma.
    if (istekNo !== sonIstek) return;
    Uyari.temizle('#uyari');
    document.querySelector('#sonuc-sayisi').textContent = `${ilanlar.length} ilan`;
    liste.innerHTML = IlanEtiketi.liste(ilanlar)
      || '<p class="bos">Bu aramaya uyan ilan yok. Filtreleri azaltmayı dene ya da <a href="ilan-ver.html">yeni ilan ver</a>.</p>';
  } catch (hata) {
    Uyari.goster('#uyari', hata.message);
  }
}

filtreFormu.addEventListener('input', listele);
filtreFormu.addEventListener('submit', (olay) => { olay.preventDefault(); listele(); });
filtreFormu.addEventListener('reset', () => setTimeout(listele));
listele();
