# Yılan: Oyun Planı

Tarayıcıda, klavyeyle oynanan, hazır temaları olan yılan oyunu.

## Kurallar
- Alan 20 x 20 karedir.
- Yılan 3 parça uzunluğunda, ortada ve sağa doğru başlar.
- Alanın kenarından çıkan yılan karşı taraftan girer. Duvar öldürmez.
- Yılan kendine çarpınca oyun biter.
- Aynı anda tek yem bulunur. Yem, yılanın üzerinde olmayan rastgele bir karede çıkar.
- Her yem yılanı 1 parça uzatır ve 10 puan kazandırır.
- Yılan tüm alanı doldurursa oyun kazanılır.

## Hız
- Başlangıçta yılan 150 ms'de bir kare ilerler.
- Her yemde bu süre 3 ms kısalır, en az 70 ms olur.

## Kontroller
- Yön: ok tuşları veya WASD.
- Yılan doğrudan ters yöne dönemez.
- Hızlı basılan iki yön tuşu sırayla uygulanır, tuş kaybolmaz.
- Başlatma ve yeniden başlatma: Enter veya ekrandaki düğme.

## Ekranlar
- Başlangıç: oyunun adı, kontroller, en yüksek skor ve "Başla" düğmesi.
- Oyun: alanın üstünde skor ve en yüksek skor.
- Oyun bitti: skor, en yüksek skor ve "Tekrar oyna" düğmesi. Rekor kırıldıysa "Yeni rekor!" yazar. Alan dolduysa "Kazandın!" yazar.

## En yüksek skor
- Tarayıcıda (localStorage) saklanır, sayfa kapansa da kalır.

## Ayarlar
- Sağ üst köşede her ekranda görünen bir çark düğmesi vardır.
- Çark, tema listesini açar. Her tema adı ve renk paletiyle (arka plan, yılan, yem) gösterilir.
- Kullanıcı yalnızca hazır temalardan seçer, renkleri tek tek ayarlayamaz.
- Seçilen tema hemen uygulanır ve tarayıcıda (localStorage) saklanır.
- Oyun sırasında ayarlar açılınca oyun durur. Kapatınca 3 saniyelik geri sayımla kaldığı yerden devam eder.
- Panel çarkla, kapatma düğmesiyle veya Esc ile kapanır.

## Temalar
| Tema | Arka plan | Yılan | Yem |
|---|---|---|---|
| Neon (varsayılan) | Siyaha yakın | Camgöbeği-yeşil | Pembe |
| Gün Batımı | Koyu mor | Turuncu | Sarı |
| Okyanus | Koyu lacivert | Açık mavi | Mercan |
| Orman | Koyu yeşil | Açık yeşil | Kırmızı |
| Yılbaşı | Gece mavisi | Kırmızı-beyaz çizgili | Hediye paketi |

- Tüm temalarda yılan ve yem parlar, başı gövdesinden ayırt edilir, ızgara çizgileri çok siliktir.
- Düğmeler ve yazılar da seçilen temanın renklerine uyar.
- Arayüz metinleri Türkçe.

### Yılbaşı teması
- Yılan, baston şekeri gibi çapraz kırmızı-beyaz çizgilidir.
- Yemler kurdeleli hediye paketleridir. Paket rengi her yemde değişir.
- Arka planda hafif kar yağar. Kar, yılanı ve yemi görmeyi zorlaştırmaz.

## Teknik
- Saf HTML, CSS ve JavaScript. Kütüphane, kurulum veya internet gerekmez.
- Oyun alanı canvas ile çizilir.
- Dosyalar: `index.html`, `style.css`, `game.js`.
- Çalıştırma: `index.html` dosyasını tarayıcıda açmak yeterlidir.

## Kapsam dışı
- Duraklatma tuşu, kullanıcının kendi rengini seçmesi, ses efektleri ve telefon desteği.
