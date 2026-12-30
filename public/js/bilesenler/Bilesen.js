// Bütün bileşenlerin ortak sınıfı. Alt sınıflar yalnızca html() fonksiyonunu yazar.
class Bilesen {
  html() { return ''; }

  yerlestir(secici) {
    const hedef = document.querySelector(secici);
    hedef.innerHTML = this.html();
    return hedef;
  }
}
