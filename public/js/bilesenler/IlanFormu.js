// İlan verme ve ilan düzenleme sayfalarının ortak formu.
class IlanFormu extends Bilesen {
  static KATEGORILER = ['Elektronik', 'Kart ve kimlik', 'Anahtar', 'Çanta', 'Giyim', 'Kitap ve defter', 'Diğer'];

  constructor({ ilan = {}, dugmeYazisi, gonderilince }) {
    super();
    this.ilan = ilan;
    this.dugmeYazisi = dugmeYazisi;
    this.gonderilince = gonderilince;
  }

  // Metin kutularını tek yerden üretir.
  alan(ad, baslik, ozellikler, ipucu = '') {
    return `
      <label class="form-label" for="${ad}">${baslik}</label>
      <input class="form-control" id="${ad}" name="${ad}" value="${guvenli(this.ilan[ad])}"
             aria-describedby="${ad}-hata" ${ozellikler}>
      ${ipucu && `<div class="form-text">${ipucu}</div>`}
      <div class="invalid-feedback" id="${ad}-hata" data-hata="${ad}"></div>`;
  }

  turSecenegi(deger, yazi) {
    const secili = (this.ilan.tur || adresDegeri('tur') || 'kayip') === deger ? 'checked' : '';
    return `
      <input type="radio" class="btn-check" name="tur" id="tur-${deger}" value="${deger}" ${secili}>
      <label class="btn btn-tur btn-tur-${deger}" for="tur-${deger}">${yazi}</label>`;
  }

  html() {
    const bugun = new Date().toLocaleDateString('sv-SE');
    const kategoriler = IlanFormu.KATEGORILER.map((k) => `
      <option ${this.ilan.kategori === k ? 'selected' : ''}>${k}</option>`).join('');
    return `
      <form novalidate>
        <fieldset class="tur-secimi mb-4">
          <legend class="form-label">Ne oldu?</legend>
          ${this.turSecenegi('kayip', 'Eşyamı kaybettim')}
          ${this.turSecenegi('bulundu', 'Bir eşya buldum')}
        </fieldset>
        <div class="row g-4">
          <div class="col-md-7">${this.alan('baslik', 'Eşya', 'maxlength="60" placeholder="Örneğin: Siyah şemsiye"')}</div>
          <div class="col-md-5">
            <label class="form-label" for="kategori">Kategori</label>
            <select class="form-select" id="kategori" name="kategori" aria-describedby="kategori-hata">
              <option value="">Seçin</option>${kategoriler}
            </select>
            <div class="invalid-feedback" id="kategori-hata" data-hata="kategori"></div>
          </div>
          <div class="col-md-7">${this.alan('konum', 'Kampüste neresi?', 'maxlength="60" placeholder="Örneğin: Kütüphane 2. kat"', '<span id="konum-ipucu"></span>')}</div>
          <div class="col-md-5">${this.alan('tarih', 'Tarih', `type="date" max="${bugun}"`)}</div>
          <div class="col-12">
            <label class="form-label" for="aciklama">Açıklama</label>
            <textarea class="form-control" id="aciklama" name="aciklama" rows="4" maxlength="500"
                      aria-describedby="aciklama-hata">${guvenli(this.ilan.aciklama)}</textarea>
            <div class="form-text">Eşyayı bulduysan şu an nerede durduğunu ve ayırt edici bir ayrıntıyı yazma.</div>
            <div class="invalid-feedback" id="aciklama-hata" data-hata="aciklama"></div>
          </div>
          <div class="col-md-7">${this.alan('ad_soyad', 'Adın soyadın', 'maxlength="60" autocomplete="name"', 'İlanda görünür.')}</div>
          <div class="col-md-5">${this.alan('iletisim', 'Telefon veya e-posta (isteğe bağlı)', 'maxlength="80"', 'Yazarsan ilanda herkes görür. Boş bırakırsan yalnızca siteden mesaj alırsın.')}</div>
        </div>
        <button class="btn btn-ana mt-4" type="submit">${this.dugmeYazisi}</button>
      </form>`;
  }

  // Bulunan eşyada yerin gizli kalacağını kullanıcıya söyler.
  static ipucunuGuncelle(form) {
    form.querySelector('#konum-ipucu').textContent = form.tur.value === 'bulundu'
      ? 'İlanda görünmez, yalnızca sen görürsün. Sahibine nerede kaybettiğini sor.'
      : 'İlanda görünür.';
  }

  // Sunucuya gitmeden önceki kontrol. Sunucu aynı kontrolleri yeniden yapar.
  static kontrolEt(veri) {
    const hatalar = {};
    const uzunluk = (ad, enAz) => {
      if (veri[ad].trim().length < enAz) hatalar[ad] = `En az ${enAz} karakter yazın.`;
    };
    uzunluk('baslik', 3);
    uzunluk('konum', 3);
    uzunluk('aciklama', 10);
    uzunluk('ad_soyad', 3);
    if (!veri.kategori) hatalar.kategori = 'Listeden bir kategori seçin.';
    if (!veri.tarih) hatalar.tarih = 'Geçerli bir tarih seçin.';
    return hatalar;
  }

  yerlestir(secici) {
    const form = super.yerlestir(secici).querySelector('form');
    IlanFormu.ipucunuGuncelle(form);
    form.addEventListener('change', () => IlanFormu.ipucunuGuncelle(form));
    form.addEventListener('submit', async (olay) => {
      olay.preventDefault();
      const veri = Object.fromEntries(new FormData(form));
      const hatalar = IlanFormu.kontrolEt(veri);
      alanHatalariniGoster(form, hatalar);
      if (Object.keys(hatalar).length) return;

      await dugmeyiBeklet(form.querySelector('[type=submit]'), async () => {
        try {
          await this.gonderilince(veri);
        } catch (hata) {
          Uyari.goster('#uyari', hata.message);
          alanHatalariniGoster(form, hata.alanlar);
        }
      });
    });
    return form;
  }
}
