# IHK Görev Ücret Hesaplayıcı — Tarayıcı Eklentisi

Haftalık görev atamalarının yapıldığı kurumsal web sitesinde, hakeme ait maçları otomatik olarak tespit eden, her maç için ücret hesaplayan ve sayfada görsel olarak gösteren bir tarayıcı eklentisidir.

---

## Özellikler

- **Otomatik kullanıcı tespiti** — Giriş yapan kullanıcının adını navbar'dan dinamik olarak okur, sabit isim tanımlamaya gerek yoktur
- **Rol bazlı hesaplama** — Hakem, 1. Yrd. Hakem, 2. Yrd. Hakem, 4. Hakem ve Gözlemci rolleri ayrı ayrı değerlendirilerek her role ait katsayı uygulanır
- **Kategori bazlı ücret tablosu** — GOLDEN LEAGUE, KADINLAR LİGİ, 2.A.L. PLAY-OFF, U13 GELİŞİM vb. her kategori için ayrı ücret tanımlanabilir
- **Maç başına ücret rozeti** — Her maç satırının ilgili hücresine mavi rozet olarak ücret eklenir
- **Haftalık özet paneli** — MAÇLARIM bölümünün üstünde toplam maç sayısı ve haftalık kazanç özeti gösterilir
- **Aylık gruplama** — Birden fazla aya yayılan sorgularda aylık maç/kazanç dökümü tablo olarak sunulur
- **Dinamik sayfa desteği** — Hafta/sezon değiştirildikten sonra tablo yenilenmesi MutationObserver ile algılanır ve hesaplamalar otomatik güncellenir
- **Çapraz tarayıcı** — Chrome, Edge (Manifest V3) ve Firefox ile uyumludur

---

## Dosya Yapısı

```
extensionİHK/
├── manifest.json    # Eklenti tanım dosyası (Manifest V3)
├── content.js       # Sayfaya enjekte edilen ana script
├── content.css      # Rozet ve özet panel stilleri
├── popup.html       # Araç çubuğu popup arayüzü
├── popup.js         # Popup mantığı (aktif/pasif durum göstergesi)
├── .gitignore
└── README.md
```

---

## Kurulum

### Chrome / Edge

1. Adres çubuğuna `chrome://extensions` yazın
2. Sağ üstten **Geliştirici modu**'nu açın
3. **"Paketten yükle"** butonuna tıklayın
4. Bu klasörü (`extensionİHK`) seçin
5. Eklenti yüklendi — siteye girince otomatik çalışır

### Firefox

1. Adres çubuğuna `about:debugging` yazın
2. **"Bu Firefox"** → **"Geçici Eklenti Yükle"**
3. `manifest.json` dosyasını seçin

> **Not:** Firefox'ta geçici olarak yüklenen eklentiler tarayıcı kapatılınca kaldırılır. Kalıcı kullanım için `about:config` > `xpinstall.signatures.required = false` ayarı veya Mozilla Add-ons üzerinden dağıtım gerekir.

---

## Ücret Tablosunu Güncelleme

`content.js` dosyasının en üstündeki `UCRET_TABLOSU` nesnesini doldurun:

```js
const UCRET_TABLOSU = {
  "GOLDEN LEAGUE": {
    "Hakem":          150,   // ← Gerçek TL değeri
    "1. Yrd. Hakem":  100,
    "2. Yrd. Hakem":  100,
    "4. Hakem":        80,
    "Gözlemci":       120
  },
  "KADINLAR LİGİ": {
    "Hakem":          200,
    // ...
  },
  // Diğer kategoriler...
};
```

Kategori adları sayfadaki **Kategori** sütunundaki metinle (büyük/küçük harf fark etmez) eşleştirilir. Eşleşme bulunamazsa `"VARSAYILAN"` satırı kullanılır.

---

## Sayfa Yapısı Hakkında

Eklenti aşağıdaki HTML yapısını hedef alır:

| Element | Açıklama |
|---|---|
| `span.text-semibold` = `"MAÇLARIM"` | MAÇLARIM bölümünün başlığı |
| `table.htCore.table-hover` | MAÇLARIM tabloları (9 sütun) |
| `table.htCore` (table-hover yok) | BÜLTEN tabloları — işlenmez |
| `.dropdown-user .dropdown-toggle span` | Giriş yapan kullanıcının adı |
| `td.bg-green-light` | Onaylanmış görev hücresi |

**Sütun indexleri (MAÇLARIM, 0'dan başlar):**

| Index | Alan |
|---|---|
| 0 | _(boş)_ |
| 1 | Saat |
| 2 | Takımlar |
| 3 | Kategori |
| 4 | **Hakem** |
| 5 | **1. Yrd. Hakem** |
| 6 | **2. Yrd. Hakem** |
| 7 | **4. Hakem** |
| 8 | **Gözlemci** |

---

## Geliştirme Notları

- Eklenti kod değişikliği sonrasında Chrome'da `chrome://extensions` sayfasından **yenile** butonuna basılmalıdır
- Venue satırları (stad adı, `colspan="9"`) `cells.length < 9` kontrolüyle otomatik atlanır
- Kategori sütunu boş olan maçlarda (ör. GOLDEN LEAGUE) takım adı sütunundan eşleştirme yapılır
- `/persons/matches` sayfası için destek ilerleyen sürümlerde eklenebilir

---

## Sürüm Geçmişi

| Sürüm | Tarih | Notlar |
|---|---|---|
| 1.0.0 | Temmuz 2026 | İlk sürüm — MAÇLARIM bölümü desteği |
