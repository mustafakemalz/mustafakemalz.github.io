// Derlemeden sonra dist/ içindeki Türkçe sayfalardan /en altına İngilizce kopyalar üretir.
// Metnin tek kaynağı Türkçe sayfalardır. Türkçe bir cümle değişir de burada karşılığı
// güncellenmezse derleme hata verir, yarım çevrilmiş sayfa yayına çıkmaz.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const COMMON = [
  ['>İş<', '>Work<'],
  ['>İletişim<', '>Contact<'],
];
const FOOT = [['>Ana sayfa<', '>Home<']];

const PAGES = {
  index: [
    ['Mustafa Kemal Göçer. Elektrik-elektronik mühendisi ve full-stack geliştirici, Adana.', 'Mustafa Kemal Göçer. Electrical and electronics engineer and full-stack developer in Adana, Turkey.'],
    ["Gündüz Elman Otomasyon'da sulama, taşkın uyarısı ve su yönetimi cihazları için <em>kart ve gömülü yazılım</em> geliştiriyorum.", 'By day I build <em>boards and firmware</em> at Elman Otomasyon, for irrigation, flood warning and water management devices.'],
    ['Devre<br>kartından', 'From<br>circuits'],
    ['>koda.<', '>to code.<'],
    ['Akşamları full-stack web ve masaüstü uygulamaları yapıyorum.', 'In the evenings I build full-stack web and desktop apps.'],
    ['Mustafa Kemal Göçer. Full-stack geliştirici ve elektronik mühendisi.', 'Mustafa Kemal Göçer. Full-stack developer and electronics engineer.'],
    ['Full-stack geliştirici ve elektronik mühendisi.', 'Full-stack developer and electronics engineer.'],
    ['Girişi atla ↓', 'Skip intro ↓'],
    ['>Gündüz<', '>Day<'],
    ['Ar-Ge yazılım ve otomasyon', 'R&amp;D software and automation'],
    ['>Gece<', '>Night<'],
    ['>Okul<', '>School<'],
    ['Çukurova Üniversitesi', 'Çukurova University'],
    ['Elektrik-Elektronik Mühendisliği', 'Electrical and Electronics Engineering'],
    ['</span>Durum<', '</span>Status<'],
    ['Freelance işe açık', 'Open to freelance work'],
    ['Web uygulaması, panel, site', 'Web apps, dashboards, websites'],
    ['>Kim<', '>Who<'],
    ["Adana'da Elman Otomasyon'da tarımsal sulama, taşkın erken uyarı ve dijital su yönetimi için donanım ve gömülü yazılım geliştiriyorum. Akşamları <em>full-stack web</em> ve masaüstü uygulamaları yapıyorum.", 'I develop hardware and firmware for irrigation, early flood warning and digital water management at Elman Otomasyon in Adana. In the evenings I build <em>full-stack web</em> and desktop apps.'],
    ['>Geçmiş<', '>Background<'],
    ['Front-end, Web3 arayüzleri', 'Front-end, Web3 interfaces'],
    ['Ar-Ge stajı, PCB tasarımı', 'R&amp;D internship, PCB design'],
    ['CS2 oyuncuları için FACEIT istatistik takibi ve yayına eklenen OBS overlay. Canlı kullanımda.', 'FACEIT stats for CS2 players, with an OBS overlay for streams. Live and in use.'],
    ["USB HID gamepad ve çevre birimleri için tuş atama ve yapılandırma. v0.1.0 GitHub'da.", 'Button mapping and configuration for USB HID gamepads and peripherals. v0.1.0 is on GitHub.'],
    ['>Masaüstü<', '>Desktop<'],
    ['Kick sohbetindeki yoğunluktan öne çıkan anları bulup dikey klip üretir.', 'Finds highlights from bursts in Kick chat and turns them into vertical clips.'],
    ['>Geliştiriliyor<', '>In progress<'],
    ["Elman'da kart test durumlarını Excel yerine aynı anda düzenlenen bir web tablosunda tutar.", 'Tracks board test status at Elman in a web table everyone edits at once, instead of Excel.'],
    ['>İş içi araç<', '>Internal tool<'],
    ['>Gerçek zamanlı<', '>Real time<'],
    ['Envanter Sistemi', 'Inventory System'],
    ['Bir müşteri için barkodlu stok ve envanter yönetim sistemi. İlk büyük freelance işim.', 'Barcode-based stock and inventory management for a client. My first big freelance job.'],
    ['>Müşteri işi<', '>Client work<'],
    ['>Barkod<', '>Barcode<'],
    ["Marvel's Spider-Man Remastered için Türkçe yama kurucusu. DLL enjekte etmez, oyunun kendi dil dosyalarıyla çalışır.", "Turkish language patch installer for Marvel's Spider-Man Remastered. No DLL injection, it works through the game's own language files."],
    ['>Oyun yaması<', '>Game patch<'],
    ["Evdeki ThinkCentre'da botlar, veritabanları ve 7/24 çalışan kişisel asistanım duruyor.", 'A ThinkCentre at home runs my bots, databases and a personal assistant around the clock.'],
    ['ESP32 ve Raspberry Pi ile sensörleri ağa bağlayıp deniyorum.', 'I put sensors on the network with ESP32 and Raspberry Pi and see what works.'],
    ['>Akıllı asistanlar<', '>Smart assistants<'],
    ['Kendi notlarım ve araçlarımla çalışan kişisel asistanlar yapıyorum.', 'I build personal assistants that work with my own notes and tools.'],
    ['>Akıllı ev<', '>Smart home<'],
    ['Evdeki cihazları tek bir yerden yöneten sistemler geliştiriyorum.', 'I build systems that control the devices at home from one place.'],
    ['Salon · Işıklar ve hareket sensörü', 'Living room · Lights and motion sensor'],
    ['Asistanım ve konuştuğu cihazlar', 'My assistant and the devices it talks to'],
    ['Bağlantı yok', 'Offline'],
    ['Çalışma süresi', 'Uptime'],
    ['>Sıcaklık<', '>Temperature<'],
    ['Diğer sayfalar', 'Other pages'],
    ['>Yaz<', '>Write<'],
    ['<span>Ad</span>', '<span>Name</span>'],
    ['>E-posta<', '>Email<'],
    ['>Proje<', '>Project<'],
    ['Gönder →', 'Send →'],
  ],
  setup: [
    ...FOOT,
    ['Kullandığım donanım ve araçlar.', 'The hardware and tools I use.'],
    ['>Ana PC<', '>Main PC<'],
    ['>İşlemci<', '>Processor<'],
    ['>Ekran kartı<', '>Graphics card<'],
    ['>Bellek<', '>Memory<'],
    ['>Monitör<', '>Monitor<'],
    ['>Mikrofon<', '>Microphone<'],
    ['>Makine<', '>Machine<'],
    ['>7/24<', '>24/7<'],
    ['>Bellek ve disk<', '>Memory and storage<'],
    ['>Masa<', '>Bench<'],
    ['>Kartlar<', '>Boards<'],
    ['>Gömülü<', '>Embedded<'],
    ['>Ölçüm<', '>Measurement<'],
    ['Osiloskop, lojik analizör, havya', 'Oscilloscope, logic analyzer, soldering iron'],
    ['>Yazılım<', '>Software<'],
    ['>Editör<', '>Editor<'],
  ],
  links: [
    ...FOOT,
    ['Muskz: GitHub, LinkedIn, Kick ve diğer bağlantılar.', 'Muskz: GitHub, LinkedIn, Kick and other links.'],
    ['>Kart<', '>Card<'],
    ['dijital kartvizit ↗', 'digital business card ↗'],
    ['>Mesaj<', '>Message<'],
    ['formdan yaz ↗', 'use the form ↗'],
  ],
  card: [
    ...FOOT,
    ['Kart — muskz.tech', 'Card — muskz.tech'],
    ['Mustafa Kemal Göçer: dijital kartvizit. QR kod ve kişilere ekle.', 'Mustafa Kemal Göçer: digital business card. QR code and add to contacts.'],
    ["Mustafa Kemal Göçer'in dijital kartviziti. Siyah zemin üstünde zümrüt yeşili devre yollarıyla bir kart; fareyle eğiliyor, tıklayınca arkasındaki QR koda dönüyor. Kişilere ekleme düğmesi ve bağlantılar altta.", 'Digital business card of Mustafa Kemal Göçer. A card with emerald circuit traces on black; it tilts with the mouse and flips to a QR code on click. Add-to-contacts button and links below.'],
    ['>Kart<', '>Card<'],
    ['aria-label="Kartı çevir"', 'aria-label="Flip the card"'],
    ['>Kartı çevir<', '>Flip the card<'],
    ['<em>Elektrik-Elektronik Mühendisi · Full-stack geliştirici</em>', '<em>Electrical and Electronics Engineer · Full-stack developer</em>'],
    ['Freelance işe açık', 'Open to freelance work'],
    ['>Kişilere ekle<', '>Add to contacts<'],
    ['>Tüm linkler<', '>All links<'],
    ['Kartın arkasında siteye giden QR kod var.', 'There is a QR code to this site on the back.'],
    ['muskz.tech QR kodu', 'muskz.tech QR code'],
    ['TITLE:Elektrik-Elektronik Mühendisi · Full-stack geliştirici', 'TITLE:Electrical and Electronics Engineer · Full-stack developer'],
    [';;;Türkiye', ';;;Turkey'],
    ['muskz.vcf indirildi. Açınca kişilere eklenir.', 'muskz.vcf downloaded. Open it to add the contact.'],
    ['Bu önizleme indirmeye izin vermiyor, muskz.tech üstünde çalışır.', 'Downloads are blocked in this preview. It works on muskz.tech.'],
  ],
  easteregg: [
    ['Buldun. Netleri bağla.', 'You found it. Connect the nets.'],
    ['>Çık<', '>Exit<'],
    ['>Buldun<', '>Found it<'],
    ['Netleri bağla oyunu"', 'Connect the nets game"'],
    ['<span>Kart <b', '<span>Board <b'],
    ['En iyi <b', 'Best <b'],
    ['<h2>Netleri bağla<', '<h2>Connect the nets<'],
    ["Aynı isimli iki pad'i bir yolla birleştir. Yollar birbirini kesemez. Bir pad'den sürüklemeye başla.", 'Join the two pads with the same name using a trace. Traces cannot cross. Start dragging from a pad.'],
    ['<span>Süre<', '<span>Time<'],
    ['<span>Hamle<', '<span>Moves<'],
    ['>Temizle<', '>Clear<'],
    ['>Sonraki kart<', '>Next board<'],
    ['musk@thinkcentre bağlantısı açık. Komutlar için <span class="em">help</span> yaz.', 'Connected to musk@thinkcentre. Type <span class="em">help</span> for commands.'],
    ['aria-label="Komut"', 'aria-label="Command"'],
    ['Bunu kimseye söyleme', 'Don\u2019t tell anyone'],
    ["'Bütün netler bağlı. '+s.toFixed(1)+' sn, '+moves+' hamle.'+(full?' Kartta boş yer kalmadı.':'')+(rec?' Yeni rekor.':'')", "'All nets connected. '+s.toFixed(1)+' s, '+moves+' moves.'+(full?' No empty space left on the board.':'')+(rec?' New record.':'')"],
    ["' Üç kart da bitti. Terminale \"cert\" yaz.'", "' All three boards done. Type \"cert\" in the terminal.'"],
    ["b?b+' sn'", "b?b+' s'"],
    ['whoami    kim olduğum\\nprojects  projeler\\nstack     kullandığım araçlar\\nhomelab   sunucunun şu anki durumu\\nnico      asistanım\\nplay      netleri bağla oyunu\\nuptime    bu oturum ne kadar açık\\nclear     ekranı temizle\\nexit      ana sayfaya dön', 'whoami    who I am\\nprojects  projects\\nstack     tools I use\\nhomelab   live server status\\nnico      my assistant\\nplay      connect the nets game\\nuptime    how long this session has been open\\nclear     clear the screen\\nexit      back to the home page'],
    ['Mustafa Kemal Göçer. Elektrik-elektronik mühendisi, full-stack geliştirici. Adana.', 'Mustafa Kemal Göçer. Electrical and electronics engineer, full-stack developer. Adana.'],
    ['Envanter Sistemi', 'Inventory System'],
    ["Nico, homelab\\'de çalışan asistanım ve kişisel panelim.\\nmuskzbot da Discord tarafında ona eşlik ediyor.", 'Nico is my assistant and personal dashboard, running on the homelab.\\nmuskzbot keeps it company on Discord.'],
    ['projeler/  notlar/  bitmemis_fikirler/', 'projects/  notes/  unfinished_ideas/'],
    ['Burası zaten en güzel klasör.', 'You are already in the best folder.'],
    ['Kahve makinesi bu ağa bağlı değil. Henüz.', 'The coffee machine is not on this network. Yet.'],
    ["'Hayır.'", "'No.'"],
    ["return d?d+'g '+h+'s':h?h+'s '+m+'dk':m+'dk';", "return d?d+'d '+h+'h':h?h+'h '+m+'m':m+'m';"],
    ['thinkcentre okunuyor...', 'reading thinkcentre...'],
    ["\\nısı      ", "\\ntemp     "],
    ['\\nservisler\\n', '\\nservices\\n'],
    ['Sunucuya şu an ulaşılamıyor.', 'The server is unreachable right now.'],
    ["'oturum '+Math.round((Date.now()-start)/1000)+' saniyedir açık'", "'session open for '+Math.round((Date.now()-start)/1000)+' seconds'"],
    ["'Kart '+(isNaN(i)?1:i)+' açıldı. Pad\\'den sürüklemeye başla.'", "'Board '+(isNaN(i)?1:i)+' opened. Start dragging from a pad.'"],
    ['bütün netler bağlı\\nkart 1: ', 'all nets connected\\nboard 1: '],
    ["' sn   kart 2: '", "' s   board 2: '"],
    ["' sn   kart 3: '", "' s   board 3: '"],
    ["' sn\\nBuraya kadar geldiysen bir mesaj bırak: muskz.tech/#iletisim'", "' s\\nIf you made it this far, leave a message: muskz.tech/en#iletisim'"],
    ['Önce üç kartın netlerini bağla. play yaz.', 'Connect the nets on all three boards first. Type play.'],
    [': komut bulunamadı. help yaz.', ': command not found. Type help.'],
    ["location.href='/'", "location.href='/en'"],
  ],
};

