# Yılan: Oyun Planı

Tarayıcıda, klavyeyle oynanan neon görünümlü yılan oyunu.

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

## Görünüm
- Siyaha yakın zemin, çok silik ızgara çizgileri.
- Parlayan camgöbeği-yeşil yılan; başı gövdesinden daha parlak.
- Parlayan pembe yem.
- Arayüz metinleri Türkçe.

## Teknik
- Saf HTML, CSS ve JavaScript. Kütüphane, kurulum veya internet gerekmez.
- Oyun alanı canvas ile çizilir.
- Dosyalar: `index.html`, `style.css`, `game.js`.
- Çalıştırma: `index.html` dosyasını tarayıcıda açmak yeterlidir.

## Kapsam dışı
- Duraklatma, ses efektleri ve telefon desteği.
