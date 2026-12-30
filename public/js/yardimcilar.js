// Birden çok sayfada kullanılan küçük fonksiyonlar.

// Kullanıcının yazdığı metni HTML'e koymadan önce zararsız hale getirir (XSS önlemi).
function guvenli(metin) {
  const kutu = document.createElement('div');
  kutu.textContent = metin ?? '';
  return kutu.innerHTML.replace(/"/g, '&quot;');
}

function tarihYaz(tarih) {
  return new Date(`${tarih}T00:00:00`).toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

function numaraYaz(id) {
  return String(id).padStart(4, '0');
}

function adresDegeri(ad) {
  return new URLSearchParams(window.location.search).get(ad);
}

// Hatalı alanların altına sunucudan veya tarayıcıdan gelen açıklamayı yazar.
function alanHatalariniGoster(form, hatalar = {}) {
  for (const alan of form.querySelectorAll('[name]')) {
    const hata = hatalar[alan.name];
    alan.classList.toggle('is-invalid', Boolean(hata));
    alan.setAttribute('aria-invalid', Boolean(hata));
    const kutu = form.querySelector(`[data-hata="${alan.name}"]`);
    if (kutu) kutu.textContent = hata || '';
  }
  form.querySelector('.is-invalid')?.focus();
}

// İşlem sürerken düğmeyi kapatır; böylece form iki kez gönderilemez.
async function dugmeyiBeklet(dugme, islem) {
  dugme.disabled = true;
  try {
    return await islem();
  } finally {
    dugme.disabled = false;
  }
}
