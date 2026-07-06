(function () {
  'use strict';

  // ============================================================
  // AYARLAR — Her kategori ve rol için ücretleri buraya girin (TL)
  // Kategori adları sayfadaki "Kategori" sütunundan veya takım adından eşleştirilir.
  // ============================================================
  const UCRET_TABLOSU = {
    "GOLDEN LEAGUE":        { "Hakem": 0, "1. Yrd. Hakem": 0, "2. Yrd. Hakem": 0, "4. Hakem": 0, "Gözlemci": 0 },
    "KADINLAR LİGİ":        { "Hakem": 0, "1. Yrd. Hakem": 0, "2. Yrd. Hakem": 0, "4. Hakem": 0, "Gözlemci": 0 },
    "2.A.L. PLAY-OFF":      { "Hakem": 0, "1. Yrd. Hakem": 0, "2. Yrd. Hakem": 0, "4. Hakem": 0, "Gözlemci": 0 },
    "U13 GELİŞİM":          { "Hakem": 0, "Gözlemci": 0 },
    "U13 İST.ŞAMP.":        { "Hakem": 0, "Gözlemci": 0 },
    "U13 KIZLAR İST.ŞAMP.": { "Hakem": 0, "Gözlemci": 0 },
    "TURNUVA":              { "Hakem": 0, "1. Yrd. Hakem": 0, "2. Yrd. Hakem": 0, "4. Hakem": 0, "Gözlemci": 0 },
    "VARSAYILAN":           { "Hakem": 0, "1. Yrd. Hakem": 0, "2. Yrd. Hakem": 0, "4. Hakem": 0, "Gözlemci": 0 }
  };
  // ============================================================

  // MAÇLARIM tablosu: 9 sütun, sütun index → rol adı
  const ROL_MAP = {
    4: "Hakem",
    5: "1. Yrd. Hakem",
    6: "2. Yrd. Hakem",
    7: "4. Hakem",
    8: "Gözlemci"
  };

  // Navbar'dan giriş yapan kullanıcının adını al
  function getKullaniciAdi() {
    const el = document.querySelector('.dropdown-user .dropdown-toggle span');
    return el ? el.textContent.trim().toUpperCase() : null;
  }

  // Kategori metnine göre ücret tablosunda eşleşen anahtarı bul
  function ucretBul(kategoriMetni, rol) {
    const araMetin = (kategoriMetni || '').toUpperCase().trim();
    let seciliTablo = UCRET_TABLOSU['VARSAYILAN'];
    for (const [key, tablo] of Object.entries(UCRET_TABLOSU)) {
      if (key === 'VARSAYILAN') continue;
      if (araMetin.includes(key.toUpperCase())) {
        seciliTablo = tablo;
        break;
      }
    }
    return seciliTablo[rol] ?? seciliTablo['Hakem'] ?? 0;
  }

  // TL formatı: 1500 → "1.500 ₺"
  function tlFormat(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' ₺';
  }

  // "21 Haziran 2026, Pazar" → "Haziran 2026"
  function ayAl(tarihMetni) {
    const m = tarihMetni.match(/\d+\s+(\S+\s+\d{4})/);
    return m ? m[1] : tarihMetni;
  }

  function calistir() {
    // Önceki çalıştırmadan kalan elemanları temizle
    document.querySelectorAll('.ihk-ozet-panel, .ihk-ucret-badge').forEach(el => el.remove());

    const kullaniciAdi = getKullaniciAdi();
    if (!kullaniciAdi) return;

    // Sadece MAÇLARIM tabloları: table.htCore.table-hover (9 sütunlu)
    const macTablolari = document.querySelectorAll('table.htCore.table-hover');
    if (!macTablolari.length) return;

    let toplamUcret = 0;
    let toplamMac = 0;
    const aylikOzet = {};

    macTablolari.forEach(tablo => {
      // Tablonun tarihi: en yakın .panel içindeki .panel-title
      const panel = tablo.closest('.panel');
      const tarih = panel?.querySelector('.panel-title')?.textContent?.trim() || '';
      const ay = ayAl(tarih);

      tablo.querySelectorAll('tbody tr').forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 9) return; // venue satırı (colspan="9") veya eksik

        for (const [colStr, rol] of Object.entries(ROL_MAP)) {
          const col = parseInt(colStr);
          const cell = cells[col];
          if (!cell) continue;
          const metin = cell.textContent.trim().toUpperCase();
          if (!metin.includes(kullaniciAdi)) continue;

          // Kategori: sütun[3], boşsa sütun[2] (GOLDEN LEAGUE gibi takım adından)
          const kategoriMetni = (cells[3]?.textContent?.trim() || cells[2]?.textContent?.trim() || '');

          const ucret = ucretBul(kategoriMetni, rol);
          toplamMac++;
          toplamUcret += ucret;

          if (!aylikOzet[ay]) aylikOzet[ay] = { mac: 0, ucret: 0 };
          aylikOzet[ay].mac++;
          aylikOzet[ay].ucret += ucret;

          // Maç satırındaki hücreye ücret rozeti ekle
          if (!cell.querySelector('.ihk-ucret-badge')) {
            const badge = document.createElement('span');
            badge.className = 'ihk-ucret-badge';
            badge.textContent = tlFormat(ucret);
            badge.title = rol + ' | ' + (kategoriMetni || '?');
            cell.appendChild(badge);
          }
          break; // Her satırda tek bir rol
        }
      });
    });

    if (toplamMac === 0) return;

    // Özet panelini MAÇLARIM başlığının hemen altına, ilk panelin önüne ekle
    const maclarimBaslik = [...document.querySelectorAll('span.text-semibold')]
      .find(el => el.textContent.trim() === 'MAÇLARIM')
      ?.closest('.content-group');

    if (!maclarimBaslik) return;

    const aylarHtml = Object.entries(aylikOzet)
      .map(([ay, d]) => `
        <tr>
          <td style="padding:5px 12px;">${ay}</td>
          <td style="padding:5px 12px;text-align:center;">${d.mac}</td>
          <td style="padding:5px 12px;text-align:right;color:#16a34a;font-weight:bold;">${tlFormat(d.ucret)}</td>
        </tr>`).join('');

    const ozetEl = document.createElement('div');
    ozetEl.className = 'ihk-ozet-panel panel panel-flat';
    ozetEl.innerHTML = `
      <div class="panel-heading" style="background:#cbd5e1;padding:9px 16px;border-bottom:1px solid #94a3b8;border-left:3px solid #1e293b;">
        <h5 class="panel-title" style="color:#1e293b;margin:0;font-size:12px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;">Maç Özeti</h5>
      </div>
      <div class="panel-body" style="padding:14px 16px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="background:#dbeafe;border:1px solid #93c5fd;border-radius:8px;padding:8px 16px;text-align:center;flex:1;min-width:80px;">
            <div style="font-size:20px;font-weight:700;color:#1d4ed8;line-height:1.2;">${toplamMac}</div>
            <div style="font-size:10px;color:#64748b;margin-top:2px;">Toplam Maç</div>
          </div>
          <div style="background:#d1fae5;border:1px solid #6ee7b7;border-radius:8px;padding:8px 16px;text-align:center;flex:1;min-width:100px;">
            <div style="font-size:20px;font-weight:700;color:#059669;line-height:1.2;">${tlFormat(toplamUcret)}</div>
            <div style="font-size:10px;color:#64748b;margin-top:2px;">Toplam Kazanç</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:6px 12px;text-align:left;color:#475569;font-weight:600;">Ay</th>
              <th style="padding:6px 12px;text-align:center;color:#475569;font-weight:600;">Maç</th>
              <th style="padding:6px 12px;text-align:right;color:#475569;font-weight:600;">Kazanç</th>
            </tr>
          </thead>
          <tbody>${aylarHtml}</tbody>
        </table>
      </div>
    `;

    const ilkPanel = maclarimBaslik.nextElementSibling;
    maclarimBaslik.parentNode.insertBefore(ozetEl, ilkPanel);
  }

  // Sayfa yüklendiğinde çalıştır
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', calistir);
  } else {
    calistir();
  }

  // Hafta değişikliği sonrası dinamik tablo yenilenmesi için
  let bekliyor = false;
  const observer = new MutationObserver(() => {
    if (bekliyor) return;
    bekliyor = true;
    setTimeout(() => { calistir(); bekliyor = false; }, 700);
  });
  observer.observe(document.querySelector('.content-wrapper') || document.body, {
    childList: true,
    subtree: true
  });

})();
