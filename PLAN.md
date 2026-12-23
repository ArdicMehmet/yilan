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

## Akıcılık
- Yılan kareden kareye zıplamaz, adımlar arasında kesintisiz kayar. Kurallar yine kare kare işler.

## Kontroller
- Yön: ok tuşları veya WASD.
- Yılan doğrudan ters yöne dönemez.
- Hızlı basılan iki yön tuşu sırayla uygulanır, tuş kaybolmaz. En fazla iki dönüş bekler, daha fazlası birikmez; son basılan tuş geçerlidir.
- Dönüş beklerken yılan içinde olduğu kareyi 2,5 kat hızlı tamamlar, böylece tuşa gecikmeden uyar.
- Başlatma ve yeniden başlatma: Enter veya ekrandaki düğme.

## Telefon ve tablet
- Ekranın herhangi bir yerinde parmak kaydırmak yılanı o yöne döndürür.
- Dokunmatik cihazlarda oyun alanının sağ üst köşesinde, alanın üzerinde duran bir çark düğmesi vardır; menüyü açar.
- Sayfa kaymaz.
- Telefonda oyun yatay oynanır ve alan tam tepeden görünür. Alan, kenarlarda boşluk bırakarak ekranı doldurur: 18 satır, sütun sayısı ekran genişliğine göre.
- Telefon dik tutulursa "Oyunu oynamak için telefonun ekran döndürmesini aç ve yan çevir" yazar ve oyun bekler; çevirince geri sayımla devam eder.
- "Başla" ile tam ekran istenir. iPhone Safari bunu desteklemez.
- Tablet ve bilgisayarda alan 20 x 20 ve eğik kalır.

## Ekranlar
- Başlangıç: oyunun adı, kontroller, en yüksek skor ve "Başla" düğmesi.
- Oyun: alanın üstünde skor ve en yüksek skor.
- Oyun bitti: skor, en yüksek skor ve "Tekrar oyna" düğmesi. Rekor kırıldıysa "Yeni rekor!" yazar. Alan dolduysa "Kazandın!" yazar.

## En yüksek skor
- Tarayıcıda (localStorage) saklanır, sayfa kapansa da kalır.

## Menü ve ayarlar
- Esc, "Devam et" ve "Ayarlar" seçenekli menüyü açar ve oyun durur. Sağ üstte düğme yoktur.
- "Ayarlar" tıklanınca tema listesi sağ üstte açılır. Her tema adı ve renk paletiyle gösterilir.
- Kullanıcı yalnızca hazır temalardan seçer. Seçim hemen uygulanır ve tarayıcıda saklanır.
- "Devam et" veya Esc menüyü kapatır. Oyun 3 saniyelik geri sayımla devam eder.
- Başka sekmeye veya pencereye geçilince oyun kendiliğinden durur. Geri dönülünce 3 saniyelik geri sayımla kendiliğinden devam eder.

## Üç boyut
- Oyun alanı hafif açıyla, derinlikli ve kalınlığı olan bir zemin olarak görünür.
- Yılan silindir gibi kabarık, parlak ve gölgelidir. Yemler hacimlidir.

## Sayfa arka planı
- Oyun alanının dışında seçili temaya uygun, soluk ve göz yormayan resimler çizilir.
- Neon: şehir silueti. Gün Batımı: güneş ve dağlar. Okyanus: dalgalar ve balıklar. Orman: çam ağaçları. Yılbaşı: karlı tepeler, süslü çamlar, kardan adam.
- Resimler kodla çizilir, resim dosyası veya internet gerekmez.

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
- Yılan gerçek bir baston şekeri gibidir: kesintisiz, yuvarlak, parlak, çapraz kırmızı-beyaz çizgili.
- Yemler kurdeleli hediye paketleridir. Paket rengi her yemde değişir.
- Arka planda hafif kar yağar. Kar, yılanı ve yemi görmeyi zorlaştırmaz.

## Teknik
- Saf HTML, CSS ve JavaScript. Kütüphane, kurulum veya internet gerekmez.
- Oyun alanı canvas ile çizilir.
- Dosyalar: `index.html`, `style.css`, `game.js`, `scenery.js`.
- Çalıştırma: `index.html` dosyasını tarayıcıda açmak yeterlidir.

## Kapsam dışı
- Duraklatma tuşu, kullanıcının kendi rengini seçmesi, ve ses efektleri.
