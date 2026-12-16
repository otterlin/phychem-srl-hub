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

})(window.SIM_ENGINES);
