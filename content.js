(function () {
  'use strict';

  // ============================================================
  // AYARLAR — Her kategori ve rol için ücretleri buraya girin (TL)
  // Kategori adları sayfadaki "Kategori" sütunundan veya takım adından eşleştirilir.
  // ============================================================
  const UCRET_TABLOSU = {
    // ── Amatör Ligler (play-off dahil aynı ücret) ──────────────────
    "KADINLAR LİGİ": { "Hakem": 1000, "1. Yrd. Hakem": 600, "2. Yrd. Hakem": 600, "4. Hakem": 0, "Gözlemci": 0 },
    "1.A.L":         { "Hakem": 1000, "1. Yrd. Hakem": 600, "2. Yrd. Hakem": 600, "4. Hakem": 0, "Gözlemci": 0 },
    "2.A.L":         { "Hakem": 1000, "1. Yrd. Hakem": 600, "2. Yrd. Hakem": 600, "4. Hakem": 0, "Gözlemci": 0 },
    "S.A.L":         { "Hakem": 1000, "1. Yrd. Hakem": 600, "2. Yrd. Hakem": 600, "4. Hakem": 0, "Gözlemci": 0 },
    // ── U15–U19 (lig, şamp., play-off aynı ücret) ──────────────────
    "U19":           { "Hakem": 900, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U18":           { "Hakem": 900, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U17":           { "Hakem": 900, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U16":           { "Hakem": 900, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U15":           { "Hakem": 900, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    // ── U11–U14 (lig, şamp., play-off aynı ücret) ──────────────────
    "U14":           { "Hakem": 800, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U13":           { "Hakem": 800, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U12":           { "Hakem": 800, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    "U11":           { "Hakem": 800, "1. Yrd. Hakem": 550, "2. Yrd. Hakem": 550, "4. Hakem": 0, "Gözlemci": 0 },
    // ── Özel Maç ───────────────────────────────────────────────────
    "ÖZEL":          { "Hakem": 500, "1. Yrd. Hakem": 350, "2. Yrd. Hakem": 350, "4. Hakem": 0, "Gözlemci": 0, ozel: true },
    // ── Özel Turnuvalar + Tanımsız kategoriler → özel ücret ────────
    "GOLDEN LEAGUE": { "Hakem": 500, "1. Yrd. Hakem": 350, "2. Yrd. Hakem": 350, "4. Hakem": 0, "Gözlemci": 0, ozel: true },
    "TURNUVA":       { "Hakem": 500, "1. Yrd. Hakem": 350, "2. Yrd. Hakem": 350, "4. Hakem": 0, "Gözlemci": 0, ozel: true },
    "VARSAYILAN":    { "Hakem": 500, "1. Yrd. Hakem": 350, "2. Yrd. Hakem": 350, "4. Hakem": 0, "Gözlemci": 0, ozel: true }
  };
  // ============================================================

  // Kategori eşleştirme kuralları (regex → UCRET_TABLOSU anahtarı)
  const KATEGORI_REGEX = [
    [/KADINLAR\s*L[\u0130I]G/i,   'KADINLAR L\u0130G\u0130'],
    [/\b1[\s.]*A[\s.]*L\b/i,     '1.A.L'],
    [/\b2[\s.]*A[\s.]*L\b/i,     '2.A.L'],
    [/\bS[\s.]*A[\s.]*L\b/i,     'S.A.L'],
    [/\bU19\b/,                  'U19'],
    [/\bU18\b/,                  'U18'],
    [/\bU17\b/,                  'U17'],
    [/\bU16\b/,                  'U16'],
    [/\bU15\b/,                  'U15'],
    [/\bU14\b/,                  'U14'],
    [/\bU13\b/,                  'U13'],
    [/\bU12\b/,                  'U12'],
    [/\bU11\b/,                  'U11'],
    [/GOLDEN\s*LEAGUE/i,         'GOLDEN LEAGUE'],
    [/TURNUVA/i,                 'TURNUVA'],
    [/\u00d6ZEL/i,               '\u00d6ZEL'],
  ];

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

  // Kategori metnine göre tablodaki eşleşen anahtar adını döndür
  function kategoriBul(kategoriMetni) {
    const araMetin = (kategoriMetni || '').trim();
    for (const [pattern, key] of KATEGORI_REGEX) {
      if (pattern.test(araMetin)) return key;
    }
    return 'VARSAYILAN';
  }

  // Kategori metnine ve role göre ücret döndür
  function ucretBul(kategoriMetni, rol) {
    const tablo = UCRET_TABLOSU[kategoriBul(kategoriMetni)];
    return tablo[rol] ?? tablo['Hakem'] ?? 0;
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

  let ihkRunning = false;

  function calistir() {
    ihkRunning = true;
    // Önceki çalıştırmadan kalan elemanları temizle
    document.querySelectorAll('.ihk-ozet-panel, .ihk-ucret-badge, .ihk-gun-ozet').forEach(el => el.remove());

    const kullaniciAdi = getKullaniciAdi();
    if (!kullaniciAdi) { ihkRunning = false; return; }

    const macTablolari = document.querySelectorAll('table.htCore.table-hover');
    if (!macTablolari.length) { ihkRunning = false; return; }

    // Aktif nav bölümünü tespit et
    // Aktif <li> içindeki span.text-semibold metni bölümü belirler
    let aktifBolum = '';
    document.querySelectorAll('span.text-semibold').forEach(span => {
      const li = span.closest('li');
      if (li && (li.classList.contains('active') || li.classList.contains('open'))) {
        aktifBolum = span.textContent.trim();
      }
    });
    // Fallback: URL
    if (!aktifBolum) {
      const url = window.location.href.toLowerCase();
      if (/bulletin|bulten|b%c3%bclten/.test(url)) aktifBolum = 'BÜLTEN';
      else if (/maclarim|ma%c3%a7lar/.test(url)) aktifBolum = 'MAÇLARIM';
    }
    const isBultenSayfasi = /b[uü]lten/i.test(aktifBolum);
    console.log('[IHK] aktifBolum:', JSON.stringify(aktifBolum), '| isBultenSayfasi:', isBultenSayfasi, '| URL:', window.location.href);

    // İçerik bölümü başlık divlerini bul (panel ekleme noktası için)
    const tumBasliklar   = [...document.querySelectorAll('span.text-semibold')];
    const maclarimSpan   = tumBasliklar.find(el => el.textContent.trim() === 'MAÇLARIM');
    const bultenSpan     = tumBasliklar.find(el => /b[uü]lten/i.test(el.textContent.trim()));
    const maclarimBaslik = maclarimSpan?.closest('.content-group');
    const bultenBaslik   = bultenSpan?.closest('.content-group') || bultenSpan?.parentElement;

    // Aktif sayfa bazlı tablo sınıflandırması
    function tableIsMaclarim() {
      return !isBultenSayfasi; // Bülten sayfasındaysak false, değilsek true
    }

    let toplamMac = 0, toplamMacUcret = 0;
    const tarihOzet      = {}; // tarih → { mac, macUcret, harcirah, yol, ay, isMaclarim }
    const aylikOzet      = {}; // ay → { mac, macUcret, harcirah, yol }
    const gunSahaMap     = {}; // "${tarih}|||${saha}" → { ucretler[], tarih }
    const ozelKategoriler = {};

    macTablolari.forEach(tablo => {
      const panel      = tablo.closest('.panel');
      const tarih      = panel?.querySelector('.panel-title')?.textContent?.trim() || '';
      const isMaclarim = tableIsMaclarim();
      const ay         = isMaclarim ? ayAl(tarih) : null;
      let currentSaha  = '';

      tablo.querySelectorAll('tbody tr').forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 9) {
          const venueCell = row.querySelector('td[colspan]');
          if (venueCell) currentSaha = venueCell.textContent.trim();
          return;
        }

        for (const [colStr, rol] of Object.entries(ROL_MAP)) {
          const col  = parseInt(colStr);
          const cell = cells[col];
          if (!cell) continue;
          const metin = cell.textContent.trim().toUpperCase();
          if (!metin.includes(kullaniciAdi)) continue;

          const kategoriMetni = (cells[3]?.textContent?.trim() || cells[2]?.textContent?.trim() || '');
          const eslKategori   = kategoriBul(kategoriMetni);
          const ucret         = ucretBul(kategoriMetni, rol);

          toplamMac++;
          toplamMacUcret += ucret;

          if (!tarihOzet[tarih]) tarihOzet[tarih] = { mac: 0, macUcret: 0, harcirah: 0, yol: 0, ay, isMaclarim };
          tarihOzet[tarih].mac++;
          tarihOzet[tarih].macUcret += ucret;

          if (isMaclarim) {
            if (!aylikOzet[ay]) aylikOzet[ay] = { mac: 0, macUcret: 0, harcirah: 0, yol: 0 };
            aylikOzet[ay].mac++;
            aylikOzet[ay].macUcret += ucret;
          }

          const gunSahaKey = `${tarih}|||${currentSaha}`;
          if (!gunSahaMap[gunSahaKey]) gunSahaMap[gunSahaKey] = { ucretler: [], tarih };
          gunSahaMap[gunSahaKey].ucretler.push(ucret);

          if (UCRET_TABLOSU[eslKategori].ozel) {
            const displayKey = eslKategori === 'VARSAYILAN' ? (kategoriMetni || '(boş)') : eslKategori;
            if (!ozelKategoriler[displayKey]) ozelKategoriler[displayKey] = { mac: 0, ucret: 0 };
            ozelKategoriler[displayKey].mac++;
            ozelKategoriler[displayKey].ucret += ucret;
          }

          if (!cell.querySelector('.ihk-ucret-badge')) {
            const badge = document.createElement('span');
            badge.className = 'ihk-ucret-badge';
            badge.textContent = tlFormat(ucret);
            badge.title = rol + ' | ' + (kategoriMetni || '?');
            cell.appendChild(badge);
          }
          break;
        }
      });
    });

    if (toplamMac === 0) { ihkRunning = false; return; }

    // ── Harcırah ve yol ücreti hesapla ─────────────────────────────
    let toplamHarcirah = 0, toplamYol = 0;
    for (const data of Object.values(gunSahaMap)) {
      const harcirah = Math.max(...data.ucretler) * 0.5;
      toplamHarcirah += harcirah;
      toplamYol      += 350;
      tarihOzet[data.tarih].harcirah += harcirah;
      tarihOzet[data.tarih].yol      += 350;
      const td = tarihOzet[data.tarih];
      if (td.isMaclarim && td.ay && aylikOzet[td.ay]) {
        aylikOzet[td.ay].harcirah += harcirah;
        aylikOzet[td.ay].yol      += 350;
      }
    }
    const toplamKazanc = toplamMacUcret + toplamHarcirah + toplamYol;

    // ── Gün özeti DOM enjeksiyonu ───────────────────────────────────
    const injectedPanels = new Set();
    macTablolari.forEach(tablo => {
      const panel = tablo.closest('.panel');
      if (!panel || injectedPanels.has(panel)) return;
      const tarih = panel?.querySelector('.panel-title')?.textContent?.trim() || '';
      const d = tarihOzet[tarih];
      if (!d || d.mac === 0) return;
      injectedPanels.add(panel);

      const gunToplam = d.macUcret + d.harcirah + d.yol;
      const gunOzet   = document.createElement('div');
      gunOzet.className = 'ihk-gun-ozet';
      gunOzet.innerHTML = `
        <span>⚽ ${d.mac} maç &nbsp;<b style="color:#1d4ed8;">${tlFormat(d.macUcret)}</b></span>
        <span>🏨 Harcırah: <b style="color:#7c3aed;">${tlFormat(d.harcirah)}</b></span>
        <span>🚗 Yol: <b style="color:#b45309;">${tlFormat(d.yol)}</b></span>
        <span class="ihk-gun-toplam">Toplam: ${tlFormat(gunToplam)}</span>
      `;
      (panel.querySelector('.panel-body') || panel).appendChild(gunOzet);
    });

    // ── MAÇLARIM özet paneli (aylık gruplu) ─────────────────────────────────
    if (maclarimBaslik && Object.keys(aylikOzet).length > 0) {
      const aylarHtml = Object.entries(aylikOzet).map(([ay, d]) => {
        const ayKey  = ay.replace(/[^a-zA-Z0-9]/g, '_');
        const toplam = d.macUcret + d.harcirah + d.yol;
        const gunRows = Object.entries(tarihOzet)
          .filter(([, td]) => td.isMaclarim && td.ay === ay)
          .map(([t, td]) => {
            const gToplam = td.macUcret + td.harcirah + td.yol;
            return `
            <tr class="ihk-gun-satir" data-aykey="${ayKey}" style="display:none;">
              <td style="padding:3px 10px 3px 26px;color:#94a3b8;font-size:10px;">↳ ${t}</td>
              <td style="padding:3px 10px;text-align:center;color:#94a3b8;">${td.mac}</td>
              <td style="padding:3px 10px;text-align:right;color:#c4b5fd;">${tlFormat(td.harcirah)}</td>
              <td style="padding:3px 10px;text-align:right;color:#d97706;">${tlFormat(td.yol)}</td>
              <td style="padding:3px 10px;text-align:right;color:#93c5fd;">${tlFormat(td.macUcret)}</td>
              <td style="padding:3px 10px;text-align:right;color:#86efac;">${tlFormat(gToplam)}</td>
            </tr>`;
          }).join('');
        return `
        <tr>
          <td style="padding:5px 10px;">
            <button type="button" class="ihk-toggle-btn" data-aykey="${ayKey}" style="border:none;background:none;cursor:pointer;padding:0;font-size:10px;color:#94a3b8;margin-right:4px;line-height:1;">▶</button>
            ${ay}
          </td>
          <td style="padding:5px 10px;text-align:center;">${d.mac}</td>
          <td style="padding:5px 10px;text-align:right;color:#7c3aed;">${tlFormat(d.harcirah)}</td>
          <td style="padding:5px 10px;text-align:right;color:#b45309;">${tlFormat(d.yol)}</td>
          <td style="padding:5px 10px;text-align:right;color:#1d4ed8;">${tlFormat(d.macUcret)}</td>
          <td style="padding:5px 10px;text-align:right;font-weight:700;color:#059669;">${tlFormat(toplam)}</td>
        </tr>
        ${gunRows}`;
      }).join('');

      const toplamSatir = `
        <tr style="background:#f1f5f9;border-top:2px solid #cbd5e1;">
          <td style="padding:6px 10px;font-weight:700;color:#1e293b;">TOPLAM</td>
          <td style="padding:6px 10px;text-align:center;font-weight:700;">${toplamMac}</td>
          <td style="padding:6px 10px;text-align:right;font-weight:700;color:#7c3aed;">${tlFormat(toplamHarcirah)}</td>
          <td style="padding:6px 10px;text-align:right;font-weight:700;color:#b45309;">${tlFormat(toplamYol)}</td>
          <td style="padding:6px 10px;text-align:right;font-weight:700;color:#1d4ed8;">${tlFormat(toplamMacUcret)}</td>
          <td style="padding:6px 10px;text-align:right;font-weight:700;color:#059669;">${tlFormat(toplamKazanc)}</td>
        </tr>`;

      const ozelSatirlar = Object.entries(ozelKategoriler);
      const ozelHtml = ozelSatirlar.length > 0 ? `
        <div style="margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;">
          <div style="font-size:10px;color:#94a3b8;font-weight:600;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:6px;">Özel Turnuvalar</div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            ${ozelSatirlar.map(([k, d]) => `
            <tr>
              <td style="padding:4px 12px;color:#92400e;font-weight:500;">${k}</td>
              <td style="padding:4px 12px;text-align:center;color:#64748b;">${d.mac}</td>
              <td style="padding:4px 12px;text-align:right;color:#f59e0b;font-weight:600;">${tlFormat(d.ucret)}</td>
            </tr>`).join('')}
          </table>
        </div>` : '';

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
              <div style="font-size:20px;font-weight:700;color:#059669;line-height:1.2;">${tlFormat(toplamKazanc)}</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px;">Toplam Kazanç</div>
            </div>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:11px;min-width:380px;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="padding:6px 10px;text-align:left;color:#475569;font-weight:600;">Ay</th>
                  <th style="padding:6px 10px;text-align:center;color:#475569;font-weight:600;">Maç</th>
                  <th style="padding:6px 10px;text-align:right;color:#7c3aed;font-weight:600;">Harcırah</th>
                  <th style="padding:6px 10px;text-align:right;color:#b45309;font-weight:600;">Yol</th>
                  <th style="padding:6px 10px;text-align:right;color:#1d4ed8;font-weight:600;">Maç Ücreti</th>
                  <th style="padding:6px 10px;text-align:right;color:#059669;font-weight:600;">Toplam</th>
                </tr>
              </thead>
              <tbody>${aylarHtml}</tbody>
              <tfoot>${toplamSatir}</tfoot>
            </table>
          </div>
          ${ozelHtml}
        </div>
      `;

      maclarimBaslik.parentNode.insertBefore(ozetEl, maclarimBaslik.nextElementSibling);

      ozetEl.querySelectorAll('.ihk-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          ihkRunning = true;
          const ayKey      = btn.dataset.aykey;
          const isExpanded = btn.dataset.expanded === '1';
          ozetEl.querySelectorAll(`.ihk-gun-satir[data-aykey="${ayKey}"]`).forEach(tr => {
            tr.style.display = isExpanded ? 'none' : '';
          });
          btn.dataset.expanded = isExpanded ? '0' : '1';
          btn.textContent = isExpanded ? '▶' : '▼';
          requestAnimationFrame(() => { ihkRunning = false; });
        });
      });
    }

    // ── BÜLTEN Haftalık Özet paneli (gün bazlı) ───────────────────────────────
    const bultenOzetEntries = Object.entries(tarihOzet).filter(([, d]) => !d.isMaclarim);
    console.log('[IHK] bultenBaslik:', bultenBaslik?.tagName, bultenBaslik?.className);
    console.log('[IHK] bultenOzetEntries:', bultenOzetEntries.length, bultenOzetEntries.map(([t,d])=>`${t}:mac=${d.mac}`));
    console.log('[IHK] aylikOzet keys:', Object.keys(aylikOzet));

    if (bultenBaslik && bultenOzetEntries.length > 0) {
      const bMac    = bultenOzetEntries.reduce((s, [, d]) => s + d.mac, 0);
      const bKazanc = bultenOzetEntries.reduce((s, [, d]) => s + d.macUcret + d.harcirah + d.yol, 0);

      const haftalikRows = bultenOzetEntries.map(([t, d]) => {
        const toplam = d.macUcret + d.harcirah + d.yol;
        return `
        <tr>
          <td style="padding:5px 10px;">${t}</td>
          <td style="padding:5px 10px;text-align:center;">${d.mac}</td>
          <td style="padding:5px 10px;text-align:right;color:#7c3aed;">${tlFormat(d.harcirah)}</td>
          <td style="padding:5px 10px;text-align:right;color:#b45309;">${tlFormat(d.yol)}</td>
          <td style="padding:5px 10px;text-align:right;color:#1d4ed8;">${tlFormat(d.macUcret)}</td>
          <td style="padding:5px 10px;text-align:right;font-weight:700;color:#059669;">${tlFormat(toplam)}</td>
        </tr>`;
      }).join('');

      const haftalikEl = document.createElement('div');
      haftalikEl.className = 'ihk-ozet-panel panel panel-flat';
      haftalikEl.innerHTML = `
        <div class="panel-heading" style="background:#cbd5e1;padding:9px 16px;border-bottom:1px solid #94a3b8;border-left:3px solid #1e293b;">
          <h5 class="panel-title" style="color:#1e293b;margin:0;font-size:12px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;">Haftalık Özet</h5>
        </div>
        <div class="panel-body" style="padding:14px 16px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <div style="background:#dbeafe;border:1px solid #93c5fd;border-radius:8px;padding:8px 16px;text-align:center;flex:1;min-width:80px;">
              <div style="font-size:20px;font-weight:700;color:#1d4ed8;line-height:1.2;">${bMac}</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px;">Haftalık Maç</div>
            </div>
            <div style="background:#d1fae5;border:1px solid #6ee7b7;border-radius:8px;padding:8px 16px;text-align:center;flex:1;min-width:100px;">
              <div style="font-size:20px;font-weight:700;color:#059669;line-height:1.2;">${tlFormat(bKazanc)}</div>
              <div style="font-size:10px;color:#64748b;margin-top:2px;">Haftalık Kazanç</div>
            </div>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:11px;min-width:380px;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="padding:6px 10px;text-align:left;color:#475569;font-weight:600;">Tarih</th>
                  <th style="padding:6px 10px;text-align:center;color:#475569;font-weight:600;">Maç</th>
                  <th style="padding:6px 10px;text-align:right;color:#7c3aed;font-weight:600;">Harcırah</th>
                  <th style="padding:6px 10px;text-align:right;color:#b45309;font-weight:600;">Yol</th>
                  <th style="padding:6px 10px;text-align:right;color:#1d4ed8;font-weight:600;">Maç Ücreti</th>
                  <th style="padding:6px 10px;text-align:right;color:#059669;font-weight:600;">Toplam</th>
                </tr>
              </thead>
              <tbody>${haftalikRows}</tbody>
            </table>
          </div>
        </div>
      `;

      const ilkMacPaneli = [...macTablolari].map(t => t.closest('.panel')).find(Boolean);
      if (ilkMacPaneli) {
        ilkMacPaneli.parentNode.insertBefore(haftalikEl, ilkMacPaneli);
      } else {
        bultenBaslik.parentNode.insertBefore(haftalikEl, bultenBaslik.nextElementSibling);
      }
    }

    // Kendi DOM değişikliklerimizden sonra observer'ı serbest bırak
    requestAnimationFrame(() => { ihkRunning = false; });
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
    if (bekliyor || ihkRunning) return;
    bekliyor = true;
    setTimeout(() => { bekliyor = false; calistir(); }, 700);
  });
  observer.observe(document.querySelector('.content-wrapper') || document.body, {
    childList: true,
    subtree: true
  });

})();
