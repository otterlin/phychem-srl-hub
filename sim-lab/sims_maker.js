// =========================================================================
// 創客與科技專題互動模擬引擎（主題 01：#56 3D 列印 — FDM・光固化・Onshape 建模切片）
// =========================================================================
(function(E) {

  // #56 3d-printing: FDM 熱熔切片與 45° 支撐・光固化 MSLA 405nm 倒吊曝光・Onshape 參數化 CAD 轉 STL
  E['3d-printing'] = {
    principle: '3D 列印＝積層製造（分層堆疊）：Onshape 參數化建模(STL) → 切片轉 G-code（層高・壁厚・填充・45°支撐）→ FDM熱熔PLA 或 光固化405nm UV樹脂',
    formula: '總層數 ＝ 模型高度 ÷ 層高 ｜ 層高減半 ➔ 精細度倍增・時間倍增 ｜ 懸垂角 ＞ 45° 必加支撐！',
    missions: [
      '在「🧵 FDM 切片與熱熔列印」把層高從 0.20 mm 調成 0.10 mm 與 0.30 mm：觀察總層數與列印時間如何成反比變化；再將懸垂角調至 60° 觀察綠色支撐如何自動生成防「炒麵」！',
      '切換「💜 光固化 MSLA 與二次固化」：觀察 405nm 紫光透過 LCD 光罩整層面曝光倒吊成型（0.05 mm 極細無層紋），並將「後處理進度」滑到 100% 體驗 IPA 清洗＋UV 二次固化！',
      '切換「📐 Onshape 參數化建模 → STL」：拖曳長、寬、高與圓角參數，即時觀察 2D 約束草圖擠出實體並三角化為 STL 網格的過程！'
    ],
    modes: [
      { id: 'fdm',     label: '🧵 FDM 切片・層高・45°支撐' },
      { id: 'msla',    label: '💜 光固化 MSLA 與二次固化' },
      { id: 'onshape', label: '📐 Onshape 參數化建模→STL' }
    ],
    controls: [
      { id: 'layerH',   label: 'FDM 切片層高（越薄越精細）', type: 'range', min: 0.10, max: 0.30, step: 0.05, value: 0.20, unit: ' mm', mode: 'fdm' },
      { id: 'infill',   label: '內部填充率 Infill', type: 'range', min: 10, max: 80, step: 10, value: 20, unit: ' %', mode: 'fdm' },
      { id: 'overhang', label: '模型懸垂傾斜角（>45° 必加支撐）', type: 'range', min: 20, max: 70, step: 5, value: 55, unit: '°', mode: 'fdm' },
      { id: 'slaLayer', label: '光固化層厚（極致精細）', type: 'range', min: 0.025, max: 0.10, step: 0.025, value: 0.05, unit: ' mm', mode: 'msla' },
      { id: 'postStep', label: '後處理階段（0=曝光｜50=IPA洗｜100=UV固化）', type: 'range', min: 0, max: 100, step: 50, value: 0, unit: '%', mode: 'msla' },
      { id: 'cadLen',   label: 'Onshape 變數 #L（長度）', type: 'range', min: 30, max: 90, step: 5, value: 60, unit: ' mm', mode: 'onshape' },
      { id: 'cadH',     label: 'Onshape 擠出高度 #H', type: 'range', min: 10, max: 50, step: 5, value: 30, unit: ' mm', mode: 'onshape' },
      { id: 'fillet',   label: '圓角半徑 Fillet', type: 'range', min: 0, max: 14, step: 2, value: 6, unit: ' mm', mode: 'onshape' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const t = st.t;

      if (p.mode === 'fdm') {
        const lh = p.layerH, inf = p.infill, ang = p.overhang;
        const needSup = ang > 45;
        // Printer gantry & heated bed
        c.fillStyle = '#334155'; c.fillRect(90, 388, 390, 20);
        c.fillStyle = '#ef4444'; c.fillRect(105, 382, 360, 6); // 60°C heated bed glow
        HLP.text(c, '🔥 60°C 熱床平台（首層調平壓合）', 285, 424, { size: 12, bold: true, align: 'center', color: '#fca5a5' });

        // Build progress layers
        const prog = (t * 0.22) % 1;
        const totalVisLayers = Math.round(28 / (lh / 0.15));
        const curVisLayers = Math.max(2, Math.floor(prog * totalVisLayers));
        const layerPx = 210 / totalVisLayers;
        const baseX = 165, baseY = 382, baseW = 140;
        const dxPerLayer = Math.tan(((ang - 15) * Math.PI) / 180) * layerPx * 0.68;

        // Draw green tree/grid support if overhang > 45°
        if (needSup) {
          c.fillStyle = 'rgba(74,222,128,0.28)';
          c.strokeStyle = '#4ade80'; c.lineWidth = 1.4;
          const topShift = dxPerLayer * curVisLayers;
          c.beginPath();
          c.moveTo(baseX + baseW, baseY);
          c.lineTo(baseX + baseW + topShift, baseY);
          c.lineTo(baseX + baseW + topShift, baseY - curVisLayers * layerPx);
          c.lineTo(baseX + baseW, baseY);
          c.closePath(); c.fill(); c.stroke();
          HLP.text(c, '🌲 自動支撐材', baseX + baseW + topShift * 0.55, baseY - curVisLayers * layerPx * 0.35, { size: 11, bold: true, align: 'center', color: '#86efac' });
        }

        // Draw extruded PLA layers (orange with visible layer striations!)
        for (let i = 0; i < curVisLayers; i++) {
          const ly = baseY - (i + 1) * layerPx;
          const lx = baseX + i * dxPerLayer * 0.2;
          const lw = baseW + i * dxPerLayer * 0.8;
          c.fillStyle = i % 2 === 0 ? '#f97316' : '#ea580c';
          c.fillRect(lx, ly, lw, Math.max(1.2, layerPx - 0.6));
        }

        // Moving 200°C Brass Nozzle
        const topY = baseY - curVisLayers * layerPx;
        const topW = baseW + curVisLayers * dxPerLayer * 0.8;
        const nozX = baseX + curVisLayers * dxPerLayer * 0.2 + ((Math.sin(t * 7) + 1) / 2) * topW;
        c.fillStyle = '#64748b'; c.fillRect(90, topY - 46, 390, 10); // X-axis rail
        c.fillStyle = '#eab308';
        c.beginPath(); c.moveTo(nozX - 10, topY - 18); c.lineTo(nozX + 10, topY - 18); c.lineTo(nozX + 3, topY); c.lineTo(nozX - 3, topY); c.closePath(); c.fill();
        c.fillStyle = '#38bdf8'; c.fillRect(nozX - 16, topY - 42, 32, 24);
        HLP.text(c, '200°C PLA 噴頭', nozX, topY - 56, { size: 12, bold: true, align: 'center', color: '#fde047' });

        // Right panel: Internal Infill Preview + G-code live monitor
        HLP.rrect(c, 525, 62, 340, 178, 12, 'rgba(15,23,42,0.9)', 'rgba(56,189,248,0.4)', 1.5);
        HLP.text(c, `🔎 切片剖面透視：內部填充率 ${inf}%`, 544, 86, { size: 14, bold: true, color: '#7dd3fc' });
        const gx = 550, gy = 104, gw = 160, gh = 118;
        c.strokeStyle = '#f97316'; c.lineWidth = 4; c.strokeRect(gx, gy, gw, gh);
        const step = Math.max(10, Math.round(48 - inf * 0.45));
        c.save(); c.beginPath(); c.rect(gx + 2, gy + 2, gw - 4, gh - 4); c.clip();
        c.strokeStyle = 'rgba(251,146,60,0.75)'; c.lineWidth = 1.6;
        for (let k = -gh; k < gw + gh; k += step) {
          c.beginPath(); c.moveTo(gx + k, gy); c.lineTo(gx + k + gh, gy + gh); c.stroke();
          c.beginPath(); c.moveTo(gx + k + gh, gy); c.lineTo(gx + k, gy + gh); c.stroke();
        }
        c.restore();
        HLP.text(c, inf <= 25 ? '✅ 黃金省料\n15-20% 就夠強!' : '⚠️ 偏高填充\n耗材時間大增', 725, 145, { size: 12, bold: true, color: inf <= 25 ? '#4ade80' : '#fb923c' });

        // G-code box
        HLP.rrect(c, 525, 256, 340, 150, 12, 'rgba(9,15,30,0.92)', 'rgba(167,139,250,0.45)', 1.5);
        HLP.text(c, '💻 即時 G-code 切片指令', 544, 280, { size: 13.5, bold: true, color: '#c4b5fd' });
        const curZ = (curVisLayers * lh).toFixed(2);
        HLP.text(c, `M104 S200 ; 加熱噴頭至 200°C (PLA)`, 544, 308, { size: 11.5, color: '#fde047' });
        HLP.text(c, `M140 S60  ; 加熱熱床至 60°C 防翹邊`, 544, 330, { size: 11.5, color: '#fca5a5' });
        HLP.text(c, `G1 Z${curZ} X${nozX.toFixed(1)} E${(curVisLayers * 1.4).toFixed(1)}`, 544, 352, { size: 11.5, color: '#4ade80' });
        HLP.text(c, needSup ? `⚠️ 懸垂 ${ang}° > 45° ➔ 已自動插入支撐路徑!` : `✅ 懸垂 ${ang}° ≤ 45° ➔ 免支撐直接成型!`, 544, 380, { size: 12, bold: true, color: needSup ? '#fde047' : '#4ade80' });
        HLP.badge(c, `🧵 FDM 熔融沉積：層高 ${lh.toFixed(2)} mm ｜ 懸垂角 ${ang}°`, 24, 24, 'rgba(234,88,12,0.28)', '#fed7aa');
      } else if (p.mode === 'msla') {
        const sl = p.slaLayer, step = p.postStep;
        // Left: MSLA Resin Vat + 405nm UV LCD + Inverted Rising Build Plate
        const lift = ((t * 0.25) % 1) * 110;
        // UV Lamp Base & Monochrome LCD mask
        c.fillStyle = '#1e1b4b'; c.fillRect(100, 325, 320, 75);
        c.fillStyle = '#a855f7'; c.fillRect(130, 315, 260, 10); // 405nm UV LCD
        // Glowing 405nm UV rays shooting UP!
        const uvAlpha = 0.22 + 0.16 * Math.sin(t * 6);
        c.fillStyle = `rgba(192,132,252,${uvAlpha})`;
        c.beginPath(); c.moveTo(175, 315); c.lineTo(345, 315); c.lineTo(325, 250 - lift * 0.4); c.lineTo(195, 250 - lift * 0.4); c.closePath(); c.fill();
        // Resin Vat filled with translucent resin
        c.fillStyle = 'rgba(139,92,246,0.35)'; c.fillRect(120, 265, 280, 50);
        c.strokeStyle = '#c084fc'; c.lineWidth = 2.5; c.strokeRect(120, 255, 280, 60);
        // Inverted Build Plate + Upside-down Miniature Figurine emerging!
        const plateY = 175 - lift * 0.65;
        c.fillStyle = '#94a3b8'; c.fillRect(250, 50, 20, plateY - 50); // Z-axis rod
        c.fillStyle = '#cbd5e1'; c.fillRect(170, plateY, 180, 14);
        // Upside-down smooth resin sculpture hanging under plate
        const modelH = 30 + lift * 0.65;
        c.fillStyle = '#ddd6fe';
        c.beginPath(); c.moveTo(215, plateY + 14); c.lineTo(305, plateY + 14); c.lineTo(285, plateY + 14 + modelH); c.lineTo(235, plateY + 14 + modelH); c.closePath(); c.fill();
        HLP.text(c, '💜 405nm UV 黑白 LCD 整層面曝光', 260, 366, { size: 13, bold: true, align: 'center', color: '#e9d5ff' });
        HLP.text(c, '倒吊平台緩慢拉升成型', 260, plateY - 12, { size: 12, bold: true, align: 'center', color: '#7dd3fc' });

        // Right: 3-Step Safety Post-Processing Pipeline
        HLP.rrect(c, 475, 65, 390, 330, 14, 'rgba(15,23,42,0.92)', 'rgba(192,132,252,0.45)', 1.5);
        HLP.text(c, '🛡️ 光固化安全後處理標準流程', 498, 96, { size: 15, bold: true, color: '#e9d5ff' });
        const steps = [
          { thr: 0,   ic: '💜', t: '1. 405nm 倒吊曝光成型', d: `層厚 ${sl.toFixed(3)} mm 極細無層紋！表面尚沾未固化液態樹脂` },
          { thr: 50,  ic: '🧤', t: '2. 戴丁腈手套 ＋ IPA 酒精清洗', d: '通風處洗除黏膩樹脂並趁微韌先拆除細點支撐！' },
          { thr: 100, ic: '☀️', t: '3. UV 二次固化箱照光硬化', d: '100% 聚合硬化安全乾爽！廢洗液日曬硬化禁倒水槽！' }
        ];
        steps.forEach((s, i) => {
          const active = step >= s.thr;
          const by = 122 + i * 86;
          HLP.rrect(c, 496, by, 348, 72, 10, active ? 'rgba(124,58,237,0.3)' : 'rgba(30,41,59,0.55)', active ? '#c084fc' : 'rgba(148,163,184,0.25)', active ? 2 : 1);
          HLP.text(c, `${s.ic} ${s.t}`, 512, by + 24, { size: 13.5, bold: true, color: active ? '#fde047' : '#94a3b8' });
          HLP.text(c, s.d, 512, by + 49, { size: 11.5, color: active ? '#e2e8f0' : '#64748b' });
        });
        HLP.badge(c, `💜 光固化 MSLA：層厚 ${sl.toFixed(3)} mm（比 FDM 精細 ${Math.round(0.2 / sl)} 倍！）`, 24, 24, 'rgba(147,51,234,0.32)', '#f3e8ff');
      } else {
        // Onshape Parametric Sketch -> Extrude + Fillet -> STL Mesh!
        const L = p.cadLen, ch = p.cadH, fil = p.fillet;
        // Left: 2D Sketch with blue/black constraints
        HLP.rrect(c, 42, 72, 250, 315, 12, 'rgba(15,23,42,0.9)', 'rgba(56,189,248,0.45)', 1.5);
        HLP.text(c, '1️⃣ Onshape 2D 草圖(完全約束)', 167, 98, { size: 13.5, bold: true, align: 'center', color: '#7dd3fc' });
        const sw = L * 1.9, sh = 95, sx = 167 - sw / 2, sy = 175;
        HLP.rrect(c, sx, sy, sw, sh, fil * 1.6, 'rgba(56,189,248,0.18)', '#f8fafc', 2.8);
        c.fillStyle = '#091526'; c.beginPath(); c.arc(sx + 24, sy + sh / 2, 11, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#f8fafc'; c.lineWidth = 2; c.stroke();
        HLP.text(c, `尺寸 #L = ${L} mm（黑線鎖定）`, 167, sy + sh + 26, { size: 12, bold: true, align: 'center', color: '#4ade80' });
        HLP.text(c, `圓角 Fillet = R${fil} mm`, 167, sy + sh + 48, { size: 12, align: 'center', color: '#fde047' });

        HLP.arrow(c, 300, 230, 336, 230, '#facc15', 3);

        // Middle: 3D Isometric Extruded Solid
        HLP.rrect(c, 344, 72, 250, 315, 12, 'rgba(15,23,42,0.9)', 'rgba(74,222,128,0.45)', 1.5);
        HLP.text(c, '2️⃣ Extrude 擠出立體特徵', 469, 98, { size: 13.5, bold: true, align: 'center', color: '#86efac' });
        const ew = L * 1.7, eh = ch * 2.2, ex = 469 - ew / 2, ey = 285 - eh;
        // Top isometric face
        c.fillStyle = '#38bdf8';
        c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + 28, ey - 24); c.lineTo(ex + ew + 28, ey - 24); c.lineTo(ex + ew, ey); c.closePath(); c.fill();
        // Right side face
        c.fillStyle = '#0369a1';
        c.beginPath(); c.moveTo(ex + ew, ey); c.lineTo(ex + ew + 28, ey - 24); c.lineTo(ex + ew + 28, ey - 24 + eh); c.lineTo(ex + ew, ey + eh); c.closePath(); c.fill();
        // Front face
        c.fillStyle = '#0284c7'; c.fillRect(ex, ey, ew, eh);
        c.strokeStyle = '#e0f2fe'; c.lineWidth = 1.6; c.strokeRect(ex, ey, ew, eh);
        HLP.text(c, `擠出高度 #H = ${ch} mm`, 469, 325, { size: 12.5, bold: true, align: 'center', color: '#fde047' });
        HLP.text(c, `體積 ≈ ${((L * 35 * ch) / 1000).toFixed(1)} cm³`, 469, 348, { size: 12, align: 'center', color: '#cbd5e1' });

        HLP.arrow(c, 602, 230, 638, 230, '#facc15', 3);

        // Right: STL Triangle Mesh Export
        HLP.rrect(c, 646, 72, 224, 315, 12, 'rgba(15,23,42,0.9)', 'rgba(250,204,21,0.45)', 1.5);
        HLP.text(c, '3️⃣ 匯出 STL 三角網格', 758, 98, { size: 13.5, bold: true, align: 'center', color: '#fde047' });
        const mx = 678, my = 148, mw = 160, mh = 130;
        const cols = 4, rows = 4;
        c.strokeStyle = '#4ade80'; c.lineWidth = 1.3;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const x0 = mx + (col / cols) * mw, y0 = my + (r / rows) * mh;
            const x1 = mx + ((col + 1) / cols) * mw, y1 = my + ((r + 1) / rows) * mh;
            c.strokeRect(x0, y0, x1 - x0, y1 - y0);
            c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
          }
        }
        const tris = Math.round(120 + fil * 48 + L * 2);
        HLP.text(c, `三角面數：約 ${tris} 面`, 758, 308, { size: 12.5, bold: true, align: 'center', color: '#86efac' });
        HLP.text(c, '⚠️ 記得匯出單位選 mm！', 758, 334, { size: 12, bold: true, align: 'center', color: '#fda4af' });
        HLP.text(c, '➔ 再送切片軟體轉 G-code', 758, 358, { size: 11.5, align: 'center', color: '#cbd5e1' });
        HLP.badge(c, '📐 Onshape 雲端參數化建模：修改變數數值 ➔ 實體與 STL 同步自動更新！', 24, 24, 'rgba(2,132,199,0.28)', '#e0f2fe');
      }
    },
    readouts(st, p) {
      if (p.mode === 'fdm') {
        const layers = Math.round(40 / p.layerH);
        const mins = Math.round((48 * (0.2 / p.layerH)) * (0.85 + p.infill / 120) * (p.overhang > 45 ? 1.18 : 1.0));
        return [
          { label: '總切片層數（高40mm）', value: `${layers} 層`, color: '#38bdf8' },
          { label: '預估列印時間', value: `${mins} 分鐘`, color: '#facc15' },
          { label: '45° 懸垂支撐判定', value: p.overhang > 45 ? '⚠️ 需開啟支撐' : '✅ 免支撐直印', color: p.overhang > 45 ? '#fb7185' : '#4ade80' },
          { label: '推薦 PLA 噴頭／熱床', value: '200°C / 60°C', color: '#fb923c' }
        ];
      }
      if (p.mode === 'msla') {
        const layers = Math.round(40 / p.slaLayer);
        return [
          { label: '光固化層厚', value: `${p.slaLayer.toFixed(3)} mm`, color: '#c084fc' },
          { label: '總曝光層數（高40mm）', value: `${layers} 層`, color: '#38bdf8' },
          { label: '表面安全狀態', value: p.postStep >= 100 ? '✅ 已二次固化安全觸摸' : '⚠️ 未固化！務必戴丁腈手套', color: p.postStep >= 100 ? '#4ade80' : '#fb7185' }
        ];
      }
      return [
        { label: 'Onshape 參數尺寸', value: `${p.cadLen} × 35 × ${p.cadH} mm`, color: '#38bdf8' },
        { label: '圓角半徑 Fillet', value: `R${p.fillet} mm`, color: '#facc15' },
        { label: '標準匯出格式', value: 'STL / 3MF（單位 mm）', color: '#4ade80' }
      ];
    }
  };

  // #57 laser-cutting: 雷射焦距功率速度切透模擬・Kerf 割縫補償卡榫緊配合・圖層加工順序與 PVC 防毒安全
  E['laser-cutting'] = {
    principle: 'CO₂ 雷射聚焦氣化（減材製造）：向量檔（SVG/DXF）切割、點陣圖（PNG）雕刻；先雕→內孔→外框防跑位；Kerf 補償達免膠緊配合；嚴禁切 PVC！',
    formula: '切割能量密度 ∝ 功率 ÷ (速度 × 光斑面積) ｜ 緊配合補償 ＝ 實測板厚 ＋ Kerf（~0.15 mm）',
    missions: [
      '在「🔥 焦距・功率×速度切透」先調至失焦（±5 mm）觀察光斑變粗切不穿，再歸零對焦並調整功率 65%、速度 20 mm/s 找出剛好切透 3 mm 木板又低焦痕的黃金參數！',
      '切換「🧩 Kerf 割縫補償與指接卡榫」：先將補償值設為 0.00 mm 觀察卡榫鬆垮脫落，再調至 0.15 mm 達成完美免膠緊配合（Press-fit）！',
      '切換「🎨 加工順序與 PVC 毒材警報」：比較「先雕→內孔→外框 ✅」與「先切外框 ❌ 工件掉落歪斜」，再切換 PVC 塑膠體驗劇毒氯氣安全攔截！'
    ],
    modes: [
      { id: 'cut',   label: '🔥 焦距・功率×速度切透' },
      { id: 'kerf',  label: '🧩 Kerf 割縫與卡榫緊配合' },
      { id: 'order', label: '🎨 圖層加工順序 & PVC安全' }
    ],
    controls: [
      { id: 'power',  label: '雷射輸出功率 Power', type: 'range', min: 15, max: 100, step: 5, value: 65, unit: ' %', mode: 'cut' },
      { id: 'speed',  label: '雷射頭移動速度 Speed', type: 'range', min: 10, max: 60, step: 5, value: 20, unit: ' mm/s', mode: 'cut' },
      { id: 'defoc',  label: '對焦高度偏差（0 = 精準對焦！）', type: 'range', min: -6, max: 6, step: 1, value: 0, unit: ' mm', mode: 'cut' },
      { id: 'kerf',   label: '雷射光束實測割縫 Kerf', type: 'range', min: 0.10, max: 0.25, step: 0.05, value: 0.15, unit: ' mm', mode: 'kerf' },
      { id: 'comp',   label: '設計圖 Kerf 補償值', type: 'range', min: 0.00, max: 0.30, step: 0.05, value: 0.15, unit: ' mm', mode: 'kerf' },
      { id: 'seqBad', label: '加工順序（0=先雕→內孔→外框✅｜1=誤先切外框❌）', type: 'range', min: 0, max: 1, step: 1, value: 0, unit: '', mode: 'order' },
      { id: 'matId',  label: '測試板材（0=椴木✅｜1=壓克力✅｜2=PVC 🚫）', type: 'range', min: 0, max: 2, step: 1, value: 0, unit: '', mode: 'order' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const t = st.t;

      if (p.mode === 'cut') {
        const pwr = p.power, spd = p.speed, df = Math.abs(p.defoc);
        const spot = 0.15 + df * 0.14; // mm
        const energyIdx = (pwr / spd) / (1 + df * 0.45);
        const depth = Math.min(3.0, Math.max(0.2, energyIdx * 1.15));
        const thru = depth >= 2.95;
        const scorch = Math.min(1, Math.max(0, (energyIdx - 3.2) * 0.22 + df * 0.12));

        // Laser head + Focusing lens shifting vertically by defoc
        const headX = 160 + ((t * spd * 3.5) % 440);
        const lensY = 125 + p.defoc * 6;
        c.fillStyle = '#475569'; c.fillRect(90, lensY - 48, 600, 12); // gantry rail
        c.fillStyle = '#334155'; c.fillRect(headX - 24, lensY - 42, 48, 46);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.ellipse(headX, lensY + 4, 18, 6, 0, 0, Math.PI * 2); c.fill(); // ZnSe focus lens
        HLP.text(c, 'CO₂ 聚焦透鏡', headX, lensY - 56, { size: 12, bold: true, align: 'center', color: '#7dd3fc' });

        // 3mm Basswood board cross-section
        const boardTop = 260, boardH = 96; // 96px = 3.0mm
        c.fillStyle = '#b45309'; c.fillRect(110, boardTop, 560, boardH);
        c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.strokeRect(110, boardTop, 560, boardH);
        // Honeycomb bed underneath
        c.fillStyle = '#1e293b'; c.fillRect(110, boardTop + boardH, 560, 26);
        HLP.text(c, '3.0 mm 椴木夾板剖面（下方蜂巢工作網）', 390, boardTop + boardH + 46, { size: 12.5, bold: true, align: 'center', color: '#cbd5e1' });

        // Laser converging beam cone from lens to focal point (boardTop + p.defoc*8)
        const beamW = Math.max(2, spot * 16);
        c.fillStyle = 'rgba(244,63,94,0.45)';
        c.beginPath();
        c.moveTo(headX - 14, lensY + 8); c.lineTo(headX + 14, lensY + 8);
        c.lineTo(headX + beamW / 2, boardTop); c.lineTo(headX - beamW / 2, boardTop); c.closePath(); c.fill();

        // Cut kerf trail behind headX
        const cutPx = (depth / 3.0) * boardH;
        c.fillStyle = scorch > 0.35 ? '#09090b' : '#451a03';
        c.fillRect(160, boardTop, Math.max(0, headX - 160), cutPx);
        // Bright glowing plasma spark at cut point
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(headX, boardTop + Math.min(boardH, cutPx), 5 + Math.sin(t * 24) * 2, 0, Math.PI * 2); c.fill();

        // Right telemetry summary card
        HLP.rrect(c, 695, 76, 185, 290, 12, 'rgba(15,23,42,0.92)', thru ? '#4ade80' : '#fb7185', 1.8);
        HLP.text(c, '📊 即時切割診斷', 787, 104, { size: 13.5, bold: true, align: 'center', color: '#fde047' });
        HLP.text(c, `光斑寬度：${spot.toFixed(2)} mm`, 710, 142, { size: 12.5, color: df === 0 ? '#4ade80' : '#fb7185' });
        HLP.text(c, `實測切深：${depth.toFixed(1)} / 3.0 mm`, 710, 174, { size: 12.5, bold: true, color: thru ? '#4ade80' : '#facc15' });
        HLP.text(c, thru ? (scorch > 0.35 ? '⚠️ 切穿但焦黑過熱!' : '✅ 完美切穿潔淨!') : '❌ 未切穿！(降速/對焦)', 710, 212, { size: 12.5, bold: true, color: thru ? (scorch > 0.35 ? '#fb923c' : '#4ade80') : '#fb7185' });
        HLP.text(c, df === 0 ? '🎯 焦距：精準合焦' : `⚠️ 失焦偏差 ${p.defoc} mm`, 710, 250, { size: 12, color: df === 0 ? '#7dd3fc' : '#fda4af' });
        HLP.text(c, '💨 氣吹輔助：ON\n(壓制明火＋排煙)', 710, 300, { size: 12, color: '#86efac' });

        HLP.badge(c, `🔥 CO₂ 雷切模擬：功率 ${pwr}% ｜ 速度 ${spd} mm/s ｜ 焦距偏差 ${p.defoc} mm`, 24, 24, 'rgba(234,88,12,0.28)', '#fed7aa');
      } else if (p.mode === 'kerf') {
        const k = p.kerf, comp = p.comp;
        const diff = comp - k; // ~0 = perfect press-fit! <-0.04 loose, >+0.06 too tight!
        const status = Math.abs(diff) <= 0.04 ? 'perfect' : (diff < -0.04 ? 'loose' : 'tight');

        // Animate finger joint tab sliding into slot
        const slide = Math.min(1, ((t * 0.45) % 1.4));
        const gapPx = Math.max(0, -diff * 90);
        const tabX = 240, slotX = 520 - slide * (status === 'tight' ? 115 : 175);

        // Left Board with Finger Tab (凸榫)
        c.fillStyle = '#b45309'; c.fillRect(110, 145, 190, 180);
        c.fillStyle = '#d97706'; c.fillRect(300, 195 + gapPx / 2, 72, 80 - gapPx);
        c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.strokeRect(300, 195 + gapPx / 2, 72, 80 - gapPx);
        HLP.text(c, '木板 A（凸榫）', 205, 235, { size: 14, bold: true, align: 'center', color: '#fff' });

        // Right Board with Finger Slot (凹槽)
        c.fillStyle = '#0369a1';
        c.fillRect(slotX, 145, 190, 50);
        c.fillRect(slotX + 72, 195, 118, 80);
        c.fillRect(slotX, 275, 190, 50);
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2;
        c.strokeRect(slotX, 145, 190, 180);
        HLP.text(c, '木板 B（凹槽）', slotX + 130, 235, { size: 14, bold: true, align: 'center', color: '#fff' });

        // Fit Verdict Banner
        const msg = status === 'perfect' ? '✅ 黃金免膠緊配合（Press-fit）！凸榫與凹槽絲滑緊咬不鬆脫！'
          : status === 'loose' ? `❌ 補償不足（間隙 ${Math.abs(diff).toFixed(2)} mm）➔ 鬆垮搖晃一碰就散架！`
          : `⚠️ 補償過度（干涉 +${diff.toFixed(2)} mm）➔ 卡太死硬敲容易把木板撐裂！`;
        HLP.badge(c, msg, 40, 26, status === 'perfect' ? 'rgba(22,163,74,0.32)' : 'rgba(225,29,72,0.32)', status === 'perfect' ? '#86efac' : '#fda4af');
        HLP.text(c, `實測割縫 Kerf ＝ ${k.toFixed(2)} mm ｜ 設計圖補償 ＝ ${comp.toFixed(2)} mm ｜ 淨配合差 ＝ ${(diff >= 0 ? '+' : '') + diff.toFixed(2)} mm`, 450, 385, { size: 14, bold: true, align: 'center', color: '#fde047' });
      } else {
        const badSeq = p.seqBad === 1, mat = p.matId;
        if (mat === 2) {
          // PVC EMERGENCY LOCKOUT SCREEN
          c.fillStyle = 'rgba(159,18,57,0.45)'; c.fillRect(40, 60, W - 80, H - 100);
          c.strokeStyle = '#fb7185'; c.lineWidth = 4; c.strokeRect(40, 60, W - 80, H - 100);
          HLP.text(c, '🚨 絕對禁止切割 PVC（聚氯乙烯）緊急安全鎖定！', W / 2, 160, { size: 22, bold: true, align: 'center', color: '#fda4af' });
          HLP.text(c, 'PVC 遇 CO₂ 雷射高溫瞬間分解【劇毒氯氣 Cl₂】與【鹽酸霧 HCl】！', W / 2, 220, { size: 16, bold: true, align: 'center', color: '#fef08a' });
          HLP.text(c, '☠️ 嚴重危害師生呼吸道健康，並在一週內腐蝕整台雷切機金屬導軌與昂貴透鏡！', W / 2, 268, { size: 14.5, align: 'center', color: '#fecdd3' });
          HLP.text(c, '✅ 請立即改用「0 = 椴木夾板」或「1 = 透明壓克力（PMMA）」再啟動加工！', W / 2, 326, { size: 15, bold: true, align: 'center', color: '#86efac' });
          return;
        }
        const matCol = mat === 0 ? '#b45309' : 'rgba(56,189,248,0.28)';
        const stepIdx = Math.floor((t * 0.65) % 3); // 0, 1, 2
        // Base sheet
        c.fillStyle = matCol; c.fillRect(150, 95, 600, 290);
        c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.strokeRect(150, 95, 600, 290);
        // Keychain piece (shifts & tilts if badSeq and outer cut happened first!)
        const dropped = badSeq && stepIdx >= 1;
        c.save();
        c.translate(450 + (dropped ? 26 : 0), 240 + (dropped ? 18 : 0));
        if (dropped) c.rotate(0.16);
        HLP.rrect(c, -135, -75, 270, 150, 18, mat === 0 ? '#d97706' : 'rgba(125,211,252,0.35)', (badSeq || stepIdx === 2) ? '#ef4444' : 'rgba(239,68,68,0.35)', 3);
        // Inner hanging hole
        if ((!badSeq && stepIdx >= 1) || (badSeq && stepIdx >= 2)) {
          c.fillStyle = '#091526'; c.beginPath(); c.arc(-96, 0, 14, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#4ade80'; c.lineWidth = 2.5; c.stroke();
        }
        c.restore();
        // Laser engraving text fixed in machine coordinates (if piece dropped, engraving misses!)
        if ((!badSeq && stepIdx >= 0) || (badSeq && stepIdx >= 1)) {
          HLP.text(c, '★ MAKER 2026 ★', 468, 240, { size: 20, bold: true, align: 'center', color: '#1e1b4b' });
        }
        const stageLbl = badSeq
          ? ['❌ 錯誤第1步：先切紅線外框（木牌直接鬆脫掉落！）', '💥 錯誤第2步：掉落歪斜後才雕刻 ➔ 文字大偏移報銷！', '💥 錯誤第3步：內孔也整個歪掉！請務必把外框排最後！'][stepIdx]
          : ['✅ 第1步（黑）：木板固定不動 ➔ 精準掃描雕刻文字！', '✅ 第2步（綠）：切割內部掛孔 ➔ 本體仍相連不掉落！', '✅ 第3步（紅）：最後一刀切斷外框 ➔ 完美精準零跑位！'][stepIdx];
        HLP.badge(c, stageLbl, 36, 24, badSeq ? 'rgba(225,29,72,0.32)' : 'rgba(22,163,74,0.32)', badSeq ? '#fda4af' : '#86efac');
      }
    },
    readouts(st, p) {
      if (p.mode === 'cut') {
        const df = Math.abs(p.defoc), eIdx = (p.power / p.speed) / (1 + df * 0.45), d = Math.min(3.0, Math.max(0.2, eIdx * 1.15));
        return [
          { label: '切割深度（3mm板）', value: `${d.toFixed(1)} / 3.0 mm`, color: d >= 2.95 ? '#4ade80' : '#fb7185' },
          { label: '焦點光斑寬度', value: `${(0.15 + df * 0.14).toFixed(2)} mm`, color: df === 0 ? '#38bdf8' : '#fb7185' },
          { label: '切透判定', value: d >= 2.95 ? '✅ 完全切透' : '❌ 未切穿', color: d >= 2.95 ? '#4ade80' : '#facc15' }
        ];
      }
      if (p.mode === 'kerf') {
        const diff = p.comp - p.kerf;
        return [
          { label: '實測割縫 Kerf', value: `${p.kerf.toFixed(2)} mm`, color: '#fb923c' },
          { label: '設計補償值', value: `${p.comp.toFixed(2)} mm`, color: '#38bdf8' },
          { label: '卡榫配合結果', value: Math.abs(diff) <= 0.04 ? '✅ 免膠緊配合' : (diff < 0 ? '❌ 鬆垮脫落' : '⚠️ 過緊難敲'), color: Math.abs(diff) <= 0.04 ? '#4ade80' : '#fb7185' }
        ];
      }
      return [
        { label: '材料安全檢測', value: p.matId === 2 ? '🚫 PVC 劇毒禁切!' : (p.matId === 0 ? '✅ 椴木夾板安全' : '✅ 壓克力 PMMA 安全'), color: p.matId === 2 ? '#ef4444' : '#4ade80' },
        { label: '加工順序設定', value: p.seqBad === 0 ? '✅ 雕→內孔→外框' : '❌ 誤先切外框歪斜', color: p.seqBad === 0 ? '#4ade80' : '#fb7185' }
      ];
    }
  };

  // #58 onshape-3d: Onshape 3D 特徵工廠（新/新增/薄殼/旋轉/掃出）・Assembly 凸輪四結合動畫・608ZZ 陀螺環狀複製與層間受力
  E['onshape-3d'] = {
    principle: 'Onshape 雲端 CAD（單位必改 mm）：擠出【新(獨立Part2)】vs【新增(合併)】・旋轉/掃出馬克杯・游標卡尺量測・Assembly 凸輪四結合模擬・獨立零件 STL 匯出！',
    formula: '獨立零件必選「新(New)」｜馬克杯＝旋轉(杯身)＋掃出(把手)｜凸輪四結合＝緊固・滑動・轉動・相切',
    missions: [
      '在「🧩 特徵工廠（新/新增・薄殼・旋轉掃出）」切換「新(New)」與「新增(Add)」觀察零件是否分色獨立成 Part 2，再調整薄殼壁厚與馬克杯旋轉角度！',
      '切換「⚙️ Assembly 凸輪機構動態模擬」：拖曳凸輪偏心距與轉速，觀察【轉動＋滑動＋相切結合】如何帶動從動件往復運動且絕不互相穿透！',
      '切換「🌀 608ZZ 陀螺環狀複製 & 受力方向」：把環狀複製數從 3 瓣改為 5 瓣，並切換「平躺列印✅」vs「直立 90°列印❌」觀察層間受力斷裂風險！'
    ],
    modes: [
      { id: 'feat',    label: '🧩 特徵工廠（新/新增・掃出旋轉）' },
      { id: 'cam',     label: '⚙️ Assembly 凸輪四結合模擬' },
      { id: 'spinner', label: '🌀 608ZZ 陀螺環狀複製 & 層間受力' }
    ],
    controls: [
      { id: 'fType',   label: '特徵示範（0=擠出新/新增｜1=薄殼Shell｜2=馬克杯旋轉＋掃出）', type: 'range', min: 0, max: 2, step: 1, value: 0, unit: '', mode: 'feat' },
      { id: 'isNew',   label: '擠出選項（0=新增 Add 合併｜1=新 New 獨立 Part 2）', type: 'range', min: 0, max: 1, step: 1, value: 1, unit: '', mode: 'feat' },
      { id: 'wallMm',  label: '薄殼壁厚 / 把手伸入杯壁深度', type: 'range', min: 1, max: 6, step: 1, value: 3, unit: ' mm', mode: 'feat' },
      { id: 'camSpd',  label: '傳動軸「轉動結合」轉速', type: 'range', min: 1, max: 5, step: 1, value: 2, unit: 'x', mode: 'cam' },
      { id: 'camEcc',  label: '凸輪偏心距（決定行程振幅）', type: 'range', min: 12, max: 36, step: 4, value: 24, unit: ' mm', mode: 'cam' },
      { id: 'blades',  label: '608ZZ 陀螺「環狀複製排列」瓣數', type: 'range', min: 3, max: 6, step: 1, value: 3, unit: ' 瓣', mode: 'spinner' },
      { id: 'holeTol', label: '軸承孔設計公差（基準 Ø22.0 mm）', type: 'range', min: 0.0, max: 0.8, step: 0.2, value: 0.2, unit: ' mm', mode: 'spinner' },
      { id: 'badOri',  label: '3D 列印擺位（0=平躺層紋平行✅｜1=錯轉 90°易斷❌）', type: 'range', min: 0, max: 1, step: 1, value: 0, unit: '', mode: 'spinner' }
    ],
    init(st) { st.t = 0; st.hist = []; },
    update(dt, st, p) {
      st.t += dt;
      if (p.mode === 'cam') {
        const ang = st.t * (p.camSpd || 2) * 1.6;
        const disp = (p.camEcc || 24) * (1 - Math.cos(ang));
        st.hist = st.hist || [];
        st.hist.push(disp);
        if (st.hist.length > 140) st.hist.shift();
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const t = st.t;

      if (p.mode === 'feat') {
        const ft = Math.round(p.fType);
        if (ft === 0) {
          const isNew = Math.round(p.isNew) === 1;
          // Draw cube animal body (Part 1) + eye/ear (Part 2 if New, same color if Add)
          HLP.rrect(c, 150, 145, 220, 195, 16, '#1d4ed8', '#93c5fd', 2.5);
          HLP.text(c, 'Part 1：小動物身體 (50×50×50 mm)', 260, 365, { size: 13, bold: true, align: 'center', color: '#93c5fd' });
          const earFill = isNew ? '#f59e0b' : '#1d4ed8';
          const earStrk = isNew ? '#fde68a' : '#93c5fd';
          HLP.rrect(c, 165, 92, 54, 58, 12, earFill, earStrk, 2.2);
          HLP.rrect(c, 301, 92, 54, 58, 12, earFill, earStrk, 2.2);
          c.fillStyle = isNew ? '#22c55e' : '#3b82f6';
          c.beginPath(); c.arc(215, 215, 19, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(305, 215, 19, 0, Math.PI * 2); c.fill();
          HLP.rrect(c, 240, 260, 40, 22, 6, '#0f172a', '#64748b', 1.5);
          // Feature tree box on right
          HLP.rrect(c, 455, 86, 370, 285, 14, 'rgba(15,23,42,0.9)', isNew ? '#4ade80' : '#fb7185', 2);
          HLP.text(c, '📋 Onshape 左側特徵列與零件清單', 640, 114, { size: 14, bold: true, align: 'center', color: '#f8fafc' });
          HLP.rrect(c, 480, 138, 320, 42, 8, 'rgba(37,99,235,0.28)', '#60a5fa', 1.4);
          HLP.text(c, '🟦 Part 1（身體主體）', 500, 159, { size: 13, bold: true, color: '#bae6fd' });
          if (isNew) {
            HLP.rrect(c, 480, 190, 320, 42, 8, 'rgba(245,158,11,0.28)', '#facc15', 1.6);
            HLP.text(c, '🟨 Part 2（獨立眼睛／耳朵・可分開鏡射！）', 500, 211, { size: 12.5, bold: true, color: '#fef08a' });
            HLP.text(c, '✅ 選「新(New)」：長出獨立物件（不同顏色）', 485, 264, { size: 12.5, bold: true, color: '#86efac' });
            HLP.text(c, '✅ 3DP 認證雙塊配合題、多色分件必選！', 485, 290, { size: 12, color: '#cbd5e1' });
          } else {
            HLP.rrect(c, 480, 190, 320, 42, 8, 'rgba(225,29,72,0.18)', '#fb7185', 1.4);
            HLP.text(c, '⚠️ 只有 1 個 Part 1（全部熔在一起！）', 500, 211, { size: 12.5, bold: true, color: '#fda4af' });
            HLP.text(c, '❌ 選「新增(Add)」：直接熔併成同一塊！', 485, 264, { size: 12.5, bold: true, color: '#fda4af' });
            HLP.text(c, '⚠️ 無法單獨選取眼睛做實體鏡射或分開列印', 485, 290, { size: 12, color: '#cbd5e1' });
          }
          HLP.badge(c, '🧩 課本 Ch3 & 3DP TEST_1 核心：擠出「新(New)」vs「新增(Add)」', 24, 24, 'rgba(2,132,199,0.28)', '#bae6fd');
        } else if (ft === 1) {
          const wPx = p.wallMm * 7;
          HLP.rrect(c, 150, 100, 260, 240, 14, '#0284c7', '#7dd3fc', 2.5);
          HLP.rrect(c, 150 + wPx, 100 + wPx, 260 - wPx * 2, 240 - wPx, 8, '#0b1120', '#38bdf8', 1.8);
          HLP.text(c, `薄殼掏空壁厚 = ${p.wallMm} mm`, 280, 225, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
          HLP.rrect(c, 465, 105, 355, 230, 14, 'rgba(15,23,42,0.9)', '#2dd4bf', 1.8);
          HLP.text(c, '📦 薄殼（Shell）一鍵變衛生紙盒！', 642, 138, { size: 14, bold: true, align: 'center', color: '#5eead4' });
          HLP.text(c, '• 點選欲移除的開口面（如底部）', 488, 178, { size: 12.5, color: '#e2e8f0' });
          HLP.text(c, `• 設定壁厚 ${p.wallMm} mm 自動向內均勻抽空`, 488, 206, { size: 12.5, color: '#e2e8f0' });
          HLP.text(c, '• 若出現紅字報錯 ➔ 壁厚過大算不出', 488, 234, { size: 12.5, color: '#fde047' });
          HLP.text(c, '  調小薄殼厚度即可瞬間成功！', 488, 262, { size: 12.5, color: '#86efac' });
          HLP.badge(c, '📦 課本 Ch3-10 薄殼（Shell）：實心方塊一秒掏空成容器！', 24, 24, 'rgba(13,148,136,0.28)', '#99f6e4');
        } else {
          // Curved mug Revolve + Sweep handle
          const cx = 270, cy = 235;
          c.save();
          c.setLineDash([7, 5]); c.strokeStyle = '#facc15'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(cx, 72); c.lineTo(cx, 388); c.stroke();
          c.restore();
          HLP.text(c, '建構線旋轉軸 (Revolve 360°)', cx, 404, { size: 12, bold: true, align: 'center', color: '#fde047' });
          // Cup body
          c.fillStyle = 'rgba(56,189,248,0.28)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
          c.beginPath();
          c.moveTo(cx - 78, 118); c.quadraticCurveTo(cx - 96, 235, cx - 64, 345);
          c.lineTo(cx + 64, 345); c.quadraticCurveTo(cx + 96, 235, cx + 78, 118);
          c.closePath(); c.fill(); c.stroke();
          // Swept handle penetrating wall by wallMm
          const pen = p.wallMm >= 2 ? 14 : -10;
          c.strokeStyle = p.wallMm >= 2 ? '#fb923c' : '#ef4444'; c.lineWidth = 18; c.lineCap = 'round';
          c.beginPath();
          c.moveTo(cx + 76 - pen, 165);
          c.bezierCurveTo(cx + 165, 155, cx + 165, 305, cx + 72 - pen, 295);
          c.stroke();
          // Info card
          HLP.rrect(c, 475, 92, 355, 280, 14, 'rgba(15,23,42,0.9)', '#fb923c', 1.8);
          HLP.text(c, '☕ 課本 Ch4 曲線馬克杯雙絕技', 652, 122, { size: 14, bold: true, align: 'center', color: '#fed7aa' });
          HLP.text(c, '1️⃣ 杯身：半剖面繞建構線【旋轉 Revolve】', 495, 160, { size: 12.5, color: '#7dd3fc' });
          HLP.text(c, '2️⃣ 把手：Front 畫不規則曲線＋【相切】', 495, 188, { size: 12.5, color: '#fdba74' });
          HLP.text(c, '3️⃣ 平面點建虛擬面畫橢圓 ➔【掃出 Sweep】', 495, 216, { size: 12.5, color: '#fde047' });
          HLP.text(c, p.wallMm >= 2 ? '✅ 曲線已伸入杯壁內部 ➔ 完美合併杯身！' : '❌ 曲線未伸入杯壁 ➔ 留細縫變獨立懸空件！', 495, 260, { size: 12.5, bold: true, color: p.wallMm >= 2 ? '#4ade80' : '#fb7185' });
          HLP.text(c, '4️⃣ 杯口 R0.5 mm・把手 R8 mm 圓角完工！', 495, 296, { size: 12, color: '#cbd5e1' });
          HLP.badge(c, '☕ 課本 Ch4 馬克杯：旋轉(Revolve)＋掃出(Sweep)防脫落驗證', 24, 24, 'rgba(234,88,12,0.28)', '#fed7aa');
        }
      } else if (p.mode === 'cam') {
        const ang = t * p.camSpd * 1.6;
        const cx = 250, cy = 290, R = 58, ecc = p.camEcc;
        // Base frame (Fastened)
        HLP.rrect(c, 130, 350, 240, 44, 8, '#334155', '#94a3b8', 2);
        HLP.rrect(c, 224, 108, 52, 92, 6, '#334155', '#60a5fa', 2);
        HLP.text(c, '🔒 緊固結合 (基座)', 250, 372, { size: 12, bold: true, align: 'center', color: '#e2e8f0' });
        // Eccentric rotating cam (Revolute + Fastened on shaft)
        const camCx = cx + Math.sin(ang) * ecc;
        const camCy = cy - Math.cos(ang) * ecc;
        c.fillStyle = 'rgba(168,85,247,0.45)'; c.strokeStyle = '#c084fc'; c.lineWidth = 3;
        c.beginPath(); c.arc(camCx, camCy, R, 0, Math.PI * 2); c.fill(); c.stroke();
        // Shaft center (Revolute)
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx, cy, 11, 0, Math.PI * 2); c.fill();
        // Follower bottom tangent to cam top at x=cx
        const dx = cx - camCx;
        const dy = Math.sqrt(Math.max(1, R * R - dx * dx));
        const contactY = camCy - dy;
        // Follower rod (Slider)
        HLP.rrect(c, cx - 12, contactY - 145, 24, 145, 5, '#22c55e', '#bbf7d0', 2);
        HLP.rrect(c, cx - 32, contactY - 12, 64, 12, 4, '#4ade80', '#dcfce7', 1.5);
        // Contact tangent glow dot
        c.fillStyle = '#fb7185'; c.beginPath(); c.arc(cx, contactY, 7, 0, Math.PI * 2); c.fill();
        HLP.text(c, '↕️ 滑動結合', 340, 145, { size: 12, bold: true, color: '#86efac' });
        HLP.text(c, '🤝 相切結合', 340, contactY, { size: 12, bold: true, color: '#fda4af' });
        HLP.text(c, '🔁 轉動結合(+偏移6mm)', 355, cy + 4, { size: 12, bold: true, color: '#fde047' });

        // Right panel: Live follower stroke chart
        HLP.rrect(c, 470, 74, 365, 310, 14, 'rgba(15,23,42,0.9)', '#c084fc', 1.8);
        HLP.text(c, '📈 從動件即時上下位移曲線（製作動畫）', 652, 102, { size: 13.5, bold: true, align: 'center', color: '#e9d5ff' });
        c.strokeStyle = 'rgba(148,163,184,0.3)'; c.lineWidth = 1;
        c.strokeRect(495, 130, 315, 160);
        const hist = st.hist || [];
        if (hist.length > 1) {
          c.strokeStyle = '#4ade80'; c.lineWidth = 2.5; c.beginPath();
          hist.forEach((v, i) => {
            const px = 495 + (i / 140) * 315;
            const py = 278 - (v / 80) * 135;
            if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
          });
          c.stroke();
        }
        HLP.text(c, `總行程 ＝ 2 × 偏心距 ＝ ${p.camEcc * 2} mm（零碰撞！）`, 652, 326, { size: 13, bold: true, align: 'center', color: '#4ade80' });
        HLP.text(c, '右鍵「轉動 1」➔「製作動畫」預先驗收機構！', 652, 354, { size: 12, align: 'center', color: '#cbd5e1' });
        HLP.badge(c, '⚙️ 課本 Ch5-3 Assembly 凸輪玩具：緊固・滑動・轉動・相切四大結合！', 24, 24, 'rgba(124,58,237,0.3)', '#e9d5ff');
      } else {
        const n = Math.round(p.blades), tol = p.holeTol, bad = Math.round(p.badOri) === 1;
        const cx = 260, cy = 232, spinAng = t * 1.4;
        // Draw Circular Pattern N-blade 608ZZ fidget spinner
        c.save(); c.translate(cx, cy); c.rotate(spinAng);
        for (let i = 0; i < n; i++) {
          const a = (i * Math.PI * 2) / n;
          const bx = Math.cos(a) * 86, by = Math.sin(a) * 86;
          c.strokeStyle = '#38bdf8'; c.lineWidth = 34; c.lineCap = 'round';
          c.beginPath(); c.moveTo(0, 0); c.lineTo(bx, by); c.stroke();
          c.fillStyle = '#0284c7'; c.beginPath(); c.arc(bx, by, 38, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#bae6fd'; c.lineWidth = 2.5; c.stroke();
          c.fillStyle = '#0b1120'; c.beginPath(); c.arc(bx, by, 21, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#facc15'; c.lineWidth = 3; c.stroke();
        }
        // Central 608ZZ bearing
        c.fillStyle = '#0284c7'; c.beginPath(); c.arc(0, 0, 44, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2); c.fill();
        c.restore();

        // Right panel: Layer orientation & fit check
        HLP.rrect(c, 465, 76, 370, 315, 14, 'rgba(15,23,42,0.9)', bad ? '#ef4444' : '#4ade80', 2);
        HLP.text(c, `🌀 608ZZ 指尖陀螺（環狀複製 ${n} 瓣・${(360 / n).toFixed(0)}°）`, 650, 106, { size: 13.5, bold: true, align: 'center', color: '#bae6fd' });
        const holeD = 22.0 + tol;
        const fitMsg = tol === 0 ? '⚠️ Ø22.0 mm 太緊壓不進（需公差）' : (tol <= 0.4 ? `✅ Ø${holeD.toFixed(1)} mm 完美手壓緊配合！` : `❌ Ø${holeD.toFixed(1)} mm 過鬆軸承會掉落！`);
        HLP.text(c, fitMsg, 650, 142, { size: 12.5, bold: true, align: 'center', color: (tol >= 0.2 && tol <= 0.4) ? '#4ade80' : '#fb7185' });
        // Layer lines diagram
        HLP.rrect(c, 520, 172, 260, 88, 10, '#1e293b', bad ? '#fb7185' : '#38bdf8', 2);
        c.strokeStyle = bad ? 'rgba(251,113,133,0.75)' : 'rgba(56,189,248,0.65)'; c.lineWidth = 2;
        if (!bad) {
          for (let ly = 184; ly < 255; ly += 10) { c.beginPath(); c.moveTo(526, ly); c.lineTo(774, ly); c.stroke(); }
          HLP.text(c, '✅ 平躺列印：層紋平行受力臂 ➔ 超耐摔！', 650, 290, { size: 12.5, bold: true, align: 'center', color: '#4ade80' });
        } else {
          for (let lx = 532; lx < 775; lx += 10) { c.beginPath(); c.moveTo(lx, 178); c.lineTo(lx, 254); c.stroke(); }
          HLP.text(c, '💥 錯轉 90°：受力垂直層間 ➔ 一折沿層紋斷裂！', 650, 290, { size: 12.5, bold: true, align: 'center', color: '#fb7185' });
        }
        HLP.text(c, '📦 多零件 STL 必勾「匯出成個別檔案」！', 650, 330, { size: 12, bold: true, align: 'center', color: '#fde047' });
        HLP.badge(c, '🌀 課本 Ch8-2 608ZZ 陀螺：環狀複製排列・孔徑公差與層間受力檢核', 24, 24, 'rgba(2,132,199,0.28)', '#e0f2fe');
      }
    },
    readouts(st, p) {
      if (p.mode === 'feat') {
        const names = ['擠出新(New)/新增(Add)', '薄殼 Shell 抽空', '馬克杯旋轉＋掃出'];
        return [
          { label: '目前示範特徵', value: names[Math.round(p.fType)], color: '#38bdf8' },
          { label: '零件獨立狀態', value: Math.round(p.isNew) === 1 ? '✅ 獨立 Part 2' : '⚠️ 合併至 Part 1', color: Math.round(p.isNew) === 1 ? '#4ade80' : '#fb7185' },
          { label: '設定單位', value: '公釐 (mm)', color: '#facc15' }
        ];
      }
      if (p.mode === 'cam') {
        return [
          { label: '凸輪總往復行程', value: `${p.camEcc * 2} mm`, color: '#4ade80' },
          { label: '防穿透關鍵結合', value: '🤝 相切結合 (Tangent)', color: '#fb7185' },
          { label: '機構干涉狀態', value: '✅ 動態模擬零碰撞', color: '#38bdf8' }
        ];
      }
      return [
        { label: '環狀複製夾角', value: `${Math.round(p.blades)} 瓣（${(360 / p.blades).toFixed(0)}°）`, color: '#38bdf8' },
        { label: '設計軸承孔徑', value: `Ø${(22.0 + p.holeTol).toFixed(1)} mm`, color: (p.holeTol >= 0.2 && p.holeTol <= 0.4) ? '#4ade80' : '#fb7185' },
        { label: '3D列印層間強度', value: Math.round(p.badOri) === 0 ? '✅ 平躺耐摔' : '❌ 90°易沿層紋斷裂', color: Math.round(p.badOri) === 0 ? '#4ade80' : '#ef4444' }
      ];
    }
  };

  // #59 onshape-laser: 三角龍 3D 分片與半深十字插槽・點垂直斜面與合併範圍・工程圖 1:1 刪框與 DXF 輸出防呆
  E['onshape-laser'] = {
    principle: 'Onshape 3D 雷切思維（課本 Ch6 三角龍）：依實測板厚(3 mm)對稱擠出・偏移/點垂直建斜面・半透明＋合併範圍開半深槽・工程圖刪框鎖 1:1 匯出 DXF！',
    formula: '十字插槽各切 50% 半深 ｜ Onshape 設計槽寬 ＝ 實測板厚 － Kerf(0.15 mm) ｜ 工程圖必鎖 1:1！',
    missions: [
      '在「🦕 三角龍半深插槽與 Kerf 槽寬」調整板厚 3.0 mm 與設計槽寬（2.75→3.15 mm），觀察為何畫 2.85 mm 扣掉 0.15 mm 割縫切完最緊密，並比較 50% 半深與過淺插槽！',
      '切換「📐 虛擬斜面與合併範圍防誤切」：拖曳頭盾斜角體驗「點垂直」平面，再切換「漏選合併範圍 ❌」觀察連接塊被誤切斷的慘案！',
      '切換「📄 工程圖 1:1 排版與 DXF 防呆」：逐一開關「刪除預設圖框」、「鎖定尺度 1:1」、「斜面置入草圖符號」三道防線，直到達成 100% 零失誤 DXF！'
    ],
    modes: [
      { id: 'slot',  label: '🦕 半深十字插槽 & Kerf 槽寬' },
      { id: 'plane', label: '📐 點垂直斜面 & 合併範圍防誤切' },
      { id: 'dxf',   label: '📄 工程圖刪框・1:1 尺度・DXF 防呆' }
    ],
    controls: [
      { id: 'boardT',   label: '游標卡尺實測木板厚', type: 'range', min: 2.5, max: 4.0, step: 0.5, value: 3.0, unit: ' mm', mode: 'slot' },
      { id: 'slotW',    label: 'Onshape 設計槽寬（扣 0.15 mm Kerf！）', type: 'range', min: 2.50, max: 4.20, step: 0.05, value: 2.85, unit: ' mm', mode: 'slot' },
      { id: 'depthPct', label: '兩片各切插槽深度比例（50% 平齊！）', type: 'range', min: 25, max: 65, step: 5, value: 50, unit: '%', mode: 'slot' },
      { id: 'tiltAng',  label: '「點垂直」頭盾斜面角度', type: 'range', min: 15, max: 60, step: 5, value: 35, unit: '°', mode: 'plane' },
      { id: 'scopeOk',  label: '擠出移除「合併範圍」（1=只勾目標腿✅｜0=誤全選❌）', type: 'range', min: 0, max: 1, step: 1, value: 1, unit: '', mode: 'plane' },
      { id: 'delFrame', label: '步驟1：刪除預設圖框表格（1=已刪✅｜0=未刪❌）', type: 'range', min: 0, max: 1, step: 1, value: 1, unit: '', mode: 'dxf' },
      { id: 'scale11',  label: '步驟2：圖頁屬性尺度（1=嚴格 1:1 ✅｜0=誤設 1:2 ❌）', type: 'range', min: 0, max: 1, step: 1, value: 1, unit: '', mode: 'dxf' },
      { id: 'useSk',    label: '步驟3：斜面頭盾視角（1=置入草圖真實形✅｜0=標準投影變短❌）', type: 'range', min: 0, max: 1, step: 1, value: 1, unit: '', mode: 'dxf' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const t = st.t;

      if (p.mode === 'slot') {
        const bt = p.boardT, sw = p.slotW, dp = p.depthPct;
        const cutW = sw + 0.15; // Real cut slot width after 0.15mm laser kerf
        const diff = cutW - bt;
        const fitOk = Math.abs(diff) <= 0.06;
        const flushOk = dp === 50;

        // Draw interlocking cross-slot plates (Body vertical + Connector horizontal)
        const slide = Math.sin(t * 1.8) * 14 + 14;
        // Piece A (Connector plate, bottom slot)
        HLP.rrect(c, 100, 145, 290, 160, 10, '#b45309', '#fde68a', 2.2);
        const slotH = (dp / 100) * 160;
        const slotPx = Math.max(14, (cutW / 3.0) * 28);
        c.fillStyle = '#091526';
        c.fillRect(245 - slotPx / 2, 145, slotPx, slotH);
        HLP.text(c, '連接拼塊（上半切 ' + dp + '%）', 245, 326, { size: 12.5, bold: true, align: 'center', color: '#fde68a' });

        // Piece B (Triceratops Body / Leg sliding down into slot)
        const py = 145 - (100 - dp * 2) * 0.7 - slide * 0.35;
        const boardPx = (bt / 3.0) * 28;
        c.fillStyle = fitOk ? 'rgba(45,212,191,0.82)' : (diff > 0 ? 'rgba(251,113,133,0.72)' : 'rgba(250,204,21,0.85)');
        c.fillRect(245 - boardPx / 2, py, boardPx, 160);
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(245 - boardPx / 2, py, boardPx, 160);
        HLP.text(c, `實測板厚 ${bt.toFixed(1)}mm`, 245, py - 14, { size: 12, bold: true, align: 'center', color: '#99f6e4' });

        // Right diagnostic box
        HLP.rrect(c, 455, 86, 375, 285, 14, 'rgba(15,23,42,0.92)', (fitOk && flushOk) ? '#4ade80' : '#fb923c', 2);
        HLP.text(c, '🦕 課本 Ch6 十字插接卡榫即時診斷', 642, 118, { size: 14, bold: true, align: 'center', color: '#99f6e4' });
        HLP.text(c, `• 設計槽寬 ${sw.toFixed(2)} + 割縫 0.15 ＝ 實切 ${cutW.toFixed(2)} mm`, 478, 158, { size: 12.5, color: '#e2e8f0' });
        HLP.text(c, `• 實測木板厚度 ＝ ${bt.toFixed(2)} mm（誤差 ${diff >= 0 ? '+' : ''}${diff.toFixed(2)} mm）`, 478, 186, { size: 12.5, color: '#fde68a' });
        HLP.text(c, fitOk ? '✅ 緊配合完美！免膠水穩固卡死！' : (diff < 0 ? '⚠️ 槽太窄（過緊易把木板撐裂！）' : '❌ 槽太寬（鬆垮會直接散架！）'), 478, 224, { size: 13, bold: true, color: fitOk ? '#4ade80' : '#fb7185' });
        HLP.text(c, flushOk ? '✅ 兩片各切 50% ➔ 插合後邊緣完全平齊！' : (dp < 50 ? '⚠️ 切太淺(<50%) ➔ 凸出一截插不到底！' : '⚠️ 切太深(>50%) ➔ 結構變脆容易斷裂！'), 478, 260, { size: 12.5, bold: true, color: flushOk ? '#4ade80' : '#facc15' });
        HLP.text(c, `💡 黃金設計公式：畫 ${(bt - 0.15).toFixed(2)} mm 槽・50% 半深！`, 478, 306, { size: 12.5, bold: true, color: '#38bdf8' });
        HLP.badge(c, '🦕 課本 Ch6 三角龍拼圖：半深十字插接 × Kerf 槽寬補償模擬', 24, 24, 'rgba(13,148,136,0.3)', '#99f6e4');
      } else if (p.mode === 'plane') {
        const ang = (p.tiltAng * Math.PI) / 180;
        const ok = Math.round(p.scopeOk) === 1;
        // Draw Triceratops body side profile + construction line + Point-Normal tilted crest plane
        HLP.rrect(c, 110, 220, 250, 95, 24, 'rgba(217,119,6,0.45)', '#fbbf24', 2.2);
        HLP.rrect(c, 140, 305, 42, 72, 8, 'rgba(56,189,248,0.45)', '#38bdf8', 2);
        HLP.rrect(c, 290, 305, 42, 72, 8, 'rgba(56,189,248,0.45)', '#38bdf8', 2);
        // Ground Top plane
        c.strokeStyle = '#4ade80'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(60, 378); c.lineTo(420, 378); c.stroke();
        HLP.text(c, 'Top 平面（四腳相切站平！）', 240, 396, { size: 12, bold: true, align: 'center', color: '#4ade80' });
        // Construction line + Point-Normal plane for crest
        const px = 335, py = 225;
        const nx = Math.cos(ang), ny = -Math.sin(ang);
        c.save(); c.setLineDash([6, 4]); c.strokeStyle = '#facc15'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(px - nx * 45, py - ny * 45); c.lineTo(px + nx * 70, py + ny * 70); c.stroke();
        c.restore();
        // Perpendicular tilted crest plate
        const tx = -ny, ty = nx;
        c.strokeStyle = '#c084fc'; c.lineWidth = 10; c.lineCap = 'round';
        c.beginPath(); c.moveTo(px - tx * 58, py - ty * 58); c.lineTo(px + tx * 58, py + ty * 58); c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, py, 6, 0, Math.PI * 2); c.fill();
        HLP.text(c, `📐 點垂直斜面 (${p.tiltAng}° 頭盾)`, px + 16, py - 58, { size: 12, bold: true, color: '#e9d5ff' });

        // Right panel: Merge Scope comparison
        HLP.rrect(c, 465, 86, 370, 295, 14, 'rgba(15,23,42,0.92)', ok ? '#4ade80' : '#ef4444', 2);
        HLP.text(c, '✂️ 課本 p.131「合併範圍 (Merge Scope)」防誤切', 650, 118, { size: 13.5, bold: true, align: 'center', color: '#f8fafc' });
        // Draw leg + connector intersection box
        HLP.rrect(c, 530, 152, 240, 36, 6, '#b45309', '#fde68a', 1.8);
        HLP.rrect(c, 628, 140, 44, 130, 6, 'rgba(56,189,248,0.55)', '#38bdf8', 2);
        if (ok) {
          c.fillStyle = '#091526'; c.fillRect(634, 152, 32, 18); // clean half-slot in leg only!
          HLP.text(c, '✅ 只勾選【兩隻右腿】：只切開腿槽，連接塊完整！', 650, 305, { size: 12.5, bold: true, align: 'center', color: '#4ade80' });
        } else {
          c.fillStyle = '#ef4444'; c.fillRect(625, 148, 50, 44); // destroyed BOTH pieces!
          HLP.text(c, '💥 慘案！漏選合併範圍 ➔ 連接拼塊被一刀攔腰切斷！', 650, 305, { size: 12.5, bold: true, align: 'center', color: '#fb7185' });
        }
        HLP.text(c, '👁️ 開槽前先切右側「半透明」顯示對準槽底！', 650, 342, { size: 12, align: 'center', color: '#cbd5e1' });
        HLP.badge(c, '📐 課本 6-2：點垂直斜面頭盾 × 半透明合併範圍開槽模擬', 24, 24, 'rgba(79,70,229,0.3)', '#e0e7ff');
      } else {
        const df = Math.round(p.delFrame) === 1, sc = Math.round(p.scale11) === 1, sk = Math.round(p.useSk) === 1;
        const allOk = df && sc && sk;
        // Draw Onshape Drawing Sheet preview
        HLP.rrect(c, 75, 76, 395, 305, 8, '#f8fafc', allOk ? '#22c55e' : '#ef4444', 3);
        if (!df) {
          // Clutter title block & border that laser would cut!
          c.strokeStyle = '#ef4444'; c.lineWidth = 2.5;
          c.strokeRect(88, 88, 369, 281);
          c.strokeRect(275, 315, 182, 54);
          HLP.text(c, '❌ 預設圖框表格會被當切割線亂切!', 272, 106, { size: 11.5, bold: true, align: 'center', color: '#dc2626' });
        }
        const k = sc ? 1.0 : 0.55;
        // Body & Leg DXF outlines
        c.strokeStyle = '#0f172a'; c.lineWidth = 2;
        c.strokeRect(112, 130, 150 * k, 80 * k);
        HLP.text(c, sc ? '身體 1:1 (3.0mm槽)' : '❌ 誤縮 1:2 (1.5mm槽!)', 112 + 75 * k, 130 + 40 * k, { size: 10.5, bold: true, align: 'center', color: sc ? '#0f766e' : '#dc2626' });
        c.strokeRect(112, 232, 95 * k, 65 * k);
        // Slanted Crest piece (true shape vs foreshortened)
        const cw = sk ? 110 * k : 56 * k;
        c.strokeStyle = sk ? '#0284c7' : '#e11d48'; c.lineWidth = 2.4;
        c.strokeRect(305, 145, cw, 95 * k);
        HLP.text(c, sk ? '✅ 草圖真實形' : '❌ 斜看變短!', 305 + cw / 2, 145 + 48 * k, { size: 10.5, bold: true, align: 'center', color: sk ? '#0369a1' : '#e11d48' });

        // Right checklist card
        HLP.rrect(c, 495, 76, 340, 305, 14, 'rgba(15,23,42,0.92)', allOk ? '#4ade80' : '#facc15', 2);
        HLP.text(c, '📄 課本 6-3 匯出 DXF 三道防呆檢核', 665, 108, { size: 14, bold: true, align: 'center', color: '#fef08a' });
        HLP.text(c, (df ? '✅' : '❌') + ' 1. 刪除預設圖框與標題表格', 515, 152, { size: 13, bold: true, color: df ? '#4ade80' : '#fb7185' });
        HLP.text(c, (sc ? '✅' : '❌') + ' 2. 圖頁屬性鎖定尺度【1：1】', 515, 192, { size: 13, bold: true, color: sc ? '#4ade80' : '#fb7185' });
        HLP.text(c, (sk ? '✅' : '❌') + ' 3. 斜面頭盾改【置入草圖符號】', 515, 232, { size: 13, bold: true, color: sk ? '#4ade80' : '#fb7185' });
        HLP.rrect(c, 520, 272, 290, 74, 10, allOk ? 'rgba(22,163,74,0.28)' : 'rgba(225,29,72,0.25)', allOk ? '#4ade80' : '#fb7185', 1.8);
        HLP.text(c, allOk ? '🎉 100% 過關！可安心右鍵匯出 DXF！' : '⚠️ 尚有輸出地雷！請先修完 3 项再切', 665, 309, { size: 12.5, bold: true, align: 'center', color: allOk ? '#86efac' : '#fda4af' });
        HLP.badge(c, '📄 課本 6-3 & 7-2：Onshape 建立工程圖 → 1:1 匯出 DXF 零失誤檢核', 24, 24, 'rgba(202,138,4,0.3)', '#fef08a');
      }
    },
    readouts(st, p) {
      if (p.mode === 'slot') {
        const cutW = p.slotW + 0.15, diff = cutW - p.boardT;
        return [
          { label: '實切槽寬 (含0.15mm割縫)', value: `${cutW.toFixed(2)} mm`, color: '#38bdf8' },
          { label: '十字插接緊度', value: Math.abs(diff) <= 0.06 ? '✅ 免膠緊配合' : (diff < 0 ? '⚠️ 過緊易裂' : '❌ 過寬鬆垮'), color: Math.abs(diff) <= 0.06 ? '#4ade80' : '#fb7185' },
          { label: '半深對齊檢查', value: p.depthPct === 50 ? '✅ 50% 完美平齊' : `⚠️ ${p.depthPct}% 不平齊`, color: p.depthPct === 50 ? '#4ade80' : '#facc15' }
        ];
      }
      if (p.mode === 'plane') {
        return [
          { label: '點垂直頭盾角度', value: `${p.tiltAng}° 斜面`, color: '#c084fc' },
          { label: '合併範圍檢查', value: Math.round(p.scopeOk) === 1 ? '✅ 只切目標腿' : '💥 誤切連接塊!', color: Math.round(p.scopeOk) === 1 ? '#4ade80' : '#ef4444' }
        ];
      }
      const ok = (Math.round(p.delFrame) === 1 && Math.round(p.scale11) === 1 && Math.round(p.useSk) === 1);
      return [
        { label: '工程圖尺度', value: Math.round(p.scale11) === 1 ? '✅ 1：1 原寸' : '❌ 1：2 縮放報廢', color: Math.round(p.scale11) === 1 ? '#4ade80' : '#ef4444' },
        { label: 'DXF 上機判定', value: ok ? '✅ 零失誤可匯出 DXF' : '⚠️ 尚有防呆未通過', color: ok ? '#4ade80' : '#fb7185' }
      ];
    }
  };

})(window.SIM_ENGINES);
