// Gelen isteği adresine göre ya API fonksiyonuna ya da public klasöründeki dosyaya gönderir.
const fs = require('fs/promises');
const path = require('path');
const sorgular = require('./ilanSorgulari');
const { ilanDogrula, mesajDogrula } = require('./dogrulama');
const { kodUret, kodunOzeti } = require('./yonetimKodu');

const PUBLIC = path.join(__dirname, '..', 'public');
const DOSYA_TURLERI = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

// Kullanıcıya gösterilecek hatalar bu sınıfla fırlatılır; durum kodu yanıtta kullanılır.
class IstekHatasi extends Error {
  constructor(durumKodu, mesaj, alanlar) {
    super(mesaj);
    this.durumKodu = durumKodu;
    this.alanlar = alanlar;
  }
}

function jsonGonder(yanit, durumKodu, veri) {
  yanit.writeHead(durumKodu, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  yanit.end(JSON.stringify(veri));
}

async function govdeyiOku(istek) {
  const parcalar = [];
  let boyut = 0;
  for await (const parca of istek) {
    boyut += parca.length;
    if (boyut > 20000) throw new IstekHatasi(413, 'Gönderilen veri çok büyük.');
    parcalar.push(parca);
  }
  try {
    const govde = JSON.parse(Buffer.concat(parcalar).toString('utf8'));
    if (govde && typeof govde === 'object') return govde;
  } catch { /* aşağıdaki ortak hata verilir */ }
  throw new IstekHatasi(400, 'Gönderilen veri okunamadı.');
}

function alanlariKontrolEt(hatalar) {
  if (Object.keys(hatalar).length) {
    throw new IstekHatasi(422, 'Bazı alanlar hatalı. İşaretli alanları düzeltin.', hatalar);
  }
}

async function ilaniBul(id) {
  const ilan = await sorgular.ilanGetir(id);
  if (!ilan) throw new IstekHatasi(404, 'Bu numarada bir ilan yok. Silinmiş olabilir.');
  return ilan;
}

// Bulunan eşyanın yeri herkese gösterilmez, yoksa sahibi olmayan biri gidip alabilir.
function herkeseAcik(ilan) {
  return ilan.tur === 'bulundu' ? { ...ilan, konum: null } : ilan;
}

async function sahibiMi(istek, id) {
  const kod = istek.headers['x-yonetim-kodu'] || '';
  if (!(await sorgular.kodDogruMu(id, kodunOzeti(kod)))) {
    throw new IstekHatasi(403, 'İlan numarası veya yönetim kodu yanlış.');
  }
}

async function apiIstegi(istek, yanit, adres) {
  const [, , kaynak, idMetni, altKaynak] = adres.pathname.split('/');
  const yontem = istek.method;

  if (kaynak === 'ozet' && yontem === 'GET') {
    return jsonGonder(yanit, 200, await sorgular.ozetGetir());
  }
  if (kaynak !== 'ilanlar') throw new IstekHatasi(404, 'Böyle bir adres yok.');

  // /api/ilanlar
  if (!idMetni) {
    if (yontem === 'GET') {
      const ilanlar = await sorgular.ilanlariListele(Object.fromEntries(adres.searchParams));
      return jsonGonder(yanit, 200, ilanlar.map(herkeseAcik));
    }
    if (yontem === 'POST') {
      const { ilan, hatalar } = ilanDogrula(await govdeyiOku(istek));
      alanlariKontrolEt(hatalar);
      const kod = kodUret();
      const id = await sorgular.ilanEkle(ilan, kodunOzeti(kod));
      return jsonGonder(yanit, 201, { id, kod });
    }
    throw new IstekHatasi(405, 'Bu işlem desteklenmiyor.');
  }

  if (!/^\d{1,9}$/.test(idMetni)) throw new IstekHatasi(400, 'İlan numarası sayı olmalı.');
  const id = Number(idMetni);

  // /api/ilanlar/5/mesajlar
  if (altKaynak === 'mesajlar') {
    if (yontem === 'POST') {
      const ilan = await ilaniBul(id);
      if (ilan.durum === 'teslim') throw new IstekHatasi(409, 'Bu eşya teslim edildi, ilan mesaja kapalı.');
      const { mesaj, hatalar } = mesajDogrula(await govdeyiOku(istek));
      alanlariKontrolEt(hatalar);
      await sorgular.mesajEkle(id, mesaj);
      return jsonGonder(yanit, 201, { tamam: true });
    }
    if (yontem === 'GET') {
      await sahibiMi(istek, id);
      return jsonGonder(yanit, 200, await sorgular.mesajlariGetir(id));
    }
    throw new IstekHatasi(405, 'Bu işlem desteklenmiyor.');
  }

  // /api/ilanlar/5/durum
  if (altKaynak === 'durum' && yontem === 'PUT') {
    await sahibiMi(istek, id);
    const { durum } = await govdeyiOku(istek);
    if (!['acik', 'teslim'].includes(durum)) throw new IstekHatasi(422, 'Geçersiz durum.');
    await sorgular.durumDegistir(id, durum);
    return jsonGonder(yanit, 200, await ilaniBul(id));
  }
  if (altKaynak) throw new IstekHatasi(404, 'Böyle bir adres yok.');

  // /api/ilanlar/5
  if (yontem === 'GET') {
    const ilan = await ilaniBul(id);
    // Kod gönderildiyse ilan sahibi bakıyordur, yer bilgisi de verilir.
    if (!istek.headers['x-yonetim-kodu']) return jsonGonder(yanit, 200, herkeseAcik(ilan));
    await sahibiMi(istek, id);
    return jsonGonder(yanit, 200, ilan);
  }
  if (yontem === 'PUT') {
    await sahibiMi(istek, id);
    const { ilan, hatalar } = ilanDogrula(await govdeyiOku(istek));
    alanlariKontrolEt(hatalar);
    await sorgular.ilanGuncelle(id, ilan);
    return jsonGonder(yanit, 200, await ilaniBul(id));
  }
  if (yontem === 'DELETE') {
    await sahibiMi(istek, id);
    await sorgular.ilanSil(id);
    return jsonGonder(yanit, 200, { tamam: true });
  }
  throw new IstekHatasi(405, 'Bu işlem desteklenmiyor.');
}

async function dosyaGonder(yanit, adresYolu) {
  let istenen;
  try {
    istenen = decodeURIComponent(adresYolu);
  } catch {
    istenen = '/404.html';
  }
  if (istenen === '/') istenen = '/index.html';
  const dosya = path.join(PUBLIC, istenen);
  // ../ ile public klasörünün dışına çıkılmasını engeller.
  const guvenli = dosya.startsWith(PUBLIC + path.sep) && !istenen.includes('\0');
  try {
    if (!guvenli) throw new Error('Yasak yol');
    const icerik = await fs.readFile(dosya);
    yanit.writeHead(200, { 'Content-Type': DOSYA_TURLERI[path.extname(dosya)] || 'application/octet-stream' });
    yanit.end(icerik);
  } catch {
    yanit.writeHead(404, { 'Content-Type': DOSYA_TURLERI['.html'] });
    yanit.end(await fs.readFile(path.join(PUBLIC, '404.html')));
  }
}

async function istegiYonlendir(istek, yanit) {
  try {
    const adres = new URL(istek.url.replace(/^\/+/, '/'), 'http://localhost');
    if (adres.pathname.startsWith('/api/')) await apiIstegi(istek, yanit, adres);
    else await dosyaGonder(yanit, adres.pathname);
  } catch (hata) {
    if (hata instanceof IstekHatasi) {
      return jsonGonder(yanit, hata.durumKodu, { hata: hata.message, alanlar: hata.alanlar });
    }
    // Beklenmeyen hatanın ayrıntısı kullanıcıya değil, terminale yazılır.
    console.error(hata);
    if (!yanit.headersSent) jsonGonder(yanit, 500, { hata: 'Sunucuda bir sorun oluştu. Biraz sonra tekrar deneyin.' });
  }
}

module.exports = { istegiYonlendir };
