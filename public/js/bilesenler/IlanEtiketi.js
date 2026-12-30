// Bir ilanı bagaj etiketi biçiminde gösteren kart.
class IlanEtiketi extends Bilesen {
  static TUR_ADLARI = { kayip: 'Kayıp', bulundu: 'Bulundu' };

  constructor(ilan) {
    super();
    this.ilan = ilan;
  }

  html() {
    const { id, tur, baslik, kategori, konum, tarih, durum } = this.ilan;
    const sinif = durum === 'teslim' ? 'teslim' : tur;
    const etiket = durum === 'teslim' ? 'Teslim edildi' : IlanEtiketi.TUR_ADLARI[tur];
    return `
      <article class="etiket etiket-${sinif}">
        <div class="etiket-kagit">
          <div class="etiket-ust"><span>${etiket}</span><span>No ${numaraYaz(id)}</span></div>
          <h3><a class="stretched-link" href="detay.html?id=${id}">${guvenli(baslik)}</a></h3>
          <dl>
            <div><dt>Yer</dt><dd>${konum ? guvenli(konum) : 'Gizli tutuluyor'}</dd></div>
            <div><dt>Tarih</dt><dd>${tarihYaz(tarih)}</dd></div>
            <div><dt>Kategori</dt><dd>${guvenli(kategori)}</dd></div>
          </dl>
        </div>
      </article>`;
  }

  static liste(ilanlar) {
    return ilanlar.map((ilan) => new IlanEtiketi(ilan).html()).join('');
  }
}
