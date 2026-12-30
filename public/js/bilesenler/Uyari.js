// Başarı, hata ve bilgi mesajları için Bootstrap alert bileşeni.
class Uyari extends Bilesen {
  constructor(mesaj, tur = 'danger') {
    super();
    this.mesaj = mesaj;
    this.tur = tur;
  }

  html() {
    const rol = this.tur === 'danger' ? 'alert' : 'status';
    return `<div class="alert alert-${this.tur}" role="${rol}">${guvenli(this.mesaj)}</div>`;
  }

  static goster(secici, mesaj, tur) { new Uyari(mesaj, tur).yerlestir(secici); }
  static temizle(secici) { document.querySelector(secici).innerHTML = ''; }
}
