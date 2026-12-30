// Her sayfada aynı olan üst menü ve alt bilgi.
class UstMenu extends Bilesen {
  static BAGLANTILAR = [
    ['ilanlar.html', 'İlanlar'],
    ['yonet.html', 'İlanımı yönet'],
    ['hakkinda.html', 'Nasıl çalışır?'],
  ];

  html() {
    const sayfa = window.location.pathname.split('/').pop();
    const baglantilar = UstMenu.BAGLANTILAR.map(([adres, ad]) => `
      <li class="nav-item">
        <a class="nav-link" href="/${adres}" ${sayfa === adres ? 'aria-current="page"' : ''}>${ad}</a>
      </li>`).join('');
    return `
      <a class="atla" href="#icerik">İçeriğe geç</a>
      <nav class="navbar navbar-expand-md" aria-label="Ana menü">
        <div class="container">
          <a class="navbar-brand" href="/index.html"><span class="marka-delik"></span>Kampüs Kayıp Eşya</a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"
                  aria-controls="menu" aria-expanded="false" aria-label="Menüyü aç"><span class="navbar-toggler-icon"></span></button>
          <div class="collapse navbar-collapse" id="menu">
            <ul class="navbar-nav ms-auto align-items-md-center">
              ${baglantilar}
              <li class="nav-item ms-md-3"><a class="btn btn-vurgu" href="/ilan-ver.html">İlan ver</a></li>
            </ul>
          </div>
        </div>
      </nav>`;
  }
}

class AltBilgi extends Bilesen {
  html() {
    return `
      <div class="container d-flex flex-column flex-md-row justify-content-between gap-2">
        <span>Muhammet Emin Çapan, 23040301106</span>
        <span>Web Tasarımı ve Programlama (BLM301) final projesi</span>
      </div>`;
  }
}

new UstMenu().yerlestir('#ust-menu');
new AltBilgi().yerlestir('#alt-bilgi');
