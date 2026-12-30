// Sunucuyla bütün iletişim bu sınıftan geçer.
class ApiHatasi extends Error {
  constructor(mesaj, alanlar) {
    super(mesaj);
    this.alanlar = alanlar;
  }
}

class Api {
  static async istek(adres, { yontem = 'GET', veri, kod } = {}) {
    const ayarlar = { method: yontem, headers: {} };
    if (veri) {
      ayarlar.headers['Content-Type'] = 'application/json';
      ayarlar.body = JSON.stringify(veri);
    }
    if (kod) ayarlar.headers['X-Yonetim-Kodu'] = encodeURIComponent(kod);

    let yanit;
    try {
      yanit = await fetch(`/api/${adres}`, ayarlar);
    } catch {
      throw new ApiHatasi('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.');
    }
    const sonuc = await yanit.json().catch(() => null);
    if (!yanit.ok || sonuc === null) {
      throw new ApiHatasi(sonuc?.hata || 'Beklenmeyen bir sorun oluştu.', sonuc?.alanlar);
    }
    return sonuc;
  }

  static ozet() { return Api.istek('ozet'); }
  static ilanlar(filtre = {}) { return Api.istek(`ilanlar?${new URLSearchParams(filtre)}`); }
  static ilan(id, kod) { return Api.istek(`ilanlar/${encodeURIComponent(id)}`, { kod }); }
  static ilanEkle(veri) { return Api.istek('ilanlar', { yontem: 'POST', veri }); }
  static ilanGuncelle(id, veri, kod) { return Api.istek(`ilanlar/${id}`, { yontem: 'PUT', veri, kod }); }
  static durumDegistir(id, durum, kod) {
    return Api.istek(`ilanlar/${id}/durum`, { yontem: 'PUT', veri: { durum }, kod });
  }
  static ilanSil(id, kod) { return Api.istek(`ilanlar/${id}`, { yontem: 'DELETE', kod }); }
  static mesajGonder(id, veri) { return Api.istek(`ilanlar/${id}/mesajlar`, { yontem: 'POST', veri }); }
  static mesajlar(id, kod) { return Api.istek(`ilanlar/${encodeURIComponent(id)}/mesajlar`, { kod }); }
}