const LOCAL = ['setup', 'links', 'card', 'easteregg'];
const KEEP = /Göçer|göçer|Çukurova/g; // özel adlar çevrilmez
let failed = false;
mkdirSync('dist/en', { recursive: true });

for (const [name, dict] of Object.entries(PAGES)) {
  let h = readFileSync(`dist/${name}.html`, 'utf8');
  const menu = name === 'easteregg' ? [] : COMMON.filter(([tr]) => name !== 'card' || tr !== '>İletişim<');
  for (const [tr, en] of [...menu, ...dict]) {
    if (!h.includes(tr)) { console.error(`[en] ${name}: metin bulunamadı: ${tr.slice(0, 80)}`); failed = true; }
    h = h.replaceAll(tr, en);
  }
  const path = name === 'index' ? '' : `/${name}`;
  h = h
    .replace('<html lang="tr">', '<html lang="en">')
    .replace(/<a class="lang"[^>]*>EN<\/a>/, `<a class="lang" href="${path || '/'}" hreflang="tr" lang="tr" data-lang>TR</a>`)
    .replace(/(<link rel="canonical" href="https:\/\/muskz\.tech)[^"]*/, `$1/en${path}`)
    .replace(/(<meta property="og:url" content="https:\/\/muskz\.tech)[^"]*/, `$1/en${path}`);
  // Site içi bağlantılar /en altında kalsın (dil düğmesi hariç)
  h = h.replace(/<a (?!class="lang")([^>]*?)href="\/(#[a-z]+)?(setup|links|card|easteregg)?"/g, (m, pre, hash = '', page = '') => `<a ${pre}href="/en${page && '/' + page}${hash}"`);

  const left = h.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(^|[\s;])\/\/[^\n]*/g, '').replace(/<a class="lang"[^>]*>/, '').replace(KEEP, '').match(/[^\n<>]*[ğışçöüĞİŞÇÖÜ][^\n<>]*/g);
  if (left) { console.error(`[en] ${name}: çevrilmemiş metin:`, left.map((x) => x.trim().slice(0, 100))); failed = true; }
  for (const p of LOCAL) if (new RegExp(`<a (?!class="lang")[^>]*href="/${p}"`).test(h)) { console.error(`[en] ${name}: Türkçe sayfaya giden bağlantı kaldı: /${p}`); failed = true; }
  writeFileSync(`dist/en/${name}.html`, h);
}
if (failed) process.exit(1);
console.log(`[en] ${Object.keys(PAGES).length} sayfa üretildi`);
