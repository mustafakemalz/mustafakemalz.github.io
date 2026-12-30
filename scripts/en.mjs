// Derlemeden sonra dist/ içindeki Türkçe sayfalardan /en altına İngilizce kopyalar üretir.
// Metnin tek kaynağı Türkçe sayfalardır. Türkçe bir cümle değişir de burada karşılığı
// güncellenmezse derleme hata verir, yarım çevrilmiş sayfa yayına çıkmaz.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const COMMON = [
  ['>İş<', '>Work<'],
  ['>İletişim<', '>Contact<'],
];
const FOOT = [['>Ana sayfa<', '>Home<']];

const CASE = [
  ['>Tür<', '>Type<'],
  ['>Yaptığım<', '>What I did<'],
  ['>Kullandıklarım<', '>Built with<'],
  ['>Sorun<', '>Problem<'],
  ['>Nasıl çözdüm<', '>How I solved it<'],
  ['>Sonuç<', '>Result<'],
  ['>Sıradaki proje<', '>Next project<'],
];

const PAGES = {
  index: [
    ['Mustafa Kemal Göçer. Elektrik-elektronik mühendisi ve full-stack geliştirici, Adana.', 'Mustafa Kemal Göçer. Electrical and electronics engineer and full-stack developer in Adana, Turkey.'],
    ['<i>Gündüz</i>', '<i>Circuits</i>'],
    ['<i>kart,</i>', '<i>by day,</i>'],
    ['<i>gece</i>', '<i>code</i>'],
    ['<i>kod.</i>', '<i>by night.</i>'],
    ["Ben Mustafa Kemal Göçer. Adana'da elektrik-elektronik mühendisi ve full-stack geliştiriciyim.", "I'm Mustafa Kemal Göçer, an electrical and electronics engineer and full-stack developer in Adana, Turkey."],
    ['İşlere bak ↓', 'See the work ↓'],
    ['Freelance işe açık', 'Open to freelance work'],
    ['Filmi izle', 'Watch the film'],
    ['Seçilmiş işler', 'Selected work'],
    ['<i>üçü de</i>', '<i>all three</i>'],
    ['<i>yayında</i>', '<i>live</i>'],
    ["Suudi Arabistan'daki bir taahhüt firmasının İngilizce ve Arapça sitesi.", 'English and Arabic website for a contracting company in Saudi Arabia.'],
    ["CS2 oyuncuları için FACEIT istatistikleri ve yayın overlay'i.", 'FACEIT stats and a stream overlay for CS2 players.'],
    ['Oyuncu faresi ve klavyesi için açık kaynak tek ayar paneli.', 'One open-source settings panel for gaming mice and keyboards.'],
    ['Diğer işler', 'Other work'],
    ['müşteri işi ve yan projeler', 'client work and side projects'],
    ["Marvel's Spider-Man Remastered için Türkçe yama kurucusu. DLL enjekte etmez, oyunun kendi dil dosyalarıyla çalışır.", "Turkish language patch installer for Marvel's Spider-Man Remastered. No DLL injection, it works through the game's own language files."],
    ['Envanter Sistemi', 'Inventory System'],
    ['Bir müşteri için barkodlu stok ve envanter yönetim sistemi. İlk büyük freelance işim.', 'Barcode-based stock and inventory management for a client. My first big freelance job.'],
    ['Kick sohbetindeki yoğunluktan öne çıkan anları bulup dikey klip üretir. Geliştiriliyor.', 'Finds highlights from bursts in Kick chat and turns them into vertical clips. In progress.'],
    ["Gündüz Elman Otomasyon'da Ar-Ge tarafında donanım ve gömülü yazılım geliştiriyorum. Akşamları <em>full-stack web</em> ve masaüstü uygulamaları yapıyorum.", 'By day I develop hardware and firmware in R&amp;D at Elman Otomasyon. In the evenings I build <em>full-stack web</em> and desktop apps.'],
    ['Ar-Ge yazılım ve otomasyon', 'R&amp;D software and automation'],
    ['Front-end, Web3 arayüzleri', 'Front-end, Web3 interfaces'],
    ['Ar-Ge stajı, PCB tasarımı', 'R&amp;D internship, PCB design'],
    ['Çukurova Üniversitesi', 'Çukurova University'],
    ['Elektrik-Elektronik Mühendisliği', 'Electrical and Electronics Engineering'],
    ['Evdeki lab', 'The lab at home'],
    ['<i>7/24</i>', '<i>on</i>'],
    ['<i>açık</i>', '<i>24/7</i>'],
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
    ['Bir işin mi var?', 'Got a project?'],
    ["<i>Adana'dan</i>", '<i>from Adana</i>'],
    ['<i>her yere</i>', '<i>to anywhere</i>'],
    ['<span>Ad</span>', '<span>Name</span>'],
    ['>E-posta<', '>Email<'],
    ['>Proje<', '>Project<'],
    ['Gönder →', 'Send →'],
  ],
  film: [
    ["Uzaydan Adana'ya, devre kartından koda: kaydırdıkça ilerleyen kısa bir film.", 'From space to Adana, from circuit board to code: a short film that plays as you scroll.'],
    ["Gündüz Elman Otomasyon'da <em>donanım ve gömülü yazılım</em> geliştiriyorum.", 'By day I develop <em>hardware and firmware</em> at Elman Otomasyon.'],
    ['Devre<br>kartından', 'From<br>circuits'],
    ['>koda.<', '>to code.<'],
    ['Akşamları full-stack web ve masaüstü uygulamaları yapıyorum.', 'In the evenings I build full-stack web and desktop apps.'],
    ['Mustafa Kemal Göçer. Full-stack geliştirici ve elektronik mühendisi.', 'Mustafa Kemal Göçer. Full-stack developer and electronics engineer.'],
    ['Full-stack geliştirici ve elektronik mühendisi.', 'Full-stack developer and electronics engineer.'],
    ['Filmi kapat ×', 'Close film ×'],
    ['İşlere bak →', 'See the work →'],
  ],
  'ridge-axis': [
    ...CASE,
    ["Ridge Axis: Suudi Arabistan'daki bir taahhüt firması için İngilizce ve Arapça tanıtım sitesi.", 'Ridge Axis: an English and Arabic website for a contracting company in Saudi Arabia.'],
    ["Suudi Arabistan'daki bir taahhüt firmasının İngilizce ve Arapça sitesi.", 'English and Arabic website for a contracting company in Saudi Arabia.'],
    ['Arapçasını aç ↗', 'Open the Arabic version ↗'],
    ['Müşteri işi, 2026', 'Client work, 2026'],
    ['Tasarım, arayüz, form altyapısı', 'Design, front end, contact form back end'],
    ['Firma altı ayrı iş yapıyor: taahhüt, iş gücü temini, iş makinesi kiralama, elektrik ve mekanik, kumlama ve epoksi, lojistik. Ziyaretçinin bunların hepsini tek sayfada, İngilizce ya da Arapça bulabilmesi gerekiyordu.', 'The company does six different things: contracting, manpower supply, heavy equipment rental, electrical and mechanical works, sandblasting and epoxy, and logistics. Visitors had to find all of it on one page, in English or Arabic.'],
    ['Arapça ayrı bir düzen', 'Arabic gets its own layout'],
    ['Sayfa sağdan sola kuruluyor, kendi yazı tipi var. Başlıklarda kullandığım harf aralığı Arapçada kapalı, çünkü Arapça harfler birbirine bağlı yazılıyor ve aralık onları koparıyor.', 'The page is built right to left and has its own typeface. The letter spacing I use in headings is off in Arabic, because Arabic letters are joined and spacing pulls them apart.'],
    ['Beş sürümden sonra sade olan', 'Five versions, then the calm one'],
    ['Ara sürümlerden biri çok daha hareketliydi. Yayındakinde 3D dağ arka planı ve yatay kayan hizmetler kaldı, geri kalanı sakin.', 'One version along the way moved a lot more. The live one keeps the 3D mountain background and the sideways services strip, and the rest stays still.'],
    ['Mesaj kaybolmuyor', 'Messages do not get lost'],
    ['Form gelen mesajı önce sunucuya yazıyor, sonra e-posta atıyor. E-posta gitmese bile kayıt duruyor. Spam için gizli alan ve saatlik sınır var.', 'The form saves each message on the server first, then sends the email. If the email fails, the record is still there. A hidden field and an hourly limit keep spam out.'],
    ['Ridge Axis İngilizce ana sayfa', 'Ridge Axis home page in English'],
    ['Ridge Axis Arapça ana sayfa, sağdan sola düzen', 'Ridge Axis home page in Arabic, laid out right to left'],
    ['Site ridgeaxis.co adresinde iki dilde yayında.', 'The site is live in both languages at ridgeaxis.co.'],
  ],
  fragstat: [
    ...CASE,
    ["FragStat: CS2 oyuncuları için FACEIT istatistikleri ve OBS'e eklenen yayın overlay'i.", 'FragStat: FACEIT stats for CS2 players and a stream overlay for OBS.'],
    ["CS2 oyuncuları için FACEIT istatistikleri ve yayın overlay'i.", 'FACEIT stats and a stream overlay for CS2 players.'],
    ['Canlı dene ↗', 'Try it live ↗'],
    ['Kendi projem', 'My own project'],
    ['Tasarım ve kodun tamamı', 'All of the design and code'],
    ['Oyuncu son formunu tek ekranda görmek istiyor. Yayıncı da aynı bilgiyi izleyiciye göstermek istiyor, ama yayının üstünde koca bir sayfaya yer yok.', 'Players want to see their recent form on one screen. Streamers want to show the same thing to viewers, but there is no room for a whole page on top of a stream.'],
    ['Tek sayfa, iki görünüm', 'One page, two views'],
    ["Aynı adres overlay modunda açılınca arka plan saydam oluyor ve geriye yalnızca küçük bir şerit kalıyor. OBS'e tarayıcı kaynağı olarak ekleniyor.", 'Opened in overlay mode, the same page turns transparent and leaves only a small strip. It goes into OBS as a browser source.'],
    ['Ayarlar linkin içinde', 'Settings live in the link'],
    ['Renk, saydamlık ve hangi bilgilerin görüneceği linke yazılıyor. Hesap açmak ya da bir şey kaydetmek gerekmiyor.', 'Color, opacity and which stats to show are written into the link. There is no account and nothing to save.'],
    ['Kendi kendine yenileniyor', 'It refreshes itself'],
    ['Overlay dakikada bir güncel ELO ve son beş maçı çekiyor. Yayın sırasında dokunmaya gerek yok.', 'The overlay fetches the current ELO and last five matches every minute. Nobody has to touch it during a stream.'],
    ['Çerçeve kullanmadım', 'No framework'],
    ['Tek HTML dosyası ve düz JavaScript. Kurulum ya da derleme adımı yok.', 'One HTML file and plain JavaScript. There is nothing to install or build.'],
    ['FragStat oyuncu sayfası: ELO, K/D ve maç grafiği', 'FragStat player page: ELO, K/D and match chart'],
    ['FragStat yayın şeridi: seviye, ELO ve son beş maç', 'FragStat stream strip: level, ELO and last five matches'],
    ['Yayında ve ücretsiz. Son 20 maçın kazanma oranı, K/D, kafadan vuruş yüzdesi ve ELO grafiği tek ekranda.', 'Live and free. Win rate, K/D, headshot percentage and an ELO chart for the last 20 matches on one screen.'],
  ],
  opencontroller: [
    ...CASE,
    ['OpenController: oyuncu faresi ve klavyesi için açık kaynak, tek ayar paneli.', 'OpenController: one open-source settings panel for gaming mice and keyboards.'],
    ['Oyuncu faresi ve klavyesi için açık kaynak tek ayar paneli.', 'One open-source settings panel for gaming mice and keyboards.'],
    ['Kodu gör ↗', 'See the code ↗'],
    ['Windows için indir ↗', 'Download for Windows ↗'],
    ['Açık kaynak, MIT', 'Open source, MIT'],
    ['Protokol çözümü, sürücüler, arayüz', 'Protocol work, drivers, interface'],
    ['Her markanın kendi ayar programı ya da sitesi var. Fare için birini, klavye için ötekini açıyorsun. Üreticiler cihazla nasıl konuşulduğunu da yayınlamıyor.', 'Every brand has its own settings app or website. You open one for the mouse and another for the keyboard. The makers do not publish how to talk to the devices either.'],
    ['Protokolü kendim çözdüm', 'I worked out the protocol'],
    ['Üreticinin ayar sayfası cihaza paket yollarken araya bir kaydedici koydum. Hangi ayarın hangi baytı değiştirdiğini böyle buldum.', 'I put a recorder between the maker\u2019s settings page and the device. That showed me which setting changes which byte.'],
    ['Cihazla doğrudan konuşuyor', 'It talks to the device directly'],
    ['DPI, tuş hassasiyeti ve ışık ayarları ham USB HID paketleriyle gidiyor. Ayar cihazın belleğinde kaldığı için program kapanınca kaybolmuyor.', 'DPI, key sensitivity and lighting are sent as raw USB HID packets. Settings stay in the device\u2019s memory, so they survive closing the app.'],
    ['Sınırı baştan koydum', 'A hard limit from the start'],
    ['Aygıt yazılımı güncelleme komutu hiç göndermiyor. Yanlış bir paket en fazla ayarı bozmalı, cihazı değil.', 'It never sends firmware update commands. A wrong packet should cost you a setting at most, not the device.'],
    ['Test ekranı', 'Test screen'],
    ['Klavyenin 61 tuşu ve farenin bütün düğmeleri tek tek denenebiliyor.', 'All 61 keys and every mouse button can be tested one by one.'],
    ['// ATK fare: her paketin son baytı sağlama toplamı', '// ATK mouse: the last byte of every packet is a checksum'],
    ['// rapor numarası da toplama giriyor', '// the report ID counts too'],
    ['Projedeki fare sürücüsünden. Bu bayt yanlışsa paket geçersiz.', 'From the mouse driver in the project. If this byte is wrong, the packet is invalid.'],
    ['OpenController ana ekranı: bağlı fare ve klavye', 'OpenController main screen with a mouse and keyboard'],
    ['OpenController ayar ve tuş test ekranı', 'OpenController settings and key test screen'],
    ["v0.1.0 GitHub'da. Şu an iki cihazı destekliyor: ATK MAD R fare ve Wraith W60 klavye. Hâlâ deneysel, yeni cihaz eklemek için rehberi hazır.", 'v0.1.0 is on GitHub. It supports two devices so far: the ATK MAD R mouse and the Wraith W60 keyboard. Still experimental, with a guide ready for adding more.'],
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

const LOCAL = Object.keys(PAGES).filter((p) => p !== 'index');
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
  h = h.replace(new RegExp(`<a (?!class="lang")([^>]*?)href="/(#[a-z]+)?(${LOCAL.join('|')})?"`, 'g'), (m, pre, hash = '', page = '') => `<a ${pre}href="/en${page && '/' + page}${hash}"`);

  const left = h.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(^|[\s;])\/\/[^\n]*/g, '').replace(/<a class="lang"[^>]*>/, '').replace(KEEP, '').match(/[^\n<>]*[ğışçöüĞİŞÇÖÜ][^\n<>]*/g);
  if (left) { console.error(`[en] ${name}: çevrilmemiş metin:`, left.map((x) => x.trim().slice(0, 100))); failed = true; }
  for (const p of LOCAL) if (new RegExp(`<a (?!class="lang")[^>]*href="/${p}"`).test(h)) { console.error(`[en] ${name}: Türkçe sayfaya giden bağlantı kaldı: /${p}`); failed = true; }
  writeFileSync(`dist/en/${name}.html`, h);
}
if (failed) process.exit(1);
console.log(`[en] ${Object.keys(PAGES).length} sayfa üretildi`);
