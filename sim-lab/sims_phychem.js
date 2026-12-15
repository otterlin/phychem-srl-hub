// =========================================================================
// 理化 11 單元專屬互動科學原理模擬引擎（翰林八上第 3 冊 + 八下第 4 冊）
// =========================================================================
(function(E) {

  // #19 density: 密度浮沉與切半驗證 + 水溶液飽和濃度配製
  E['density'] = {
    principle: '密度為物質特性（D = M / V），純物質切半不變；浮沉比密度；濃度 P% = 溶質/(溶質+溶劑) × 100%',
    formula: 'D = M / V ｜ 浮沉：D物 < D液(浮) vs D物 > D液(沉) ｜ P% = 溶質 / (溶質 + 水) × 100%',
    missions: [
      '點擊「✂️ 切半測試」，觀察質量 M 與體積 V 同時減半時，密度 D 與浮沉狀態是否完全不變！',
      '將液體密度調高至 1.2 g/cm³（濃食鹽水），讓原本沉底的物體（D=1.1）浮起來！',
      '切換到「🧂 溶液濃度配製」，持續加入食鹽超過 36g/100g水，觀察未溶解沉澱與飽和濃度上限！'
    ],
    modes: [
      { id: 'buoy', label: '⚖️ 排水法密度與浮沉' },
      { id: 'conc', label: '🧂 水溶液與飽和濃度' }
    ],
    controls: [
      { id: 'mass', label: '物體質量 M', type: 'range', min: 10, max: 200, step: 5, value: 80, unit: ' g', mode: 'buoy' },
      { id: 'vol',  label: '物體體積 V', type: 'range', min: 20, max: 120, step: 5, value: 100, unit: ' cm³', mode: 'buoy' },
      { id: 'dLiq', label: '液體密度 D液', type: 'range', min: 0.7, max: 1.5, step: 0.05, value: 1.0, unit: ' g/cm³', mode: 'buoy' },
      { id: 'act1', label: '快速實驗驗證', type: 'buttons', mode: 'buoy', items: [
        { id: 'halve', label: '✂️ 切半測試 (M÷2, V÷2)', cls: 'btn-amber' },
        { id: 'iron', label: '🔩 實心鐵塊', cls: 'btn-outline' },
        { id: 'wood', label: '🪵 木塊', cls: 'btn-green' }
      ]},
      { id: 'solute', label: '加入食鹽（溶質）', type: 'range', min: 0, max: 60, step: 2, value: 20, unit: ' g', mode: 'conc' },
      { id: 'water',  label: '純水量（溶劑）', type: 'range', min: 50, max: 200, step: 10, value: 100, unit: ' g', mode: 'conc' }
    ],
    init(st) { st.yCur = 160; st.cutFlash = 0; },
    action(id, st, p) {
      if (id === 'halve') {
        p.mass = Math.max(10, Math.round(p.mass / 2));
        p.vol = Math.max(20, Math.round(p.vol / 2));
        st.cutFlash = 1.2;
      } else if (id === 'iron') { p.mass = 156; p.vol = 20; }
      else if (id === 'wood') { p.mass = 60; p.vol = 100; }
    },
    update(dt, st, p) {
      if (st.cutFlash > 0) st.cutFlash = Math.max(0, st.cutFlash - dt);
      const dObj = p.mass / p.vol;
      const targetY = dObj <= p.dLiq ? (195 + Math.min(1, dObj / p.dLiq) * 40) : 335;
      st.yCur += (targetY - st.yCur) * Math.min(1, dt * 6);
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'buoy') {
        const dObj = p.mass / p.vol;
        const float = dObj <= p.dLiq;
        const subRatio = float ? (dObj / p.dLiq) : 1;
        const vSub = p.vol * subRatio;
        const fillR = Math.min(0.92, 0.42 + vSub / 320);
        const liqTop = 385 - fillR * 276;
        // Graduated cylinder
        HLP.beaker(c, 110, 95, 220, 290, fillR, p.dLiq > 1.05 ? 'rgba(45,212,191,0.38)' : 'rgba(56,189,248,0.34)', `量筒水位：${(100 + vSub).toFixed(1)} mL（排開 ${vSub.toFixed(1)} cm³）`);
        // Object block
        const bSize = 40 + Math.sqrt(p.vol) * 3.8;
        const bx = 220 - bSize / 2;
        const by = float ? (liqTop - bSize * (1 - subRatio)) : (379 - bSize);
        HLP.rrect(c, bx, by, bSize, bSize, 8, dObj > 1.5 ? '#64748b' : (dObj > 1 ? '#fb923c' : '#eab308'), '#f8fafc', 2);
        HLP.text(c, `D=${dObj.toFixed(2)}`, bx + bSize / 2, by + bSize / 2 - 7, { size: 13, bold: true, align: 'center', color: '#0f172a' });
        HLP.text(c, `${p.mass}g / ${p.vol}cm³`, bx + bSize / 2, by + bSize / 2 + 10, { size: 11, bold: true, align: 'center', color: '#0f172a' });
        HLP.badge(c, float ? '✅ 浮體：D物 ≤ D液' : '⬇️ 沉體：D物 > D液', 120, 62, float ? 'rgba(34,197,94,0.22)' : 'rgba(251,113,133,0.22)', float ? '#86efac' : '#fda4af');
        if (st.cutFlash > 0) HLP.badge(c, '✂️ 切半後質量體積同減半 ➔ 密度 D 維持完全不變！', 400, 56, 'rgba(250,204,21,0.24)', '#fde047');

        // M-V Slope Plot (includes empty cylinder intercept demo)
        const box = HLP.plotBox(c, 405, 86, 455, 315, '📈 質量－體積（M-V）關係圖：斜率 ＝ 密度 D', '體積 V (cm³)', '質量 M (g)');
        // Water reference slope D=1
        c.strokeStyle = 'rgba(56,189,248,0.45)'; c.setLineDash([6, 4]); c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(box.gx, box.gy + box.gh);
        c.lineTo(box.gx + box.gw * (120 / 130), box.gy + box.gh - box.gh * (120 / 220)); c.stroke();
        c.setLineDash([]);
        HLP.text(c, '純水 D=1.0', box.gx + box.gw - 80, box.gy + box.gh - box.gh * 0.56, { size: 11, color: '#38bdf8' });
        // Object slope line
        const px = box.gx + (p.vol / 130) * box.gw;
        const py = box.gy + box.gh - (Math.min(220, p.mass) / 220) * box.gh;
        c.strokeStyle = '#facc15'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(box.gx, box.gy + box.gh); c.lineTo(px, py); c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, py, 6, 0, Math.PI * 2); c.fill();
        HLP.text(c, `(${p.vol}, ${p.mass}) 斜率=${dObj.toFixed(2)}`, Math.min(px + 10, box.gx + box.gw - 135), Math.max(box.gy + 16, py - 12), { size: 12, bold: true, color: '#fde047' });
      } else {
        const maxDiss = p.water * 0.36;
        const diss = Math.min(p.solute, maxDiss);
        const precip = Math.max(0, p.solute - maxDiss);
        const conc = (diss / (diss + p.water)) * 100;
        const fillR = Math.min(0.85, 0.25 + p.water / 320);
        HLP.beaker(c, 130, 95, 250, 290, fillR, `rgba(56,189,248,${0.22 + conc / 90})`, `食鹽水（溶質 ${diss.toFixed(1)}g ＋ 水 ${p.water}g）`);
        // Dissolved ions floating
        const nDots = Math.min(55, Math.round(diss * 1.1));
        for (let i = 0; i < nDots; i++) {
          const sx = 148 + ((i * 53 + Math.sin(st.t * 1.8 + i) * 14) % 210);
          const sy = 370 - ((i * 37 + Math.cos(st.t * 1.4 + i) * 10) % (fillR * 250));
          c.fillStyle = i % 2 ? '#fde047' : '#38bdf8';
          c.beginPath(); c.arc(sx, sy, 3.2, 0, Math.PI * 2); c.fill();
        }
        // Precipitate at bottom
        if (precip > 0) {
          const ph = Math.min(44, 6 + precip * 1.4);
          HLP.rrect(c, 140, 381 - ph, 230, ph, 6, '#f8fafc', '#cbd5e1', 1);
          HLP.text(c, `沉澱未溶食鹽：${precip.toFixed(1)} g`, 255, 381 - ph / 2, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        }
        HLP.rrect(c, 430, 100, 420, 280, 14, 'rgba(15,23,42,0.88)', 'rgba(56,189,248,0.35)', 1.5);
        HLP.text(c, '🧂 重量百分率濃度即時計算', 452, 130, { size: 16, bold: true, color: '#7dd3fc' });
        HLP.text(c, `20°C 溶解度上限：每 100g 水最多溶 36g 食鹽`, 452, 165, { size: 13, color: '#cbd5e1' });
        HLP.text(c, `本次最多可溶：${maxDiss.toFixed(1)} g`, 452, 195, { size: 14, bold: true, color: '#4ade80' });
        HLP.text(c, `實際溶解溶質：${diss.toFixed(1)} g（沉澱 ${precip.toFixed(1)} g）`, 452, 225, { size: 14, color: precip > 0 ? '#fb7185' : '#e2e8f0' });
        HLP.text(c, `P% = ${diss.toFixed(1)} ÷ (${diss.toFixed(1)} + ${p.water}) × 100%`, 452, 265, { size: 14, bold: true, color: '#fde047' });
        HLP.text(c, `= ${conc.toFixed(1)} % ${precip > 0 ? '【已達飽和！再加鹽濃度不升】' : '【未飽和溶液】'}`, 452, 300, { size: 15, bold: true, color: precip > 0 ? '#fb923c' : '#38bdf8' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'buoy') {
        const d = p.mass / p.vol;
        return [
          { label: '物體密度 D = M/V', value: d.toFixed(2) + ' g/cm³', color: '#facc15' },
          { label: '液體密度 D液', value: p.dLiq.toFixed(2) + ' g/cm³', color: '#38bdf8' },
          { label: '浮沉判定', value: d <= p.dLiq ? '浮體 (D物 ≤ D液)' : '沉體 (D物 > D液)', color: d <= p.dLiq ? '#4ade80' : '#fb7185' }
        ];
      }
      const maxD = p.water * 0.36, diss = Math.min(p.solute, maxD), prec = Math.max(0, p.solute - maxD);
      return [
        { label: '重量百分率濃度 P%', value: ((diss / (diss + p.water)) * 100).toFixed(1) + ' %', color: '#38bdf8' },
        { label: '飽和狀態', value: prec > 0 ? '已飽和（有沉澱）' : '未飽和', color: prec > 0 ? '#fb923c' : '#4ade80' },
        { label: '杯底未溶沉澱', value: prec.toFixed(1) + ' g', color: '#facc15' }
      ];
    }
  };

  // #37 matter-air: 雙氧水+MnO2催化製氧 + 濾紙色層分析
  E['matter-air'] = {
    principle: '催化劑(MnO₂)只加快雙氧水分解速率、不增加氧氣總產量；色層分析色點必高於液面靠毛細分離',
    formula: '2H₂O₂ —(MnO₂催化)→ 2H₂O + O₂↑ ｜ 空氣：N₂ 78% > O₂ 21% > 氬氣 Ar 0.9%',
    missions: [
      '固定雙氧水量（30 mL），把 MnO₂ 從 0.2g 調到 2.0g，比較兩條曲線的「斜率」與「最終總產量」！',
      '改調雙氧水量到 60 mL，驗證唯有增加反應物才能提高最終氧氣總量！',
      '切換到「🌈 濾紙色層分析」，試著把色點「浸入液面下」觀察為何實驗會失敗！'
    ],
    modes: [
      { id: 'o2', label: '🫧 MnO₂ 催化製氧曲線' },
      { id: 'chrom', label: '🌈 濾紙色層分析防錯' }
    ],
    controls: [
      { id: 'h2o2', label: '雙氧水 H₂O₂ 體積（反應物）', type: 'range', min: 10, max: 60, step: 5, value: 30, unit: ' mL', mode: 'o2' },
      { id: 'mno2', label: '二氧化錳 MnO₂（催化劑）', type: 'range', min: 0, max: 2.0, step: 0.2, value: 1.0, unit: ' g', mode: 'o2' },
      { id: 'spotAbove', label: '✅ 正確操作：色點高於溶劑液面（取消勾選測試浸水錯誤！）', type: 'toggle', value: true, mode: 'chrom' },
      { id: 'runChrom', label: '色層控制', type: 'buttons', mode: 'chrom', items: [
        { id: 'restart', label: '🔄 重新毛細上升', cls: 'btn-cyan' }
      ]}
    ],
    init(st) { st.prog = 0; st.bubbles = Array.from({ length: 24 }, (_, i) => ({ x: 140 + (i * 19) % 100, y: 340 - (i * 17) % 140, r: 2.5 + (i % 3) })); },
    action(id, st) { if (id === 'restart') st.prog = 0; },
    update(dt, st, p) {
      if (p.mode === 'o2') {
        const speed = 15 + p.mno2 * 70;
        st.bubbles.forEach(b => { b.y -= dt * speed; if (b.y < 165) b.y = 350; });
      } else {
        st.prog = Math.min(1, st.prog + dt * 0.18);
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'o2') {
        HLP.beaker(c, 105, 130, 175, 240, 0.45 + p.h2o2 / 180, 'rgba(56,189,248,0.28)', '雙氧水反應瓶');
        // MnO2 black powder
        if (p.mno2 > 0) {
          HLP.rrect(c, 125, 354 - p.mno2 * 6, 135, 10 + p.mno2 * 6, 5, '#1e293b', '#64748b', 1.2);
          HLP.text(c, `MnO₂ ${p.mno2.toFixed(1)}g`, 192, 360 - p.mno2 * 3, { size: 11, bold: true, align: 'center', color: '#e2e8f0' });
        }
        // Rising O2 bubbles
        const activeB = p.mno2 === 0 ? 4 : Math.min(24, Math.round(6 + p.mno2 * 10));
        c.fillStyle = 'rgba(186,230,253,0.85)';
        for (let i = 0; i < activeB; i++) {
          const b = st.bubbles[i];
          c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill();
        }
        // Delivery tube & O2 curve
        const box = HLP.plotBox(c, 330, 70, 530, 340, '📈 氧氣產量－時間曲線（藍線：目前設定｜灰虛線：無催化劑對照）', '時間 t (秒)', '收集氧氣 (mL)');
        const maxO2 = p.h2o2 * 2.0; // max 120 mL
        const k = 0.04 + p.mno2 * 0.22;
        const drawCurve = (kk, col, dash) => {
          c.save(); c.strokeStyle = col; c.lineWidth = dash ? 2 : 3.2;
          if (dash) c.setLineDash([6, 5]);
          c.beginPath();
          for (let i = 0; i <= 60; i++) {
            const tSec = i;
            const yVal = maxO2 * (1 - Math.exp(-kk * tSec));
            const px = box.gx + (tSec / 60) * box.gw;
            const py = box.gy + box.gh - (yVal / 130) * box.gh;
            if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.stroke(); c.restore();
        };
        drawCurve(0.035, '#94a3b8', true);
        drawCurve(k, '#38bdf8', false);
        const platY = box.gy + box.gh - (maxO2 / 130) * box.gh;
        c.strokeStyle = 'rgba(74,222,128,0.5)'; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(box.gx, platY); c.lineTo(box.gx + box.gw, platY); c.stroke(); c.setLineDash([]);
        HLP.text(c, `最終氧氣總產量 = ${maxO2.toFixed(0)} mL（只由 H₂O₂ 決定！）`, box.gx + box.gw - 10, platY - 12, { size: 12, bold: true, align: 'right', color: '#4ade80' });
      } else {
        HLP.beaker(c, 160, 120, 220, 270, 0.25, 'rgba(56,189,248,0.35)', '展開溶劑（水/酒精）');
        // Filter paper strip
        HLP.rrect(c, 232, 70, 76, 308, 4, '#f8fafc', '#94a3b8', 1.5);
        const liqY = 324;
        // Capillary solvent front
        const frontY = liqY - st.prog * 225;
        c.fillStyle = 'rgba(56,189,248,0.16)';
        c.fillRect(233, frontY, 74, liqY - frontY);
        // Pencil line
        const lineY = p.spotAbove ? 295 : 345;
        c.strokeStyle = '#475569'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(234, lineY); c.lineTo(306, lineY); c.stroke();
        if (p.spotAbove) {
          const bands = [
            { col: '#facc15', rf: 0.35, name: '黃色素 (慢)' },
            { col: '#fb7185', rf: 0.62, name: '紅色素 (中)' },
            { col: '#38bdf8', rf: 0.88, name: '藍色素 (快)' }
          ];
          bands.forEach(b => {
            const by = lineY - Math.max(0, (lineY - frontY)) * b.rf;
            c.fillStyle = b.col; c.beginPath(); c.ellipse(270, by, 18, 8, 0, 0, Math.PI * 2); c.fill();
            if (st.prog > 0.35) HLP.text(c, '← ' + b.name, 316, by, { size: 12, bold: true, color: b.col });
          });
          HLP.badge(c, '✅ 毛細上升靠速率差成功分離出三色色素！', 430, 130, 'rgba(34,197,94,0.2)', '#86efac');
        } else {
          // Ink dissolves into beaker!
          c.fillStyle = `rgba(30,41,59,${0.25 + st.prog * 0.5})`;
          c.fillRect(164, liqY, 212, 62);
          HLP.badge(c, '❌ 失敗！色點泡進液面下直接溶進杯底變黑水！', 430, 130, 'rgba(251,113,133,0.22)', '#fda4af');
        }
        HLP.rrect(c, 430, 175, 420, 195, 12, 'rgba(15,23,42,0.88)', 'rgba(148,163,184,0.28)', 1.2);
        HLP.text(c, '🔍 色層分析兩大鐵律（物理變化分離法）', 450, 205, { size: 15, bold: true, color: '#7dd3fc' });
        HLP.text(c, '1. 必須用「鉛筆」畫基準線（石墨不溶於水/酒精）', 450, 242, { size: 13, color: '#e2e8f0' });
        HLP.text(c, '2. 色點必須「高於溶劑液面」，避免直接溶解在杯底', 450, 275, { size: 13, color: '#e2e8f0' });
        HLP.text(c, '3. 不同色素對濾紙附著力與溶劑移動速率不同而分層', 450, 308, { size: 13, color: '#fde047' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'o2') {
        const rate = (2 + p.mno2 * 48).toFixed(0);
        return [
          { label: '初始產氧速率', value: rate + ' mL/分', color: '#38bdf8' },
          { label: '最終氧氣總產量', value: (p.h2o2 * 2).toFixed(0) + ' mL', color: '#4ade80' },
          { label: '催化劑角色', value: p.mno2 > 0 ? '只加速・不增總量' : '未加催化劑(極慢)', color: '#facc15' }
        ];
      }
      return [
        { label: '色點位置', value: p.spotAbove ? '高於液面（正確）' : '浸入液面（錯誤）', color: p.spotAbove ? '#4ade80' : '#fb7185' },
        { label: '分離類型', value: '物理變化（毛細作用）', color: '#38bdf8' },
        { label: '毛細進度', value: Math.round(st.prog * 100) + ' %', color: '#facc15' }
      ];
    }
  };

  // #38 waves-sound: 橫波/縱波波速與三要素 + 回聲聲納測距
  E['waves-sound'] = {
    principle: '波只傳能量不傳物質；v = fλ；空氣聲速 v = 331 + 0.6T；回聲測距必除以 2（d = vt ÷ 2）',
    formula: 'v = f × λ = λ / T ｜ 空氣聲速 v = 331 + 0.6 T(°C) ｜ 回聲深度 d = v × t ÷ 2',
    missions: [
      '盯緊波上那顆「🟢 螢光綠介質粒子」，驗證它只在原地上下（或左右）振動，不會隨波前進！',
      '固定氣溫 20°C，把振幅調大或頻率調高，驗證空氣聲速 v 是否依然維持 343.0 m/s 不變！',
      '切換到「🚢 聲納回聲測海深」，調整海底深度並驗證回聲時間 t 與 d = vt÷2 的關係！'
    ],
    modes: [
      { id: 'wave', label: '🌊 橫波／縱波與三要素' },
      { id: 'sonar', label: '🚢 海底聲納回聲測距' }
    ],
    controls: [
      { id: 'wType', label: '波動類型', type: 'select', value: 'trans', mode: 'wave', options: [
        { v: 'trans', t: '橫波（繩波／水波：振動 ⊥ 前進）' },
        { v: 'long',  t: '縱波（聲波疏密波：振動 ∥ 前進）' }
      ]},
      { id: 'freq', label: '頻率 f（決定音調高低）', type: 'range', min: 1, max: 6, step: 0.5, value: 2.5, unit: ' ×100 Hz', mode: 'wave' },
      { id: 'amp',  label: '振幅 A（決定響度大小）', type: 'range', min: 15, max: 75, step: 5, value: 45, unit: ' px', mode: 'wave' },
      { id: 'temp', label: '空氣溫度 T（決定聲速 v）', type: 'range', min: 0, max: 40, step: 5, value: 20, unit: ' °C', mode: 'wave' },
      { id: 'sndBtn', label: '聲音試聽', type: 'buttons', mode: 'wave', items: [
        { id: 'playTone', label: '🔊 試聽目前音調與響度', cls: 'btn-purple' }
      ]},
      { id: 'depth', label: '海底真實深度 d（海水聲速 1500 m/s）', type: 'range', min: 750, max: 4500, step: 150, value: 3000, unit: ' m', mode: 'sonar' },
      { id: 'pingBtn', label: '聲納發射', type: 'buttons', mode: 'sonar', items: [
        { id: 'ping', label: '📡 發射超聲波脈衝', cls: 'btn-cyan' }
      ]}
    ],
    init(st) { st.pingT = 0; st.pingActive = true; },
    action(id, st, p, HLP) {
      if (id === 'playTone') HLP.beep(p.freq * 160, p.amp / 250, 0.45);
      if (id === 'ping') { st.pingT = 0; st.pingActive = true; HLP.beep(1100, 0.08, 0.12); }
    },
    update(dt, st, p) {
      if (p.mode === 'sonar' && st.pingActive) {
        const totalT = (2 * p.depth) / 1500;
        st.pingT += dt * 1.4;
        if (st.pingT > totalT + 0.6) st.pingT = 0;
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'wave') {
        const v = 331 + 0.6 * p.temp;
        const fHz = p.freq * 100;
        const lam = v / fHz;
        const cy = 240;
        c.strokeStyle = 'rgba(148,163,184,0.3)'; c.setLineDash([6, 4]);
        c.beginPath(); c.moveTo(40, cy); c.lineTo(W - 40, cy); c.stroke(); c.setLineDash([]);
        if (p.wType === 'trans') {
          c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath();
          const k = (Math.PI * 2) / (lam * 130);
          for (let x = 50; x <= W - 50; x += 4) {
            const y = cy - p.amp * Math.sin(k * (x - 50) - st.t * p.freq * 2.4);
            if (x === 50) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
          // Particles (highlight green particle oscillating strictly vertically!)
          for (let i = 0; i <= 26; i++) {
            const x = 50 + i * 30.5;
            const y = cy - p.amp * Math.sin(k * (x - 50) - st.t * p.freq * 2.4);
            const isMark = (i === 10);
            c.fillStyle = isMark ? '#4ade80' : '#bae6fd';
            c.beginPath(); c.arc(x, y, isMark ? 9 : 4.2, 0, Math.PI * 2); c.fill();
            if (isMark) {
              c.strokeStyle = 'rgba(74,222,128,0.4)'; c.beginPath(); c.moveTo(x, cy - p.amp); c.lineTo(x, cy + p.amp); c.stroke();
              HLP.text(c, '介質原地上下振動', x, cy - p.amp - 18, { size: 12, bold: true, align: 'center', color: '#4ade80' });
            }
          }
          // Amplitude bracket
          HLP.arrow(c, 82, cy, 82, cy - p.amp, '#facc15', 2);
          HLP.text(c, `振幅 A`, 92, cy - p.amp / 2, { size: 12, bold: true, color: '#facc15' });
        } else {
          // Longitudinal compression/rarefaction particles
          const k = (Math.PI * 2) / (lam * 130);
          for (let row = 0; row < 5; row++) {
            const py = 165 + row * 38;
            for (let i = 0; i < 36; i++) {
              const bx = 65 + i * 22;
              const dx = (p.amp * 0.28) * Math.sin(k * (bx - 65) - st.t * p.freq * 2.4);
              const isMark = (row === 2 && i === 15);
              c.fillStyle = isMark ? '#4ade80' : '#c084fc';
              c.beginPath(); c.arc(bx + dx, py, isMark ? 8 : 4.2, 0, Math.PI * 2); c.fill();
            }
          }
          HLP.badge(c, '縱波（聲波）：疏部與密部向右傳遞，空氣分子只在原地左右來回振動！', 140, 90, 'rgba(192,132,252,0.22)', '#e9d5ff');
        }
        HLP.badge(c, `聲速 v = 331 + 0.6×${p.temp} = ${v.toFixed(1)} m/s ｜ 波長 λ = v/f = ${lam.toFixed(2)} m`, 40, 42, 'rgba(56,189,248,0.2)', '#7dd3fc');
      } else {
        // Sonar depth simulation
        const seaTop = 100, seaBot = 140 + (p.depth / 4500) * 260;
        const g = c.createLinearGradient(0, seaTop, 0, H);
        g.addColorStop(0, 'rgba(14,165,233,0.35)'); g.addColorStop(1, 'rgba(15,23,42,0.95)');
        c.fillStyle = g; c.fillRect(0, seaTop, W, H - seaTop);
        // Ship
        HLP.rrect(c, 370, 56, 160, 46, 10, '#e2e8f0', '#38bdf8', 2);
        HLP.text(c, '🚢 海洋研究船', 450, 79, { size: 15, bold: true, align: 'center', color: '#0f172a' });
        // Seabed
        c.fillStyle = '#475569'; c.fillRect(0, seaBot, W, H - seaBot);
        HLP.text(c, `海床深度 d = ${p.depth} 公尺`, 450, seaBot + 24, { size: 15, bold: true, align: 'center', color: '#fde047' });
        // Pulse wave
        const totalT = (2 * p.depth) / 1500;
        const frac = Math.min(1, st.pingT / totalT);
        const goingDown = frac <= 0.5;
        const py = goingDown ? (seaTop + (frac * 2) * (seaBot - seaTop)) : (seaBot - ((frac - 0.5) * 2) * (seaBot - seaTop));
        c.strokeStyle = goingDown ? '#38bdf8' : '#4ade80'; c.lineWidth = 4;
        c.beginPath(); c.arc(450, py, 34, goingDown ? 0.15 * Math.PI : 1.15 * Math.PI, goingDown ? 0.85 * Math.PI : 1.85 * Math.PI); c.stroke();
        HLP.text(c, goingDown ? '⬇️ 超聲波向下發射' : '⬆️ 海床反射回聲返回！', 505, py, { size: 13, bold: true, color: goingDown ? '#7dd3fc' : '#86efac' });
        HLP.rrect(c, 40, 130, 310, 150, 12, 'rgba(10,18,34,0.88)', 'rgba(56,189,248,0.4)', 1.5);
        HLP.text(c, '📡 回聲測距公式驗證', 58, 158, { size: 15, bold: true, color: '#7dd3fc' });
        HLP.text(c, `來回總時間 t = ${totalT.toFixed(2)} 秒`, 58, 192, { size: 14, color: '#f8fafc' });
        HLP.text(c, `d = 1500 × ${totalT.toFixed(2)} ÷ 2`, 58, 224, { size: 14, bold: true, color: '#fde047' });
        HLP.text(c, `= ${p.depth} 公尺（忘記 ÷2 會差兩倍！）`, 58, 255, { size: 13, bold: true, color: '#4ade80' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'wave') {
        const v = 331 + 0.6 * p.temp, f = p.freq * 100;
        return [
          { label: '空氣聲速 v (331+0.6T)', value: v.toFixed(1) + ' m/s', color: '#38bdf8' },
          { label: '頻率 f（音調）', value: f + ' Hz', color: '#c084fc' },
          { label: '波長 λ = v / f', value: (v / f).toFixed(2) + ' m', color: '#4ade80' },
          { label: '週期 T = 1 / f', value: (1000 / f).toFixed(2) + ' ms', color: '#facc15' }
        ];
      }
      const t = (2 * p.depth) / 1500;
      return [
        { label: '海底真實深度 d', value: p.depth + ' m', color: '#facc15' },
        { label: '來回回聲時間 t', value: t.toFixed(2) + ' 秒', color: '#38bdf8' },
        { label: '套公式 vt ÷ 2', value: (1500 * t / 2).toFixed(0) + ' m', color: '#4ade80' }
      ];
    }
  };

  // #20 optics: 凸透鏡即時光路追蹤（支援畫布拖曳與半遮透鏡！）+ 折射定律
  E['optics'] = {
    principle: '凸透鏡依物距 p 與焦距 f 決定實虛倒正大小（半遮透鏡像完整但變暗）；光由空氣入水偏向法線',
    formula: '1/p + 1/q = 1/f ｜ 物近像遠像變大（實像）｜ p < f 呈正立放大虛像（放大鏡）',
    missions: [
      '把物距 p 調至 2f（例如 f=10、p=20），驗證成像是否為「等大、倒立、實像（q=20）」！',
      '把物距移進焦距內（p < f，如 p=6），觀察折射光發散並反向延伸交出「正立放大虛像」！',
      '勾選「🖐️ 遮擋上半片凸透鏡」，驗證成像是否依然完整、僅光線減半變暗！'
    ],
    modes: [
      { id: 'lens', label: '🔍 凸透鏡光路追蹤（可拖曳蠟燭）' },
      { id: 'refract', label: '💧 光的折射與法線' }
    ],
    controls: [
      { id: 'pDist', label: '物距 p（蠟燭到透鏡距離）', type: 'range', min: 4, max: 36, step: 1, value: 22, unit: ' cm', mode: 'lens' },
      { id: 'fLen',  label: '凸透鏡焦距 f', type: 'range', min: 6, max: 14, step: 1, value: 10, unit: ' cm', mode: 'lens' },
      { id: 'halfBlock', label: '🖐️ 用黑紙遮擋「上半片凸透鏡」（測試經典會考陷阱！）', type: 'toggle', value: false, mode: 'lens' },
      { id: 'ang', label: '入射角 θ₁（與法線夾角）', type: 'range', min: 5, max: 80, step: 1, value: 45, unit: '°', mode: 'refract' },
      { id: 'med', label: '介質組合', type: 'select', value: 'aw', mode: 'refract', options: [
        { v: 'aw', t: '空氣 (n=1.0) → 水 (n=1.33)：偏向法線' },
        { v: 'ag', t: '空氣 (n=1.0) → 玻璃 (n=1.50)：更偏向法線' },
        { v: 'wa', t: '水 (n=1.33) → 空氣 (n=1.0)：偏離法線（可全反射！）' }
      ]}
    ],
    onPointer(evType, pos, st, p) {
      if (p.mode === 'lens' && pos.x < 440) {
        const cm = Math.round((450 - pos.x) / 10.5);
        p.pDist = Math.max(4, Math.min(36, cm));
        const el = document.getElementById('cv_pDist');
        if (el) el.textContent = p.pDist + ' cm';
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 35);
      if (p.mode === 'lens') {
        const cx = 450, cy = 240, sc = 10.5, objH = 66;
        // Principal axis
        c.strokeStyle = 'rgba(148,163,184,0.5)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(20, cy); c.lineTo(W - 20, cy); c.stroke();
        // F and 2F markers
        [-2, -1, 1, 2].forEach(m => {
          const fx = cx + m * p.fLen * sc;
          c.fillStyle = '#facc15'; c.beginPath(); c.arc(fx, cy, 4.5, 0, Math.PI * 2); c.fill();
          HLP.text(c, (Math.abs(m) === 2 ? '2F' : 'F') + (m < 0 ? '₁' : '₂'), fx, cy + 20, { size: 12, bold: true, align: 'center', color: '#fde047' });
        });
        // Convex lens
        c.save();
        c.fillStyle = 'rgba(56,189,248,0.25)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(cx, cy, 14, 155, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        if (p.halfBlock) {
          HLP.rrect(c, cx - 22, cy - 160, 44, 158, 4, 'rgba(15,23,42,0.92)', '#fb7185', 2);
          HLP.text(c, '黑紙遮擋', cx, cy - 85, { size: 11, bold: true, align: 'center', color: '#fda4af' });
        }
        c.restore();

        const ox = cx - p.pDist * sc, oy = cy - objH;
        // Candle object
        HLP.arrow(c, ox, cy, ox, oy, '#4ade80', 4);
        HLP.text(c, `物 (p=${p.pDist})`, ox, cy + 22, { size: 12, bold: true, align: 'center', color: '#4ade80' });

        // Lens equation
        const denom = (1 / p.fLen) - (1 / p.pDist);
        if (Math.abs(denom) < 0.002) {
          // Parallel rays (at F)
          c.strokeStyle = '#facc15'; c.lineWidth = 2;
          if (!p.halfBlock) {
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(cx, oy); c.lineTo(W - 30, oy + ((W - 30 - cx) / (p.fLen * sc)) * objH); c.stroke();
          }
          c.strokeStyle = '#38bdf8';
          c.beginPath(); c.moveTo(ox, oy); c.lineTo(W - 30, cy + ((W - 30 - cx) / (p.pDist * sc)) * objH); c.stroke();
          HLP.badge(c, '⚠️ 物體在焦點 F 上：折射光互相平行，無法成像！', 250, 42, 'rgba(250,204,21,0.22)', '#fde047');
        } else {
          const q = 1 / denom;
          const m = -q / p.pDist;
          const ix = cx + q * sc, iy = cy - objH * m;
          const alpha = p.halfBlock ? 0.5 : 1.0;

          // Ray 1: parallel -> F2 (blocked if halfBlock!)
          if (!p.halfBlock) {
            c.strokeStyle = '#facc15'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(cx, oy);
            if (q > 0) c.lineTo(ix, iy);
            else {
              c.lineTo(W - 20, oy + ((W - 20 - cx) / (p.fLen * sc)) * objH);
              c.stroke();
              c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(250,204,21,0.55)';
              c.beginPath(); c.moveTo(cx, oy); c.lineTo(ix, iy); c.stroke(); c.restore();
            }
            c.stroke();
          }
          // Ray 2: straight through optical center (always passes!)
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(ox, oy);
          if (q > 0) c.lineTo(ix, iy);
          else {
            const slope = (cy - oy) / (cx - ox);
            c.lineTo(W - 20, cy + slope * (W - 20 - cx));
            c.stroke();
            c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(56,189,248,0.55)';
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(ix, iy); c.stroke(); c.restore();
          }
          c.stroke();

          // Ray 3: through lower half of lens (always passes to prove image stays complete!)
          const hitY = cy + 48;
          c.strokeStyle = '#c084fc'; c.lineWidth = 1.8;
          c.beginPath(); c.moveTo(ox, oy); c.lineTo(cx, hitY);
          if (q > 0) c.lineTo(ix, iy);
          else {
            const sl = (hitY - iy) / (cx - ix);
            c.lineTo(W - 20, hitY + sl * (W - 20 - cx));
            c.stroke();
            c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(192,132,252,0.55)';
            c.beginPath(); c.moveTo(cx, hitY); c.lineTo(ix, iy); c.stroke(); c.restore();
          }
          c.stroke();

          // Image arrow
          c.save(); c.globalAlpha = alpha;
          if (q < 0) c.setLineDash([6, 4]);
          HLP.arrow(c, ix, cy, ix, Math.max(25, Math.min(H - 25, iy)), q > 0 ? '#fb7185' : '#facc15', 4);
          c.restore();
          const desc = q > 0
            ? `${Math.abs(m) > 1.05 ? '放大' : (Math.abs(m) < 0.95 ? '縮小' : '等大')}・倒立・實像`
            : '正立・放大・虛像（放大鏡）';
          HLP.badge(c, `成像性質：${desc}${p.halfBlock ? '（遮半片：像完整但亮度減半！）' : ''}`, 40, 38, 'rgba(56,189,248,0.2)', '#7dd3fc');
        }
      } else {
        // Refraction
        const nMap = { aw: [1.0, 1.33, '空氣 (n=1.00)', '水 (n=1.33)'], ag: [1.0, 1.5, '空氣 (n=1.00)', '玻璃 (n=1.50)'], wa: [1.33, 1.0, '水 (n=1.33)', '空氣 (n=1.00)'] };
        const [n1, n2, l1, l2] = nMap[p.med];
        const cx = 450, cy = 230;
        c.fillStyle = p.med === 'wa' ? 'rgba(56,189,248,0.18)' : 'rgba(15,23,42,0.2)'; c.fillRect(0, 0, W, cy);
        c.fillStyle = p.med === 'wa' ? 'rgba(15,23,42,0.2)' : (p.med === 'ag' ? 'rgba(148,163,184,0.25)' : 'rgba(56,189,248,0.25)'); c.fillRect(0, cy, W, H - cy);
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, cy); c.lineTo(W, cy); c.stroke();
        // Normal line
        c.strokeStyle = '#facc15'; c.setLineDash([7, 5]); c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(cx, 35); c.lineTo(cx, H - 35); c.stroke(); c.setLineDash([]);
        HLP.text(c, '法線（必與界面垂直）', cx + 10, 52, { size: 12, bold: true, color: '#fde047' });
        HLP.text(c, l1, 40, 60, { size: 15, bold: true, color: '#e2e8f0' });
        HLP.text(c, l2, 40, cy + 40, { size: 15, bold: true, color: '#7dd3fc' });

        const r1 = (p.ang * Math.PI) / 180;
        const ix = cx - 190 * Math.sin(r1), iy = cy - 190 * Math.cos(r1);
        HLP.arrow(c, ix, iy, cx, cy, '#4ade80', 3.5);
        // Reflected ray
        const rx = cx + 170 * Math.sin(r1), ry = cy - 170 * Math.cos(r1);
        HLP.arrow(c, cx, cy, rx, ry, 'rgba(250,204,21,0.55)', 2);
        const sin2 = (n1 / n2) * Math.sin(r1);
        if (sin2 <= 1) {
          const r2 = Math.asin(sin2);
          HLP.arrow(c, cx, cy, cx + 195 * Math.sin(r2), cy + 195 * Math.cos(r2), '#fb7185', 3.5);
          const deg2 = (r2 * 180 / Math.PI).toFixed(1);
          HLP.badge(c, `入射角 θ₁ = ${p.ang}° → 折射角 θ₂ = ${deg2}°（${n2 > n1 ? '偏向法線' : '偏離法線'}）`, 40, H - 36, 'rgba(56,189,248,0.22)', '#7dd3fc');
        } else {
          HLP.arrow(c, cx, cy, rx, ry, '#fb7185', 4);
          HLP.badge(c, `⚡ 超過臨界角（48.8°）➔ 發生「全反射」（光纖通訊原理）！`, 40, H - 36, 'rgba(251,113,133,0.25)', '#fda4af');
        }
      }
    },
    readouts(st, p) {
      if (p.mode === 'lens') {
        const denom = (1 / p.fLen) - (1 / p.pDist);
        if (Math.abs(denom) < 0.002) return [{ label: '物距 p', value: p.pDist + ' cm' }, { label: '像距 q', value: '∞（不成像）', color: '#facc15' }, { label: '遮半片', value: p.halfBlock ? '已遮擋' : '未遮擋' }];
        const q = 1 / denom, m = Math.abs(q / p.pDist);
        return [
          { label: '像距 q', value: (q > 0 ? '+' : '') + q.toFixed(1) + ' cm', color: q > 0 ? '#fb7185' : '#facc15' },
          { label: '放大率 |q/p|', value: m.toFixed(2) + ' 倍', color: '#4ade80' },
          { label: '像的虛實正倒', value: q > 0 ? '倒立實像' : '正立虛像', color: '#38bdf8' },
          { label: '像的亮度', value: p.halfBlock ? '50%（完整變暗）' : '100% 完整', color: p.halfBlock ? '#fb923c' : '#4ade80' }
        ];
      }
      const nMap = { aw: [1, 1.33], ag: [1, 1.5], wa: [1.33, 1] };
      const [n1, n2] = nMap[p.med];
      const s2 = (n1 / n2) * Math.sin(p.ang * Math.PI / 180);
      return [
        { label: '入射角 θ₁', value: p.ang + '°', color: '#4ade80' },
        { label: '折射角 θ₂', value: s2 <= 1 ? (Math.asin(s2) * 180 / Math.PI).toFixed(1) + '°' : '全反射！', color: '#fb7185' },
        { label: '光速比較', value: n2 > n1 ? '變慢（偏向法線）' : '變快（偏離法線）', color: '#38bdf8' }
      ];
    }
  };

  // #39 heat-temp: 冰塊相變加熱水平平台 + 水/油/鐵比熱斜率PK
  E['heat-temp'] = {
    principle: '純物質熔化(0°C)與沸騰(100°C)持續吸熱但溫度固定不變；H = msΔT，比熱越小升溫斜率越陡',
    formula: 'H = m × s × ΔT ｜ °F = 9/5 °C + 32 ｜ 真空防傳導對流・鍍銀防輻射',
    missions: [
      '觀察「🧊 冰塊加熱相變」曲線，找出 0°C 與 100°C 兩段水平平台，觀察分子狀態如何轉變！',
      '切換到「🔥 比熱升溫大賽」，比較同質量水(s=1)、油(s=0.5)、鐵(s=0.11)吸同熱量時誰斜率最陡！'
    ],
    modes: [
      { id: 'phase', label: '🧊 冰→水→汽 相變加熱曲線' },
      { id: 'spec',  label: '🔥 比熱 H=msΔT 升溫大賽' }
    ],
    controls: [
      { id: 'heatIn', label: '累積加熱熱量進度（可手動拖曳觀察任意時刻）', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: ' %', mode: 'phase' },
      { id: 'autoHeat', label: '🔥 開啟穩定火源自動加熱', type: 'toggle', value: true, mode: 'phase' },
      { id: 'cal', label: '提供穩定熱量 H（100g 樣品）', type: 'range', min: 0, max: 5000, step: 200, value: 2500, unit: ' cal', mode: 'spec' }
    ],
    init(st) { st.pts = Array.from({ length: 24 }, (_, i) => ({ x: (i % 6) * 28, y: Math.floor(i / 6) * 28 })); },
    update(dt, st, p) {
      if (p.mode === 'phase' && p.autoHeat) {
        p.heatIn = (p.heatIn + dt * 7.5) % 100;
        const el = document.getElementById('cv_heatIn');
        if (el) el.textContent = Math.round(p.heatIn) + ' %';
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'phase') {
        const h = p.heatIn;
        const tempAt = x => {
          if (x < 10) return -10 + x;
          if (x < 30) return 0;
          if (x < 60) return (x - 30) * (100 / 30);
          if (x < 90) return 100;
          return 100 + (x - 90) * 2;
        };
        const curT = tempAt(h);
        const stateTxt = h < 10 ? '固態冰（升溫）' : h < 30 ? '冰水共存（0°C 熔化水平段！）' : h < 60 ? '液態水（升溫）' : h < 90 ? '水汽共存（100°C 沸騰水平段！）' : '氣態水蒸氣（升溫）';

        // Molecular box
        HLP.rrect(c, 45, 70, 260, 290, 14, 'rgba(15,23,42,0.9)', '#38bdf8', 2);
        HLP.text(c, '🔬 水分子微觀狀態', 175, 96, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
        st.pts.forEach((pt, i) => {
          let mx, my;
          if (h < 15) {
            mx = 100 + pt.x + Math.sin(st.t * 14 + i) * 1.5;
            my = 165 + pt.y + Math.cos(st.t * 14 + i) * 1.5;
          } else if (h < 75) {
            mx = 85 + ((pt.x * 1.2 + Math.sin(st.t * 2.5 + i) * 28 + 180) % 180);
            my = 220 + ((pt.y * 0.9 + Math.cos(st.t * 2.2 + i) * 18 + 110) % 110);
          } else {
            mx = 75 + ((pt.x * 2 + st.t * (60 + (i % 5) * 15)) % 200);
            my = 125 + ((pt.y * 2.1 + st.t * (45 + (i % 4) * 18)) % 210);
          }
          c.fillStyle = h < 30 ? '#bae6fd' : h < 90 ? '#38bdf8' : '#fb923c';
          c.beginPath(); c.arc(mx, my, 6.5, 0, Math.PI * 2); c.fill();
        });
        HLP.text(c, `🔥 持續穩定加熱中`, 175, 385, { size: 14, bold: true, align: 'center', color: '#fb923c' });

        // T-t curve
        const box = HLP.plotBox(c, 340, 70, 520, 325, '📈 純水相變加熱曲線（注意 0°C 與 100°C 水平平台！）', '加熱時間／吸熱進度 (%)', '溫度 (°C)');
        c.strokeStyle = '#fb923c'; c.lineWidth = 3.2; c.beginPath();
        for (let i = 0; i <= 100; i++) {
          const px = box.gx + (i / 100) * box.gw;
          const py = box.gy + box.gh - ((tempAt(i) + 20) / 150) * box.gh;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
        const cx = box.gx + (h / 100) * box.gw;
        const cy = box.gy + box.gh - ((curT + 20) / 150) * box.gh;
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx, cy, 7, 0, Math.PI * 2); c.fill();
        HLP.badge(c, `${curT.toFixed(1)}°C ｜ ${stateTxt}`, 350, 40, 'rgba(251,146,60,0.22)', '#fdba74');
      } else {
        const box = HLP.plotBox(c, 55, 70, 500, 330, '📈 同質量(100g)吸熱升溫斜率比較（斜率越陡＝比熱越小！）', '吸收熱量 H (cal)', '溫度 T (°C)');
        const items = [
          { name: '鐵塊 (s=0.11)', s: 0.11, col: '#fb7185' },
          { name: '食用油 (s=0.50)', s: 0.50, col: '#facc15' },
          { name: '純水 (s=1.00)', s: 1.00, col: '#38bdf8' }
        ];
        items.forEach((it, idx) => {
          const dtMax = Math.min(200, p.cal / (100 * it.s));
          const x2 = box.gx + (p.cal / 5000) * box.gw;
          const y1 = box.gy + box.gh - (20 / 220) * box.gh;
          const y2 = box.gy + box.gh - (Math.min(220, 20 + dtMax) / 220) * box.gh;
          c.strokeStyle = it.col; c.lineWidth = 3.2;
          c.beginPath(); c.moveTo(box.gx, y1); c.lineTo(x2, y2); c.stroke();
          c.fillStyle = it.col; c.beginPath(); c.arc(x2, y2, 6, 0, Math.PI * 2); c.fill();
          HLP.rrect(c, 585, 85 + idx * 105, 270, 88, 12, 'rgba(15,23,42,0.9)', it.col, 1.8);
          HLP.text(c, it.name, 603, 112 + idx * 105, { size: 15, bold: true, color: it.col });
          HLP.text(c, `ΔT = ${p.cal} ÷ (100×${it.s}) = +${(p.cal / (100 * it.s)).toFixed(1)}°C`, 603, 144 + idx * 105, { size: 13, bold: true, color: '#f8fafc' });
        });
      }
    },
    readouts(st, p) {
      if (p.mode === 'phase') {
        const x = p.heatIn;
        const T = x < 10 ? -10 + x : x < 30 ? 0 : x < 60 ? (x - 30) * 100 / 30 : x < 90 ? 100 : 100 + (x - 90) * 2;
        return [
          { label: '攝氏溫度 (°C)', value: T.toFixed(1) + ' °C', color: '#fb923c' },
          { label: '華氏溫度 (°F)', value: (T * 9 / 5 + 32).toFixed(1) + ' °F', color: '#facc15' },
          { label: '相變檢查', value: (x >= 10 && x <= 30) ? '0°C 熔化吸熱不升溫' : (x >= 60 && x <= 90) ? '100°C 沸騰吸熱不升溫' : '單一狀態升溫中', color: '#38bdf8' }
        ];
      }
      return [
        { label: '水升溫 ΔT (s=1.0)', value: '+' + (p.cal / 100).toFixed(1) + ' °C', color: '#38bdf8' },
        { label: '油升溫 ΔT (s=0.5)', value: '+' + (p.cal / 50).toFixed(1) + ' °C', color: '#facc15' },
        { label: '鐵升溫 ΔT (s=0.11)', value: '+' + (p.cal / 11).toFixed(1) + ' °C', color: '#fb7185' }
      ];
    }
  };

  // #40 atoms-elements: 類 PhET 互動原子與離子組裝機
  const ELEMS = ['', 'H 氫', 'He 氦', 'Li 鋰', 'Be 鈹', 'B 硼', 'C 碳', 'N 氮', 'O 氧', 'F 氟', 'Ne 氖', 'Na 鈉', 'Mg 鎂', 'Al 鋁', 'Si 矽', 'P 磷', 'S 硫', 'Cl 氯', 'Ar 氬'];
  E['atoms-elements'] = {
    principle: '質子數(原子序)決定元素種類；質量數 A = 質子 + 中子；變離子只增減核外電子，質子絕不變！',
    formula: '電中性：質子 = 電子 ｜ 質量數 A = p⁺ + n⁰ ｜ 淨電荷 = p⁺ - e⁻',
    missions: [
      '點「✨ 造出 Na⁺ 鈉離子」，觀察 ²³₁₁Na 失去 1 個電子時，質子數(11)與中子數(12)是否維持不變！',
      '自己動手用加減按鈕造出「¹⁶₈O²⁻ 氧離子（8質子、8中子、10電子）」！',
      '試著改變「質子數」，觀察元素名稱如何瞬間變成另一種元素！'
    ],
    controls: [
      { id: 'pCnt', label: '🔴 質子數 p⁺（決定原子序與元素種類）', type: 'range', min: 1, max: 18, step: 1, value: 6, mode: 'main' },
      { id: 'nCnt', label: '⚪ 中子數 n⁰（決定質量數 A = p⁺ + n⁰）', type: 'range', min: 0, max: 22, step: 1, value: 6, mode: 'main' },
      { id: 'eCnt', label: '🔵 電子數 e⁻（決定電中性或陰陽離子）', type: 'range', min: 0, max: 20, step: 1, value: 6, mode: 'main' },
      { id: 'presets', label: '經典範例一鍵組裝', type: 'buttons', items: [
        { id: 'c12', label: '¹²₆C 碳原子', cls: 'btn-outline' },
        { id: 'naPlus', label: '²³₁₁Na⁺ 鈉離子', cls: 'btn-amber' },
        { id: 'o2Minus', label: '¹⁶₈O²⁻ 氧離子', cls: 'btn-cyan' },
        { id: 'he4', label: '⁴₂He 氦氣', cls: 'btn-green' }
      ]}
    ],
    action(id, st, p) {
      if (id === 'c12') { p.pCnt = 6; p.nCnt = 6; p.eCnt = 6; }
      if (id === 'naPlus') { p.pCnt = 11; p.nCnt = 12; p.eCnt = 10; }
      if (id === 'o2Minus') { p.pCnt = 8; p.nCnt = 8; p.eCnt = 10; }
      if (id === 'he4') { p.pCnt = 2; p.nCnt = 2; p.eCnt = 2; }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const cx = 290, cy = 235;
      // Electron shells (2, 8, 10)
      const radii = [74, 128, 180];
      radii.forEach(r => {
        c.strokeStyle = 'rgba(148,163,184,0.32)'; c.setLineDash([5, 5]); c.lineWidth = 1.5;
        c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
      });
      c.setLineDash([]);
      // Nucleus cluster
      const totNuc = p.pCnt + p.nCnt;
      for (let i = 0; i < totNuc; i++) {
        const isP = i < p.pCnt;
        const ang = i * 2.39996;
        const rad = Math.sqrt(i) * 6.4;
        c.fillStyle = isP ? '#ef4444' : '#94a3b8';
        c.beginPath(); c.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 7.5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#0f172a'; c.lineWidth = 1; c.stroke();
      }
      // Electrons orbiting
      let rem = p.eCnt;
      const caps = [2, 8, 10];
      caps.forEach((cap, si) => {
        const cnt = Math.min(rem, cap);
        rem -= cnt;
        for (let i = 0; i < cnt; i++) {
          const a = (i / cnt) * Math.PI * 2 + st.t * (1.2 - si * 0.25);
          const ex = cx + Math.cos(a) * radii[si], ey = cy + Math.sin(a) * radii[si];
          c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(ex, ey, 6.5, 0, Math.PI * 2); c.fill();
          HLP.text(c, '-', ex, ey, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        }
      });

      // Symbol card on right
      const elName = ELEMS[p.pCnt] || '?';
      const [sym, zh] = elName.split(' ');
      const massA = p.pCnt + p.nCnt;
      const chg = p.pCnt - p.eCnt;
      const chgStr = chg === 0 ? '' : (Math.abs(chg) === 1 ? (chg > 0 ? '+' : '⁻') : (Math.abs(chg) + (chg > 0 ? '+' : '⁻')));
      HLP.rrect(c, 535, 65, 325, 330, 16, 'rgba(15,23,42,0.92)', '#818cf8', 2);
      HLP.text(c, '標準原子／離子表示法', 698, 96, { size: 14, bold: true, align: 'center', color: '#a5b4fc' });
      HLP.text(c, massA, 610, 162, { size: 28, bold: true, align: 'right', color: '#facc15' });
      HLP.text(c, p.pCnt, 610, 224, { size: 28, bold: true, align: 'right', color: '#fb7185' });
      HLP.text(c, sym, 622, 194, { size: 68, bold: true, color: '#f8fafc' });
      if (chgStr) HLP.text(c, chgStr, 742, 155, { size: 28, bold: true, color: '#38bdf8' });
      HLP.text(c, `${zh}${chg === 0 ? '原子（電中性）' : (chg > 0 ? '陽離子（失電子）' : '陰離子（得電子）')}`, 698, 275, { size: 16, bold: true, align: 'center', color: chg === 0 ? '#4ade80' : '#38bdf8' });
      HLP.text(c, `質子 ${p.pCnt} ・ 中子 ${p.nCnt} ・ 電子 ${p.eCnt}`, 698, 315, { size: 14, align: 'center', color: '#cbd5e1' });
      HLP.text(c, '💡 變離子只改電子，質子絕不變！', 698, 355, { size: 12, bold: true, align: 'center', color: '#fde047' });
    },
    readouts(st, p) {
      const chg = p.pCnt - p.eCnt;
      return [
        { label: '元素名稱（看質子）', value: ELEMS[p.pCnt] || '?', color: '#fb7185' },
        { label: '質量數 A = p⁺+n⁰', value: String(p.pCnt + p.nCnt), color: '#facc15' },
        { label: '電性狀態', value: chg === 0 ? '電中性原子' : (chg > 0 ? `陽離子 (+${chg})` : `陰離子 (${chg})`), color: '#38bdf8' }
      ];
    }
  };

  // #41 chem-rxn-redox: 敞口vs密閉質量守恆天平 + 金屬活性搶氧競技場
  const ACT_RANK = { Mg: 4, C: 3, Fe: 2, Cu: 1 };
  const OX_MAP = { CO2: { el: 'C', name: '二氧化碳 (CO₂)', prod: '黑色碳粒 (C)' }, Fe2O3: { el: 'Fe', name: '氧化鐵 (Fe₂O₃)', prod: '液態純鐵 (Fe)' }, CuO: { el: 'Cu', name: '氧化銅 (CuO)', prod: '紅棕色銅 (Cu)' } };
  E['chem-rxn-redox'] = {
    principle: '密閉系統反應前後總質量絕對守恆；活性大的元素可搶走活性小氧化物的氧（搶氧氧化＝還原劑！）',
    formula: '對氧活性：Mg ＞ C ＞ Fe ＞ Cu ｜ 搶氧(氧化)＝還原劑 ・ 失氧(還原)＝氧化劑',
    missions: [
      '在「⚖️ 質量守恆天平」先打開蓋子反應，看大理石加酸變輕／鋼絲絨燃燒變重；再扣上「🔒 密閉蓋子」驗證總質量守恆！',
      '切換到「🔥 活性搶氧競技場」，選「鎂 (Mg) ＋ 二氧化碳 (CO₂)」點火，驗證鎂為何能在 CO₂ 裡劇烈燃燒！'
    ],
    modes: [
      { id: 'mass',  label: '⚖️ 敞口 vs 密閉質量守恆' },
      { id: 'redox', label: '🔥 活性序列搶氧競技場' }
    ],
    controls: [
      { id: 'rxn', label: '選擇實驗', type: 'select', value: 'marble', mode: 'mass', options: [
        { v: 'marble', t: '大理石 ＋ 稀鹽酸（會產生 CO₂ 氣體）' },
        { v: 'steel',  t: '鋼絲絨燃燒（會吸收空氣中 O₂）' }
      ]},
      { id: 'sealed', label: '🔒 扣上密閉容器蓋子（防止氣體進出）', type: 'toggle', value: false, mode: 'mass' },
      { id: 'mBtn', label: '反應控制', type: 'buttons', mode: 'mass', items: [
        { id: 'runMass', label: '⚗️ 開始化學反應！', cls: 'btn-amber' },
        { id: 'rstMass', label: '🔄 重置反應物', cls: 'btn-outline' }
      ]},
      { id: 'elA', label: '投入元素（爭奪氧）', type: 'select', value: 'Mg', mode: 'redox', options: [
        { v: 'Mg', t: '鎂 Mg（活性最強 4）' }, { v: 'C', t: '碳／煤焦 C（活性 3）' }, { v: 'Fe', t: '鐵 Fe（活性 2）' }, { v: 'Cu', t: '銅 Cu（活性最弱 1）' }
      ]},
      { id: 'oxB', label: '目標氧化物', type: 'select', value: 'CO2', mode: 'redox', options: [
        { v: 'CO2', t: '二氧化碳 CO₂（含碳 C）' }, { v: 'Fe2O3', t: '氧化鐵 Fe₂O₃（含鐵 Fe）' }, { v: 'CuO', t: '氧化銅 CuO（含銅 Cu）' }
      ]},
      { id: 'rBtn', label: '加熱搶氧', type: 'buttons', mode: 'redox', items: [
        { id: 'ignite', label: '🔥 高溫加熱點火搶氧！', cls: 'btn-rose' }
      ]}
    ],
    init(st) { st.mProg = 0; st.mRunning = false; st.rProg = 0; st.rIgnited = false; },
    action(id, st) {
      if (id === 'runMass') { st.mProg = 0; st.mRunning = true; }
      if (id === 'rstMass') { st.mProg = 0; st.mRunning = false; }
      if (id === 'ignite') { st.rProg = 0; st.rIgnited = true; }
    },
    update(dt, st, p) {
      if (p.mode === 'mass' && st.mRunning) st.mProg = Math.min(1, st.mProg + dt * 0.45);
      if (p.mode === 'redox' && st.rIgnited) st.rProg = Math.min(1, st.rProg + dt * 0.7);
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'mass') {
        const baseM = 120.0;
        const delta = p.sealed ? 0 : (p.rxn === 'marble' ? -8.4 * st.mProg : +6.2 * st.mProg);
        const curM = baseM + delta;
        // Electronic scale
        HLP.rrect(c, 120, 325, 310, 78, 12, '#334155', '#94a3b8', 2);
        HLP.rrect(c, 165, 344, 220, 40, 8, '#0f172a', '#38bdf8', 1.5);
        HLP.text(c, curM.toFixed(1) + ' g', 275, 364, { size: 22, bold: true, align: 'center', color: delta === 0 ? '#4ade80' : '#facc15' });
        // Flask on scale
        HLP.beaker(c, 185, 130, 180, 195, p.rxn === 'marble' ? 0.5 : 0.15, p.rxn === 'marble' ? 'rgba(56,189,248,0.3)' : 'rgba(251,146,60,0.22)', '');
        if (p.sealed) {
          HLP.rrect(c, 175, 112, 200, 22, 6, '#facc15', '#78350f', 2);
          HLP.text(c, '🔒 氣密瓶蓋鎖死', 275, 123, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        }
        // Gas particles animation
        if (st.mProg > 0.05) {
          for (let i = 0; i < 10; i++) {
            const gx = 205 + ((i * 29) % 140);
            let gy = p.rxn === 'marble'
              ? (p.sealed ? (145 + (i * 15) % 80) : (260 - ((st.t * 95 + i * 35) % 220)))
              : (p.sealed ? (150 + (i * 14) % 90) : (40 + ((st.t * 85 + i * 30) % 240)));
            c.fillStyle = p.rxn === 'marble' ? '#e2e8f0' : '#38bdf8';
            c.beginPath(); c.arc(gx, gy, 5, 0, Math.PI * 2); c.fill();
          }
        }
        HLP.rrect(c, 480, 95, 375, 290, 14, 'rgba(15,23,42,0.9)', '#38bdf8', 1.5);
        HLP.text(c, '⚖️ 質量守恆判讀面板', 505, 130, { size: 16, bold: true, color: '#7dd3fc' });
        HLP.text(c, `反應前秤重：${baseM.toFixed(1)} g`, 505, 172, { size: 15, color: '#cbd5e1' });
        HLP.text(c, `目前秤重：${curM.toFixed(1)} g`, 505, 208, { size: 16, bold: true, color: delta === 0 ? '#4ade80' : '#facc15' });
        const why = p.sealed
          ? '✅ 密閉系統無氣體進出 ➔ 總質量完全守恆！'
          : (p.rxn === 'marble' ? '⚠️ 敞口：產生的 CO₂ 氣體跑進空氣，讀數變輕！' : '⚠️ 敞口：結合了空氣中 O₂ 氧氣，讀數變重！');
        HLP.text(c, why, 505, 258, { size: 13, bold: true, color: p.sealed ? '#4ade80' : '#fb923c' });
        HLP.text(c, '真相：兩種情況皆 100% 遵守質量守恆定律！', 505, 305, { size: 13, color: '#e2e8f0' });
      } else {
        const ox = OX_MAP[p.oxB];
        const canReact = ACT_RANK[p.elA] > ACT_RANK[ox.el];
        // Left: Element A, Right: Oxide B
        const shift = (st.rIgnited && canReact) ? st.rProg : 0;
        HLP.rrect(c, 90, 145, 220, 170, 16, 'rgba(30,41,59,0.9)', '#38bdf8', 2);
        HLP.text(c, `元素：${p.elA}`, 200, 185, { size: 22, bold: true, align: 'center', color: '#38bdf8' });
        HLP.text(c, `活性等級：${ACT_RANK[p.elA]}`, 200, 220, { size: 14, align: 'center', color: '#cbd5e1' });
        if (shift > 0.6) HLP.text(c, '搶到氧 ➔ 發生【氧化】＝還原劑！', 200, 275, { size: 13, bold: true, align: 'center', color: '#4ade80' });

        HLP.rrect(c, 590, 145, 230, 170, 16, 'rgba(30,41,59,0.9)', '#fb7185', 2);
        HLP.text(c, ox.name, 705, 185, { size: 19, bold: true, align: 'center', color: '#fda4af' });
        HLP.text(c, `中心元素 ${ox.el} 活性：${ACT_RANK[ox.el]}`, 705, 220, { size: 14, align: 'center', color: '#cbd5e1' });
        if (shift > 0.6) HLP.text(c, `失氧還原成 ${ox.prod}（氧化劑）`, 705, 275, { size: 13, bold: true, align: 'center', color: '#facc15' });

        // Oxygen atom flying from Oxide -> Element A if active!
        const oxyX = 630 - shift * 380;
        const oxyY = 230 - Math.sin(shift * Math.PI) * 75;
        c.fillStyle = '#ef4444'; c.beginPath(); c.arc(oxyX, oxyY, 22, 0, Math.PI * 2); c.fill();
        HLP.text(c, 'O', oxyX, oxyY, { size: 18, bold: true, align: 'center', color: '#fff' });

        if (st.rIgnited) {
          HLP.badge(c, canReact
            ? `🔥 活性 ${p.elA} ＞ ${ox.el} ➔ 劇烈搶氧反應成功！${p.elA} 是【還原劑】，${p.oxB} 是【氧化劑】！`
            : `❄️ 活性 ${p.elA} ≤ ${ox.el} ➔ 搶不走氧！完全不發生氧化還原反應！`,
            90, 62, canReact ? 'rgba(34,197,94,0.22)' : 'rgba(148,163,184,0.22)', canReact ? '#86efac' : '#cbd5e1');
        } else {
          HLP.badge(c, '👆 點擊下方「🔥 高溫加熱點火搶氧」測試能否奪走氧原子！', 180, 62, 'rgba(250,204,21,0.2)', '#fde047');
        }
      }
    },
    readouts(st, p) {
      if (p.mode === 'mass') {
        const d = p.sealed ? 0 : (p.rxn === 'marble' ? -8.4 * st.mProg : +6.2 * st.mProg);
        return [
          { label: '天平即時讀數', value: (120 + d).toFixed(1) + ' g', color: d === 0 ? '#4ade80' : '#facc15' },
          { label: '系統狀態', value: p.sealed ? '密閉系統' : '敞口開放系統', color: '#38bdf8' },
          { label: '是否遵守質量守恆', value: '100% 遵守！', color: '#4ade80' }
        ];
      }
      const ox = OX_MAP[p.oxB], ok = ACT_RANK[p.elA] > ACT_RANK[ox.el];
      return [
        { label: '活性比較', value: `${p.elA}(${ACT_RANK[p.elA]}) vs ${ox.el}(${ACT_RANK[ox.el]})`, color: '#facc15' },
        { label: '能否搶氧反應', value: ok ? '✅ 可以反應' : '❌ 無法反應', color: ok ? '#4ade80' : '#fb7185' },
        { label: '還原劑 / 氧化劑', value: ok ? `${p.elA} / ${p.oxB}` : '無反應', color: '#38bdf8' }
      ];
    }
  };

  // #42 acid-base: NaOH滴定HCl（酚酞變色+pH曲線+中和放熱最高溫）+ 電解質燈泡
  E['acid-base'] = {
    principle: '酸鹼中和 H⁺+OH⁻→H₂O 為放熱反應（當量點溫度最高）；電解質必為溶水可解離離子之化合物',
    formula: 'H⁺ + OH⁻ → H₂O + 熱 ｜ 25°C pH < 7 酸・= 7 中・> 7 鹼 ｜ 正電荷總量 = 負電荷總量',
    missions: [
      '把滴入的 1M NaOH 調到恰好 20 mL（當量點），觀察酚酞顏色變化與溫度為何衝上最高峰！',
      '繼續滴加 NaOH 到 40 mL，觀察為何過量後燒杯溫度反而慢慢下降！',
      '切換到「💡 電解質燈泡測試」，比較「固態食鹽」vs「食鹽水」vs「蔗糖水」與 CaCl₂ 1:2 離子！'
    ],
    modes: [
      { id: 'titrate', label: '🧪 酸鹼中和滴定（pH與放熱曲線）' },
      { id: 'elec',    label: '💡 電解質解離與燈泡導電' }
    ],
    controls: [
      { id: 'naoh', label: '滴入 1M NaOH 體積（滴定 20 mL 1M HCl）', type: 'range', min: 0, max: 40, step: 1, value: 0, unit: ' mL', mode: 'titrate' },
      { id: 'tBtn', label: '快捷滴定', type: 'buttons', mode: 'titrate', items: [
        { id: 'add5', label: '💧 再滴 +5 mL', cls: 'btn-cyan' },
        { id: 'eq20', label: '🎯 恰好中和 20 mL', cls: 'btn-rose' },
        { id: 'zero', label: '🔄 歸零', cls: 'btn-outline' }
      ]},
      { id: 'sub', label: '選擇測試物質', type: 'select', value: 'nacl_aq', mode: 'elec', options: [
        { v: 'nacl_s',  t: '固態食鹽 NaCl(s)（離子鎖死不可動）' },
        { v: 'nacl_aq', t: '食鹽水溶液 NaCl(aq)（強電解質！）' },
        { v: 'cacl2',   t: '氯化鈣溶液 CaCl₂(aq)（Ca²⁺:Cl⁻ = 1:2 電中性）' },
        { v: 'sugar',   t: '蔗糖水溶液 C₁₂H₂₂O₁₁（非電解質・分子不解離）' }
      ]}
    ],
    action(id, st, p) {
      if (id === 'add5') p.naoh = Math.min(40, p.naoh + 5);
      if (id === 'eq20') p.naoh = 20;
      if (id === 'zero') p.naoh = 0;
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'titrate') {
        const v = p.naoh;
        const phOf = x => x < 19.5 ? (1 + (x / 20) * 1.6) : x <= 20.5 ? 7.0 : (11.5 + ((x - 20) / 20) * 1.8);
        const tempOf = x => x <= 20 ? (24.0 + (x / 20) * 7.2) : (31.2 - ((x - 20) / 20) * 3.4);
        const ph = phOf(v), temp = tempOf(v);
        const liqCol = ph < 7.2 ? 'rgba(226,232,240,0.28)' : `rgba(244,63,94,${Math.min(0.65, 0.25 + (ph - 7) * 0.08)})`;
        // Burette
        HLP.rrect(c, 188, 30, 24, 130, 4, 'rgba(56,189,248,0.22)', '#cbd5e1', 1.8);
        HLP.text(c, '1M NaOH 滴定管', 200, 18, { size: 12, bold: true, align: 'center', color: '#7dd3fc' });
        HLP.beaker(c, 110, 180, 180, 195, 0.35 + v / 90, liqCol, `含酚酞之 20mL HCl（${ph < 7 ? '無色' : ph === 7 ? '恰好中性' : '粉紅鹼性!'}）`);
        // Ions inside beaker
        const hCnt = Math.max(0, Math.round((20 - v) * 0.5));
        const ohCnt = Math.max(0, Math.round((v - 20) * 0.5));
        for (let i = 0; i < hCnt; i++) {
          c.fillStyle = '#fb923c'; c.beginPath(); c.arc(135 + (i * 23) % 130, 345 - (i * 19) % 70, 5.5, 0, Math.PI * 2); c.fill();
        }
        for (let i = 0; i < ohCnt; i++) {
          c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(135 + (i * 27) % 130, 345 - (i * 17) % 70, 5.5, 0, Math.PI * 2); c.fill();
        }
        // Dual curve: pH & Temp
        const b1 = HLP.plotBox(c, 345, 42, 515, 185, '📈 pH 值滴定曲線（當量點 20mL 瞬間跳升！）', '加入 NaOH (mL)', 'pH');
        c.strokeStyle = '#fb7185'; c.lineWidth = 3; c.beginPath();
        for (let x = 0; x <= 40; x++) {
          const px = b1.gx + (x / 40) * b1.gw, py = b1.gy + b1.gh - (phOf(x) / 14) * b1.gh;
          if (x === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(b1.gx + (v / 40) * b1.gw, b1.gy + b1.gh - (ph / 14) * b1.gh, 6, 0, Math.PI * 2); c.fill();

        const b2 = HLP.plotBox(c, 345, 240, 515, 185, '🌡️ 中和放熱溫度曲線（20mL 恰好完全中和溫度最高 31.2°C！）', '加入 NaOH (mL)', '溫度 °C');
        c.strokeStyle = '#facc15'; c.lineWidth = 3; c.beginPath();
        for (let x = 0; x <= 40; x++) {
          const px = b2.gx + (x / 40) * b2.gw, py = b2.gy + b2.gh - ((tempOf(x) - 22) / 11) * b2.gh;
          if (x === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
        c.fillStyle = '#4ade80'; c.beginPath(); c.arc(b2.gx + (v / 40) * b2.gw, b2.gy + b2.gh - ((temp - 22) / 11) * b2.gh, 6, 0, Math.PI * 2); c.fill();
      } else {
        const conducts = (p.sub === 'nacl_aq' || p.sub === 'cacl2');
        // Light bulb
        c.save();
        if (conducts) { c.shadowColor = '#facc15'; c.shadowBlur = 35; }
        c.fillStyle = conducts ? '#fde047' : '#334155';
        c.beginPath(); c.arc(450, 95, 34, 0, Math.PI * 2); c.fill();
        c.restore();
        HLP.text(c, conducts ? '💡 燈泡爆亮（導電！）' : '⚫ 燈泡不亮（不導電）', 450, 146, { size: 15, bold: true, align: 'center', color: conducts ? '#fde047' : '#94a3b8' });
        // Electrodes & Beaker
        HLP.beaker(c, 260, 185, 380, 215, p.sub === 'nacl_s' ? 0.0 : 0.72, 'rgba(56,189,248,0.22)', '電極導電槽（左：正極＋ ｜ 右：負極－）');
        HLP.rrect(c, 305, 170, 16, 175, 4, '#ef4444', '#fca5a5', 1.5);
        HLP.rrect(c, 579, 170, 16, 175, 4, '#38bdf8', '#bae6fd', 1.5);
        HLP.text(c, '＋', 313, 158, { size: 16, bold: true, align: 'center', color: '#fca5a5' });
        HLP.text(c, '－', 587, 158, { size: 16, bold: true, align: 'center', color: '#7dd3fc' });
        // Moving ions or neutral molecules
        if (p.sub === 'nacl_s') {
          HLP.rrect(c, 380, 330, 140, 62, 6, '#e2e8f0', '#94a3b8', 2);
          HLP.text(c, '固態 NaCl 晶格鎖死', 450, 361, { size: 13, bold: true, align: 'center', color: '#0f172a' });
        } else if (p.sub === 'sugar') {
          for (let i = 0; i < 10; i++) {
            const x = 350 + ((i * 39 + Math.sin(st.t + i) * 18) % 200), y = 240 + (i * 23) % 130;
            c.fillStyle = '#a78bfa'; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill();
            HLP.text(c, '糖', x, y, { size: 10, bold: true, align: 'center', color: '#0f172a' });
          }
        } else {
          const isCa = p.sub === 'cacl2';
          const nPos = isCa ? 5 : 8, nNeg = isCa ? 10 : 8;
          for (let i = 0; i < nPos; i++) {
            const x = 345 + ((i * 41 + st.t * 55) % 210), y = 235 + (i * 29) % 135;
            c.fillStyle = '#fb7185'; c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.fill();
            HLP.text(c, isCa ? '2+' : '+', x, y, { size: 10, bold: true, align: 'center', color: '#fff' });
          }
          for (let i = 0; i < nNeg; i++) {
            const x = 555 - ((i * 33 + st.t * 55) % 210), y = 235 + (i * 21) % 135;
            c.fillStyle = '#4ade80'; c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fill();
            HLP.text(c, '－', x, y, { size: 11, bold: true, align: 'center', color: '#0f172a' });
          }
          if (isCa) HLP.badge(c, '⚡ CaCl₂ 電中性：5個 Ca²⁺(+10) ＝ 10個 Cl⁻(-10)，個數比 1：2！', 220, 434, 'rgba(34,197,94,0.2)', '#86efac');
        }
      }
    },
    readouts(st, p) {
      if (p.mode === 'titrate') {
        const v = p.naoh;
        const ph = v < 19.5 ? (1 + (v / 20) * 1.6) : v <= 20.5 ? 7.0 : (11.5 + ((v - 20) / 20) * 1.8);
        const temp = v <= 20 ? (24 + (v / 20) * 7.2) : (31.2 - ((v - 20) / 20) * 3.4);
        return [
          { label: '溶液即時 pH', value: ph.toFixed(1), color: ph < 7 ? '#fb923c' : ph === 7 ? '#4ade80' : '#fb7185' },
          { label: '溶液溫度（中和放熱）', value: temp.toFixed(1) + ' °C', color: '#facc15' },
          { label: '酚酞指示劑顏色', value: ph > 7.2 ? '粉紅色（鹼性）' : '無色（酸／中性）', color: ph > 7.2 ? '#fb7185' : '#cbd5e1' }
        ];
      }
      const ok = p.sub === 'nacl_aq' || p.sub === 'cacl2';
      return [
        { label: '是否為電解質', value: p.sub === 'sugar' ? '非電解質' : '電解質（化合物）', color: p.sub === 'sugar' ? '#fb7185' : '#4ade80' },
        { label: '目前是否導電', value: ok ? '✅ 強導電（離子自由移動）' : '❌ 不導電', color: ok ? '#facc15' : '#94a3b8' },
        { label: '陰陽離子方向', value: ok ? '陽離子→負極｜陰離子→正極' : '無自由離子', color: '#38bdf8' }
      ];
    }
  };

  // #43 rate-eq: 碰撞學說分子箱 + 鉻酸根勒沙特列平衡台
  E['rate-eq'] = {
    principle: '溫度高、濃度高、表面積大與催化劑皆增加單位時間有效碰撞；勒沙特列原理使平衡向抵消改變方向移動',
    formula: '速率 R ∝ 1/t ｜ 動態平衡：R正 = R逆 ≠ 0 ｜ 2CrO₄²⁻(黃) + 2H⁺ ⇌ Cr₂O₇²⁻(橘紅) + H₂O',
    missions: [
      '在「💥 碰撞學說箱」依序拉高溫度與濃度，觀察分子速率與黃色有效碰撞閃光如何暴增！',
      '切換到「⚖️ 鉻酸根平衡台」，點擊「+H⁺ 加酸」看平衡向右變橘紅、點「+OH⁻ 加鹼」變回鮮黃！',
      '點擊「⚡ 加入催化劑」，驗證正逆速率同時加快，但溶液顏色與平衡位置完全不變！'
    ],
    modes: [
      { id: 'collide', label: '💥 碰撞學說分子箱' },
      { id: 'lechat',  label: '⚖️ 鉻酸根勒沙特列平衡' }
    ],
    controls: [
      { id: 'temp', label: '反應溫度（增加分子動能）', type: 'range', min: 10, max: 80, step: 5, value: 30, unit: ' °C', mode: 'collide' },
      { id: 'conc', label: '反應物濃度（粒子數密度）', type: 'range', min: 8, max: 40, step: 4, value: 16, unit: ' 粒', mode: 'collide' },
      { id: 'cat',  label: '⚡ 加入催化劑（降低有效碰撞能量門檻）', type: 'toggle', value: false, mode: 'collide' },
      { id: 'lcAct', label: '對平衡系統施加干擾', type: 'buttons', mode: 'lechat', items: [
        { id: 'acid', label: '🧪 滴入稀硫酸 (+H⁺)', cls: 'btn-amber' },
        { id: 'base', label: '🫧 滴入氫氧化鈉 (+OH⁻ 耗H⁺)', cls: 'btn-cyan' },
        { id: 'cat2', label: '⚡ 加入催化劑', cls: 'btn-purple' },
        { id: 'rst2', label: '🔄 恢復初始平衡', cls: 'btn-outline' }
      ]}
    ],
    init(st) {
      st.mols = Array.from({ length: 40 }, (_, i) => ({
        x: 70 + (i * 37) % 380, y: 80 + (i * 53) % 300,
        vx: (i % 2 ? 1 : -1) * (50 + (i % 5) * 18), vy: (i % 3 ? 1 : -1) * (45 + (i % 4) * 16), flash: 0
      }));
      st.orangeRatio = 0.25; st.targetOrange = 0.25; st.msg = '密閉系統達動態平衡：正反應速率 ＝ 逆反應速率！'; st.catPulse = 0;
    },
    action(id, st) {
      if (id === 'acid') { st.targetOrange = 0.9; st.msg = '滴入酸使 [H⁺]↑ ➔ 平衡向【右】移動消耗 H⁺ ➔ 變橘紅色 Cr₂O₇²⁻！'; }
      if (id === 'base') { st.targetOrange = 0.08; st.msg = '滴入鹼消耗 H⁺ 使 [H⁺]↓ ➔ 平衡向【左】移動 ➔ 變鮮黃色 CrO₄²⁻！'; }
      if (id === 'cat2') { st.catPulse = 1.5; st.msg = '⚡ 催化劑使正、逆反應速率【同時等幅加快】，平衡位置與顏色不變！'; }
      if (id === 'rst2') { st.targetOrange = 0.25; st.msg = '恢復初始動態平衡狀態（R正 ＝ R逆）'; }
    },
    update(dt, st, p) {
      if (p.mode === 'collide') {
        const spd = 0.4 + p.temp / 38;
        const n = p.conc;
        for (let i = 0; i < n; i++) {
          const m = st.mols[i];
          m.x += m.vx * spd * dt; m.y += m.vy * spd * dt;
          if (m.x < 60 || m.x > 460) m.vx *= -1;
          if (m.y < 75 || m.y > 395) m.vy *= -1;
          m.x = Math.max(60, Math.min(460, m.x)); m.y = Math.max(75, Math.min(395, m.y));
          if (m.flash > 0) m.flash = Math.max(0, m.flash - dt * 3);
        }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const dx = st.mols[i].x - st.mols[j].x, dy = st.mols[i].y - st.mols[j].y;
          if (dx * dx + dy * dy < 320 && (p.temp > 35 || p.cat || (i + j) % 3 === 0)) {
            st.mols[i].flash = 1; st.mols[j].flash = 1;
          }
        }
      } else {
        st.orangeRatio += (st.targetOrange - st.orangeRatio) * Math.min(1, dt * 3);
        if (st.catPulse > 0) st.catPulse = Math.max(0, st.catPulse - dt);
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'collide') {
        HLP.rrect(c, 48, 62, 424, 346, 14, 'rgba(10,18,34,0.9)', '#38bdf8', 2);
        for (let i = 0; i < p.conc; i++) {
          const m = st.mols[i];
          c.fillStyle = m.flash > 0.2 ? '#facc15' : (i % 2 ? '#38bdf8' : '#fb7185');
          c.beginPath(); c.arc(m.x, m.y, m.flash > 0.2 ? 9.5 : 6.5, 0, Math.PI * 2); c.fill();
        }
        const rate = Math.min(100, Math.round((p.conc / 40) * (p.temp / 80) * 85 + (p.cat ? 28 : 0)));
        HLP.rrect(c, 505, 70, 355, 330, 14, 'rgba(15,23,42,0.9)', '#facc15', 1.6);
        HLP.text(c, '⚡ 有效碰撞速率儀表', 682, 108, { size: 16, bold: true, align: 'center', color: '#fde047' });
        HLP.rrect(c, 540, 145, 285, 32, 16, '#0f172a', '#64748b', 1.2);
        HLP.rrect(c, 540, 145, Math.max(20, 285 * rate / 100), 32, 16, rate > 65 ? '#fb7185' : '#4ade80', null);
        HLP.text(c, `相對速率：${rate} %`, 682, 161, { size: 14, bold: true, align: 'center', color: '#0f172a' });
        HLP.text(c, `硫代硫酸鈉遮蔽估計時間：${Math.max(4, Math.round(95 / Math.max(8, rate) * 8))} 秒`, 682, 225, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
        HLP.text(c, '💡 黃色閃光 ＝ 能量足夠之「有效碰撞」', 682, 275, { size: 13, align: 'center', color: '#fde047' });
        HLP.text(c, p.cat ? '✅ 催化劑已開啟：另闢低門檻捷徑！' : '可勾選催化劑降低活化能門檻', 682, 315, { size: 13, align: 'center', color: '#cbd5e1' });
      } else {
        const r = Math.round(250 - st.orangeRatio * 10);
        const g = Math.round(215 - st.orangeRatio * 135);
        const b = Math.round(35 - st.orangeRatio * 20);
        HLP.beaker(c, 110, 120, 240, 260, 0.72, `rgba(${r},${g},${b},0.78)`, '鉻酸鉀／二鉻酸鉀平衡槽');
        HLP.rrect(c, 395, 100, 465, 285, 14, 'rgba(15,23,42,0.9)', '#fb923c', 1.6);
        HLP.text(c, '2CrO₄²⁻ (黃) ＋ 2H⁺  ⇌  Cr₂O₇²⁻ (橘紅) ＋ H₂O', 628, 138, { size: 15, bold: true, align: 'center', color: '#fde047' });
        // Forward & Reverse Rate bars
        const boost = st.catPulse > 0 ? 35 : 0;
        const rFwd = 50 + (st.targetOrange - st.orangeRatio) * 80 + boost;
        const rRev = 50 - (st.targetOrange - st.orangeRatio) * 80 + boost;
        HLP.text(c, '正反應速率 R正 (向右變橘)', 420, 195, { size: 13, color: '#fb923c' });
        HLP.rrect(c, 420, 210, Math.min(410, Math.max(20, rFwd * 3.8)), 22, 6, '#fb923c');
        HLP.text(c, '逆反應速率 R逆 (向左變黃)', 420, 262, { size: 13, color: '#facc15' });
        HLP.rrect(c, 420, 277, Math.min(410, Math.max(20, rRev * 3.8)), 22, 6, '#facc15');
        HLP.text(c, Math.abs(rFwd - rRev) < 3 ? '✅ 已達新動態平衡：R正 ＝ R逆' : '⚡ 平衡移動中...', 628, 338, { size: 15, bold: true, align: 'center', color: '#4ade80' });
        HLP.badge(c, st.msg, 45, 42, 'rgba(250,204,21,0.2)', '#fde047');
      }
    },
    readouts(st, p) {
      if (p.mode === 'collide') {
        const rate = Math.min(100, Math.round((p.conc / 40) * (p.temp / 80) * 85 + (p.cat ? 28 : 0)));
        return [
          { label: '有效碰撞速率', value: rate + ' %', color: '#4ade80' },
          { label: '分子動能(溫度)', value: p.temp + ' °C', color: '#fb923c' },
          { label: '催化劑狀態', value: p.cat ? '已啟用（降門檻）' : '未啟用', color: '#c084fc' }
        ];
      }
      return [
        { label: '優勢離子', value: st.orangeRatio > 0.5 ? 'Cr₂O₇²⁻（橘紅）' : 'CrO₄²⁻（鮮黃）', color: st.orangeRatio > 0.5 ? '#fb923c' : '#facc15' },
        { label: '平衡條件', value: '密閉且 R正 ＝ R逆', color: '#4ade80' },
        { label: '催化劑影響', value: '正逆同加速・不移動', color: '#c084fc' }
      ];
    }
  };

  // #44 organic: 肥皂親油親水微胞去污 + 熱塑性vs熱固性聚合物加熱
  E['organic'] = {
    principle: '肥皂以「親油長碳鏈」插進油汙、「親水端」朝外形成微胞帶走；鏈狀熱塑性可加熱回收、網狀熱固性不可',
    formula: '酯化：酸 + 醇 —(濃H₂SO₄)→ 酯(浮水上) + 水 ｜ 皂化：油脂 + NaOH → 肥皂 + 甘油（飽和食鹽水鹽析）',
    missions: [
      '在「🧼 肥皂去污微胞」把肥皂與搓揉進度從 0% 拉到 100%，觀察親油端如何包覆油滴拉離衣服！',
      '切換到「♻️ 聚合物加熱」，對比「鏈狀(寶特瓶 PE/PET)」與「網狀(電木/輪胎)」加熱後的分子鍵變化！'
    ],
    modes: [
      { id: 'soap', label: '🧼 肥皂微胞去污原理' },
      { id: 'poly', label: '♻️ 鏈狀(熱塑) vs 網狀(熱固)' }
    ],
    controls: [
      { id: 'wash', label: '加肥皂與搓揉清洗進度', type: 'range', min: 0, max: 100, step: 2, value: 15, unit: ' %', mode: 'soap' },
      { id: 'pType', label: '聚合物結構', type: 'select', value: 'chain', mode: 'poly', options: [
        { v: 'chain', t: '鏈狀聚合物（熱塑性：PE、PP、寶特瓶 → 可回收！）' },
        { v: 'net',   t: '網狀聚合物（熱固性：電木、輪胎 → 不可回收！）' }
      ]},
      { id: 'pHeat', label: '加熱溫度', type: 'range', min: 25, max: 260, step: 5, value: 40, unit: ' °C', mode: 'poly' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'soap') {
        const w = p.wash / 100;
        // Water background + Fabric at bottom
        c.fillStyle = 'rgba(56,189,248,0.16)'; c.fillRect(0, 50, W, 310);
        HLP.rrect(c, 40, 355, W - 80, 65, 10, '#334155', '#94a3b8', 2);
        HLP.text(c, '👕 衣物纖維表面', 450, 388, { size: 15, bold: true, align: 'center', color: '#e2e8f0' });
        // 3 Oil droplets lifting off as w increases
        [230, 450, 670].forEach((ox, idx) => {
          const lift = Math.max(0, (w - 0.35) / 0.65) * (155 + idx * 12) + Math.sin(st.t * 2 + idx) * (w > 0.4 ? 6 : 0);
          const oy = 330 - lift;
          c.fillStyle = '#eab308'; c.beginPath(); c.arc(ox, oy, 26, 0, Math.PI * 2); c.fill();
          HLP.text(c, '油汙', ox, oy, { size: 12, bold: true, align: 'center', color: '#0f172a' });
          // Soap molecules approaching & surrounding oil drop
          const nSoap = Math.round(w * 12);
          for (let i = 0; i < nSoap; i++) {
            const ang = (i / 12) * Math.PI * 2 + st.t * 0.4;
            const dist = 62 - Math.min(1, w * 1.4) * 28;
            const tailX = ox + Math.cos(ang) * dist, tailY = oy + Math.sin(ang) * dist;
            const headX = ox + Math.cos(ang) * (dist + 22), headY = oy + Math.sin(ang) * (dist + 22);
            c.strokeStyle = '#fb923c'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(tailX, tailY); c.lineTo(headX, headY); c.stroke();
            c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(headX, headY, 6, 0, Math.PI * 2); c.fill();
          }
        });
        HLP.badge(c, w < 0.3 ? '1. 加入肥皂：橘色「親油端(長碳鏈)」朝油汙靠近' : w < 0.7 ? '2. 親油端插入油汙，藍色「親水端(-COO⁻)」朝向水流！' : '3. ✅ 形成水溶性微胞，把油汙完整拉離衣服帶走！', 50, 32, 'rgba(56,189,248,0.22)', '#7dd3fc');
      } else {
        const melt = p.pType === 'chain' ? Math.max(0, (p.pHeat - 110) / 140) : 0;
        const char = p.pType === 'net' ? Math.max(0, (p.pHeat - 190) / 70) : 0;
        for (let row = 0; row < 4; row++) {
          const baseY = 120 + row * 72 + melt * Math.sin(st.t * 2 + row) * 22;
          c.strokeStyle = char > 0.3 ? '#475569' : (p.pType === 'chain' ? '#4ade80' : '#fb923c');
          c.lineWidth = 5; c.beginPath();
          for (let col = 0; col < 8; col++) {
            const bx = 140 + col * 86 + melt * (row % 2 ? 32 : -32);
            const by = baseY + Math.sin(col * 1.2 + st.t * (1 + melt * 4)) * (6 + melt * 18);
            if (col === 0) c.moveTo(bx, by); else c.lineTo(bx, by);
            c.fillStyle = char > 0.3 ? '#1e293b' : '#f8fafc';
            c.fillRect(bx - 5, by - 5, 10, 10);
          }
          c.stroke();
          // Cross-links for thermoset network!
          if (p.pType === 'net' && row < 3) {
            c.strokeStyle = '#fb7185'; c.lineWidth = 3.5;
            for (let col = 1; col < 7; col += 2) {
              const bx = 140 + col * 86;
              c.beginPath(); c.moveTo(bx, baseY); c.lineTo(bx, baseY + 72); c.stroke();
            }
          }
        }
        HLP.badge(c, p.pType === 'chain'
          ? (melt > 0.2 ? '♻️ 鏈狀分子無交聯鍵 ➔ 加熱軟化滑動，可熔融回收重塑！' : '鏈狀熱塑性塑膠（常溫固態，加熱試試！）')
          : (char > 0.2 ? '🔥 網狀交聯鍵鎖死 ➔ 加熱不熔化，高溫直接碳化焦黑（不可回收）！' : '網狀熱固性塑膠（紅色交聯鍵牢牢鎖住各長鏈）'),
          65, 42, p.pType === 'chain' ? 'rgba(34,197,94,0.22)' : 'rgba(251,113,133,0.22)', p.pType === 'chain' ? '#86efac' : '#fda4af');
      }
    },
    readouts(st, p) {
      if (p.mode === 'soap') {
        return [
          { label: '插入油汙部位', value: '親油端（長碳鏈）', color: '#fb923c' },
          { label: '溶於水部位', value: '親水端 (-COO⁻)', color: '#38bdf8' },
          { label: '去污進度', value: p.wash + ' %', color: '#4ade80' }
        ];
      }
      return [
        { label: '結構分類', value: p.pType === 'chain' ? '鏈狀（熱塑性）' : '網狀（熱固性）', color: p.pType === 'chain' ? '#4ade80' : '#fb7185' },
        { label: '目前溫度', value: p.pHeat + ' °C', color: '#facc15' },
        { label: '回收重塑能力', value: p.pType === 'chain' ? '✅ 可加熱回收重塑' : '❌ 不可回收重塑', color: '#38bdf8' }
      ];
    }
  };

  // #45 force-pressure: 虎克彈簧 + 靜動摩擦力曲線 + 托里切利水銀柱 + 阿基米德貨輪浮力槽
  E['force-pressure'] = {
    principle: '虎克定律 F=kΔx；未動前靜摩擦=外力，動後為定值動摩擦；1atm=76cmHg(無關斜/粗)；浮體 B=W、沉體 B=V×d液',
    formula: 'F = kΔx ｜ P = h×d ｜ 1 atm = 76 cmHg = 1033.6 gw/cm² ｜ 浮力 B = V液面下 × d液',
    missions: [
      '在「📦 摩擦力曲線」慢慢把水平推力從 0 拉過 45 gw，觀察靜摩擦 45° 斜線到最大靜摩擦斷崖降為動摩擦！',
      '在「🌡️ 托里切利水銀柱」大幅傾斜玻璃管（0°→48°），驗證「垂直高度」是否永遠鎖死在 76.0 cm！',
      '在「🚢 阿基米德浮力槽」把貨輪從淡水(1.0)切到海水(1.2)，驗證浮力 B 維持不變但吃水變淺！'
    ],
    modes: [
      { id: 'friction', label: '📦 靜/動摩擦力曲線' },
      { id: 'torr',     label: '🌡️ 托里切利 76cmHg' },
      { id: 'buoy',     label: '🚢 貨輪浮力水槽' },
      { id: 'hooke',    label: '📏 虎克彈簧 F=kΔx' }
    ],
    controls: [
      { id: 'pushF', label: '水平施力 F（推木塊）', type: 'range', min: 0, max: 80, step: 1, value: 25, unit: ' gw', mode: 'friction' },
      { id: 'normW', label: '木塊正向力 W（總重）', type: 'range', min: 50, max: 150, step: 10, value: 100, unit: ' gw', mode: 'friction' },
      { id: 'tilt',  label: '水銀玻璃管傾斜角度 θ', type: 'range', min: 0, max: 48, step: 2, value: 0, unit: '°', mode: 'torr' },
      { id: 'atm',   label: '外界大氣壓力', type: 'range', min: 0.7, max: 1.1, step: 0.05, value: 1.0, unit: ' atm', mode: 'torr' },
      { id: 'bDen',  label: '物體密度（貨輪/木球/鐵球）', type: 'range', min: 0.3, max: 2.0, step: 0.1, value: 0.6, unit: ' g/cm³', mode: 'buoy' },
      { id: 'lDen',  label: '液體密度（淡水 1.0 → 濃海水 1.2）', type: 'range', min: 0.8, max: 1.3, step: 0.05, value: 1.0, unit: ' g/cm³', mode: 'buoy' },
      { id: 'hW',    label: '懸掛砝碼重量 F', type: 'range', min: 0, max: 100, step: 10, value: 40, unit: ' gw', mode: 'hooke' },
      { id: 'hK',    label: '彈簧彈性常數 k', type: 'range', min: 5, max: 20, step: 5, value: 10, unit: ' gw/cm', mode: 'hooke' }
    ],
    init(st) { st.bx = 110; },
    update(dt, st, p) {
      if (p.mode === 'friction') {
        const fsMax = p.normW * 0.45;
        if (p.pushF > fsMax) {
          st.bx = 80 + ((st.bx - 80 + dt * (p.pushF - p.normW * 0.35) * 3.5) % 240);
        } else st.bx = 130;
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'friction') {
        const fsMax = p.normW * 0.45, fk = p.normW * 0.35;
        const moving = p.pushF > fsMax;
        const fCur = moving ? fk : p.pushF;
        // Table & Block
        c.fillStyle = '#334155'; c.fillRect(35, 305, 365, 22);
        HLP.rrect(c, st.bx, 235, 92, 70, 8, moving ? '#facc15' : '#38bdf8', '#f8fafc', 2);
        HLP.text(c, `${p.normW}gw`, st.bx + 46, 270, { size: 14, bold: true, align: 'center', color: '#0f172a' });
        if (p.pushF > 0) HLP.arrow(c, st.bx + 92, 270, st.bx + 92 + p.pushF * 1.1, 270, '#4ade80', 3.5);
        if (fCur > 0) HLP.arrow(c, st.bx, 296, st.bx - fCur * 1.1, 296, '#fb7185', 3.5);
        HLP.badge(c, moving ? `滑動中！動摩擦力定值 = ${fk.toFixed(0)} gw` : `靜止未動！靜摩擦力 = 外力 = ${fCur.toFixed(0)} gw`, 40, 50, moving ? 'rgba(250,204,21,0.22)' : 'rgba(56,189,248,0.22)', moving ? '#fde047' : '#7dd3fc');
        // Friction curve
        const box = HLP.plotBox(c, 435, 70, 425, 330, '📈 摩擦力－外力關係曲線（注意最大靜摩擦斷崖！）', '水平外力 F (gw)', '摩擦力 f (gw)');
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath();
        c.moveTo(box.gx, box.gy + box.gh);
        const xM = box.gx + (fsMax / 80) * box.gw, yM = box.gy + box.gh - (fsMax / 80) * box.gh;
        const yK = box.gy + box.gh - (fk / 80) * box.gh;
        c.lineTo(xM, yM); c.lineTo(xM, yK); c.lineTo(box.gx + box.gw, yK); c.stroke();
        const px = box.gx + (p.pushF / 80) * box.gw, py = box.gy + box.gh - (fCur / 80) * box.gh;
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, py, 7, 0, Math.PI * 2); c.fill();
      } else if (p.mode === 'torr') {
        const hCm = 76 * p.atm;
        const hPx = hCm * 2.7;
        const rad = p.tilt * Math.PI / 180;
        const baseX = 270, surfY = 345;
        // Mercury bath
        HLP.rrect(c, 120, surfY, 320, 72, 10, '#64748b', '#cbd5e1', 2);
        // Tilted glass tube
        const tubeLen = 300;
        const tx = baseX + Math.sin(rad) * tubeLen, ty = surfY - Math.cos(rad) * tubeLen;
        const hgLen = Math.min(tubeLen, hPx / Math.cos(rad));
        const hx = baseX + Math.sin(rad) * hgLen, hy = surfY - Math.cos(rad) * hgLen;
        c.save(); c.lineCap = 'round';
        c.strokeStyle = 'rgba(226,232,240,0.45)'; c.lineWidth = 26;
        c.beginPath(); c.moveTo(baseX, surfY + 12); c.lineTo(tx, ty); c.stroke();
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 18;
        c.beginPath(); c.moveTo(baseX, surfY + 12); c.lineTo(hx, hy); c.stroke();
        c.restore();
        // Horizontal vertical height line
        c.strokeStyle = '#facc15'; c.setLineDash([6, 4]); c.lineWidth = 2;
        c.beginPath(); c.moveTo(110, hy); c.lineTo(hx + 20, hy); c.stroke(); c.setLineDash([]);
        HLP.arrow(c, 145, surfY, 145, hy, '#facc15', 2.5);
        HLP.text(c, `垂直高 h = ${hCm.toFixed(1)} cm`, 155, (surfY + hy) / 2, { size: 14, bold: true, color: '#fde047' });
        HLP.text(c, '托里切利真空', tx + 18, ty + 16, { size: 12, bold: true, color: '#7dd3fc' });
        HLP.rrect(c, 505, 95, 355, 270, 14, 'rgba(15,23,42,0.9)', '#38bdf8', 1.5);
        HLP.text(c, '🌡️ 托里切利大氣壓鐵律', 525, 130, { size: 16, bold: true, color: '#7dd3fc' });
        HLP.text(c, `管傾角 θ = ${p.tilt}°`, 525, 175, { size: 14, color: '#e2e8f0' });
        HLP.text(c, `管內水銀「斜長」= ${(hCm / Math.cos(rad)).toFixed(1)} cm（變長!）`, 525, 210, { size: 14, color: '#fb923c' });
        HLP.text(c, `管內水銀「垂直高度」= ${hCm.toFixed(1)} cm（不變!）`, 525, 248, { size: 15, bold: true, color: '#4ade80' });
        HLP.text(c, `P = ${(hCm * 13.6).toFixed(1)} gw/cm²`, 525, 290, { size: 14, bold: true, color: '#fde047' });
      } else if (p.mode === 'buoy') {
        const V = 100, Wobj = V * p.bDen;
        const float = p.bDen <= p.lDen;
        const vSub = float ? (Wobj / p.lDen) : V;
        const B = vSub * p.lDen;
        HLP.beaker(c, 130, 95, 290, 295, 0.72, p.lDen > 1.02 ? 'rgba(45,212,191,0.38)' : 'rgba(56,189,248,0.32)', `液體密度 ${p.lDen.toFixed(2)} g/cm³`);
        const liqY = 390 - 0.72 * 281;
        const bh = 84, bw = 110;
        const by = float ? (liqY - bh * (1 - vSub / V)) : (384 - bh);
        HLP.rrect(c, 220, by, bw, bh, 10, float ? '#eab308' : '#64748b', '#f8fafc', 2);
        HLP.text(c, `物重 ${Wobj.toFixed(0)}gw`, 275, by + 32, { size: 13, bold: true, align: 'center', color: '#0f172a' });
        HLP.text(c, `沒入 ${vSub.toFixed(0)}%`, 275, by + 54, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        // Force vectors
        HLP.arrow(c, 275, by + bh / 2, 275, by + bh / 2 - Math.min(110, B * 0.7), '#4ade80', 4);
        HLP.arrow(c, 275, by + bh / 2, 275, by + bh / 2 + Math.min(110, Wobj * 0.7), '#fb7185', 4);
        HLP.rrect(c, 470, 95, 385, 290, 14, 'rgba(15,23,42,0.9)', '#4ade80', 1.5);
        HLP.text(c, '🚢 阿基米德浮力分析（V = 100 cm³）', 492, 130, { size: 16, bold: true, color: '#86efac' });
        HLP.text(c, `物體重量 W = ${Wobj.toFixed(1)} gw`, 492, 175, { size: 15, color: '#fda4af' });
        HLP.text(c, `所受浮力 B = V下 × d液 = ${B.toFixed(1)} gw`, 492, 212, { size: 15, bold: true, color: '#4ade80' });
        HLP.text(c, `沒入體積比例 = ${vSub.toFixed(1)} %`, 492, 248, { size: 15, color: '#7dd3fc' });
        HLP.text(c, float ? '✅ 浮體鐵律：B ＝ W！液體變濃時浮力不變、船身上浮！' : '⬇️ 沉體鐵律：B ＝ V × d液 ＜ W（多餘重量由杯底支撐）', 492, 300, { size: 13, bold: true, color: '#fde047' });
      } else {
        // Hooke's law
        const dx = p.hW / p.hK;
        const totL = 10 + dx;
        HLP.rrect(c, 130, 45, 160, 18, 4, '#64748b');
        // Spring coils
        const topY = 63, endY = 63 + totL * 11;
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath();
        c.moveTo(210, topY);
        for (let i = 1; i <= 12; i++) {
          const sy = topY + (i / 12) * (endY - topY);
          c.lineTo(210 + (i % 2 ? 22 : -22), sy);
        }
        c.lineTo(210, endY); c.stroke();
        // Weight block
        HLP.rrect(c, 182, endY, 56, 42, 8, '#facc15', '#78350f', 2);
        HLP.text(c, `${p.hW}gw`, 210, endY + 21, { size: 13, bold: true, align: 'center', color: '#0f172a' });
        // F vs dx plot
        const box = HLP.plotBox(c, 395, 70, 460, 325, '📈 虎克定律：外力 F 與「伸長量 Δx」成正比！', '伸長量 Δx (cm)', '外力 F (gw)');
        const px = box.gx + Math.min(1, dx / 20) * box.gw;
        const py = box.gy + box.gh - (p.hW / 100) * box.gh;
        c.strokeStyle = '#4ade80'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(box.gx, box.gy + box.gh); c.lineTo(px, py); c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(px, py, 7, 0, Math.PI * 2); c.fill();
        HLP.text(c, `原長 10 cm ＋ 伸長 ${dx.toFixed(1)} cm ＝ 總長 ${totL.toFixed(1)} cm`, box.gx + 15, box.gy + 22, { size: 13, bold: true, color: '#fde047' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'friction') {
        const fsM = p.normW * 0.45, fk = p.normW * 0.35, mv = p.pushF > fsM;
        return [
          { label: '目前摩擦力 f', value: (mv ? fk : p.pushF).toFixed(0) + ' gw', color: '#fb7185' },
          { label: '最大靜摩擦力', value: fsM.toFixed(0) + ' gw', color: '#facc15' },
          { label: '運動狀態', value: mv ? '滑動中（動摩擦定值）' : '靜止（靜摩擦=外力）', color: '#4ade80' }
        ];
      }
      if (p.mode === 'torr') {
        const h = 76 * p.atm;
        return [
          { label: '水銀垂直高度 h', value: h.toFixed(1) + ' cmHg', color: '#4ade80' },
          { label: '水銀柱斜長', value: (h / Math.cos(p.tilt * Math.PI / 180)).toFixed(1) + ' cm', color: '#fb923c' },
          { label: '大氣壓力換算', value: (h * 13.6).toFixed(1) + ' gw/cm²', color: '#38bdf8' }
        ];
      }
      if (p.mode === 'buoy') {
        const Wobj = 100 * p.bDen, fl = p.bDen <= p.lDen, vSub = fl ? Wobj / p.lDen : 100;
        return [
          { label: '所受浮力 B', value: (vSub * p.lDen).toFixed(1) + ' gw', color: '#4ade80' },
          { label: '物重 W', value: Wobj.toFixed(1) + ' gw', color: '#fb7185' },
          { label: '吃水沒入率', value: vSub.toFixed(1) + ' %', color: '#38bdf8' }
        ];
      }
      return [
        { label: '伸長量 Δx = F/k', value: (p.hW / p.hK).toFixed(1) + ' cm', color: '#4ade80' },
        { label: '彈簧總長度', value: (10 + p.hW / p.hK).toFixed(1) + ' cm', color: '#facc15' },
        { label: '彈性常數 k', value: p.hK + ' gw/cm', color: '#38bdf8' }
      ];
    }
  };

  // #46 motion-newton: v-t 圖斜率面積即時小車運動 + 牛頓第二定律 F=ma 滑車模擬
  E['motion-newton'] = {
    principle: 'v-t 圖斜率＝加速度 a、面積＝位移 Δx；牛頓第一慣性、第二 F＝ma、第三作用力反作用力作用於異物不可抵銷！',
    formula: 'v = v₀ + at ｜ Δx = v₀t + ½at² (v-t 面積) ｜ F = m × a (1 kgw = 9.8 N)',
    missions: [
      '在「📈 v-t 圖面積與小車」設定 v₀=0、a=5 m/s²、t=4s，驗證斜率=5、三角形位移面積=40 m！',
      '把初速 v₀ 設為 +15、加速度設為 -5（減速煞車），觀察速度穿過 v=0 橫軸瞬間小車立刻折返！',
      '切換到「🏎️ 滑車 F=ma」，比較改變拉力 F 與滑車質量 m 對加速度的影響！'
    ],
    modes: [
      { id: 'vt',  label: '📈 v-t 圖斜率面積與小車' },
      { id: 'fma', label: '🏎️ 滑車驗證 F = m × a' }
    ],
    controls: [
      { id: 'v0', label: '初速度 v₀', type: 'range', min: 0, max: 20, step: 5, value: 0, unit: ' m/s', mode: 'vt' },
      { id: 'acc', label: '加速度 a（負值表減速煞車）', type: 'range', min: -6, max: 6, step: 1, value: 5, unit: ' m/s²', mode: 'vt' },
      { id: 'dur', label: '運動時間 t', type: 'range', min: 1, max: 6, step: 1, value: 4, unit: ' s', mode: 'vt' },
      { id: 'fPull', label: '水平淨拉力 F', type: 'range', min: 0, max: 20, step: 2, value: 10, unit: ' N', mode: 'fma' },
      { id: 'cartM', label: '滑車總質量 m', type: 'range', min: 1, max: 5, step: 1, value: 2, unit: ' kg', mode: 'fma' }
    ],
    init(st) { st.cx = 90; st.cv = 0; },
    update(dt, st, p) {
      if (p.mode === 'fma') {
        const a = p.fPull / p.cartM;
        st.cv += a * dt * 22;
        st.cx += st.cv * dt;
        if (st.cx > 760 || p.fPull === 0) { st.cx = 90; st.cv = 0; }
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'vt') {
        const vEnd = p.v0 + p.acc * p.dur;
        const disp = (p.v0 + vEnd) * 0.5 * p.dur;
        const box = HLP.plotBox(c, 48, 58, 495, 345, '📈 速度－時間（v-t）圖：斜率＝a、著色面積＝位移！', '時間 t (s)', '速度 v (m/s)');
        const zeroY = box.gy + box.gh * 0.62;
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(box.gx, zeroY); c.lineTo(box.gx + box.gw, zeroY); c.stroke();
        const x1 = box.gx, y1 = zeroY - (p.v0 / 35) * (box.gh * 0.6);
        const x2 = box.gx + (p.dur / 6) * box.gw, y2 = zeroY - (Math.max(-22, Math.min(35, vEnd)) / 35) * (box.gh * 0.6);
        // Shaded displacement area
        c.fillStyle = disp >= 0 ? 'rgba(56,189,248,0.26)' : 'rgba(251,113,133,0.26)';
        c.beginPath(); c.moveTo(x1, zeroY); c.lineTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x2, zeroY); c.closePath(); c.fill();
        c.strokeStyle = '#facc15'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.fillStyle = '#4ade80'; c.beginPath(); c.arc(x2, y2, 7, 0, Math.PI * 2); c.fill();

        // Right summary & animated car track
        HLP.rrect(c, 570, 58, 290, 345, 16, 'rgba(15,23,42,0.9)', '#38bdf8', 1.8);
        HLP.text(c, '🏎️ 運動狀態即時解讀', 715, 94, { size: 16, bold: true, align: 'center', color: '#7dd3fc' });
        HLP.text(c, `末速度 v = ${vEnd.toFixed(1)} m/s`, 595, 140, { size: 15, bold: true, color: '#fde047' });
        HLP.text(c, `斜率(加速度) a = ${p.acc} m/s²`, 595, 178, { size: 14, color: '#e2e8f0' });
        HLP.text(c, `圖下面積(位移) = ${disp.toFixed(1)} m`, 595, 216, { size: 15, bold: true, color: '#4ade80' });
        const modeTxt = p.acc === 0 ? '水平線 ➔ 等速度運動！' : (p.v0 > 0 && vEnd < 0 ? '⚡ 穿過 v=0 ➔ 速度反向折返！' : (p.acc > 0 ? '↗️ 等加速度加速中' : '↘️ 等減速度煞車中'));
        HLP.text(c, modeTxt, 595, 265, { size: 13, bold: true, color: '#fb923c' });
        // Mini track
        c.strokeStyle = '#64748b'; c.lineWidth = 4; c.beginPath(); c.moveTo(595, 345); c.lineTo(835, 345); c.stroke();
        const prog = (st.t * 0.45) % 1;
        const tCur = prog * p.dur;
        const dCur = p.v0 * tCur + 0.5 * p.acc * tCur * tCur;
        const cx = Math.max(605, Math.min(820, 610 + dCur * 2.1));
        HLP.rrect(c, cx - 18, 320, 36, 22, 6, '#38bdf8', '#fff', 1.5);
      } else {
        const a = p.fPull / p.cartM;
        c.fillStyle = '#334155'; c.fillRect(40, 295, 820, 20);
        HLP.rrect(c, st.cx, 220, 110, 72, 12, '#2563eb', '#93c5fd', 2.5);
        HLP.text(c, `${p.cartM} kg 滑車`, st.cx + 55, 256, { size: 15, bold: true, align: 'center', color: '#fff' });
        if (p.fPull > 0) HLP.arrow(c, st.cx + 112, 256, st.cx + 112 + p.fPull * 6, 256, '#4ade80', 5);
        HLP.badge(c, `牛頓第二定律：a = F ÷ m = ${p.fPull} ÷ ${p.cartM} = ${a.toFixed(2)} m/s²（合力為 0 ➔ 慣性靜止或等速！）`, 90, 62, 'rgba(56,189,248,0.22)', '#7dd3fc');
        HLP.rrect(c, 85, 345, 730, 82, 14, 'rgba(15,23,42,0.9)', '#facc15', 1.5);
        HLP.text(c, `質量 ${p.cartM} kg 滑車在地球重量 ＝ ${p.cartM} kgw ＝ ${(p.cartM * 9.8).toFixed(1)} 牛頓 (N)`, 450, 375, { size: 15, bold: true, align: 'center', color: '#fde047' });
        HLP.text(c, '💡 牛頓第三定律：滑車壓桌面與桌面撐滑車等大反向，但作用於不同物體【絕不可抵銷】！', 450, 405, { size: 13, align: 'center', color: '#cbd5e1' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'vt') {
        const vEnd = p.v0 + p.acc * p.dur, d = (p.v0 + vEnd) * 0.5 * p.dur;
        return [
          { label: '末速度 v = v₀+at', value: vEnd.toFixed(1) + ' m/s', color: '#facc15' },
          { label: '位移 Δx (v-t 面積)', value: d.toFixed(1) + ' m', color: '#4ade80' },
          { label: '加速度 a (斜率)', value: p.acc + ' m/s²', color: '#38bdf8' }
        ];
      }
      return [
        { label: '加速度 a = F/m', value: (p.fPull / p.cartM).toFixed(2) + ' m/s²', color: '#4ade80' },
        { label: '物重換算 (1kgw=9.8N)', value: (p.cartM * 9.8).toFixed(1) + ' N', color: '#facc15' },
        { label: '合力為 0 狀態', value: '靜止或等速直線（慣性）', color: '#38bdf8' }
      ];
    }
  };

  // #47 work-energy: 雲霄飛車力學能守恆 (Ek↔Ep 能量條) + 蹺蹺板力矩平衡
  E['work-energy'] = {
    principle: '無摩擦時力學能守恆（Ek＋Ep＝定值）；力矩 τ＝F×d，平衡時順時針力矩和＝逆時針力矩和；簡單機械永不省功！',
    formula: 'W = F×s ｜ Ek = ½mv² ｜ Ep = mgh ｜ 力矩 τ = F×d（垂直力臂）',
    missions: [
      '在「🎢 雲霄飛車能量守恆」觀察鋼球滑到最低點時，藍色位能 Ep 完全轉為綠色動能 Ek，但黃色總能永遠水平不變！',
      '切換到「⚖️ 蹺蹺板力矩平衡」，調整右邊力臂 d₂ 讓 40kg×2m 與 20kg×d₂ 達成完美水平平衡！'
    ],
    modes: [
      { id: 'coaster', label: '🎢 雲霄飛車力學能守恆' },
      { id: 'torque',  label: '⚖️ 蹺蹺板力矩平衡 τ=Fd' }
    ],
    controls: [
      { id: 'h0', label: '起始釋放高度 h（2 kg 鋼球）', type: 'range', min: 2, max: 10, step: 1, value: 8, unit: ' m', mode: 'coaster' },
      { id: 'f1', label: '左側重量 F₁（逆時針）', type: 'range', min: 10, max: 60, step: 5, value: 40, unit: ' kgw', mode: 'torque' },
      { id: 'd1', label: '左側力臂 d₁', type: 'range', min: 1, max: 5, step: 0.5, value: 2, unit: ' m', mode: 'torque' },
      { id: 'f2', label: '右側重量 F₂（順時針）', type: 'range', min: 10, max: 60, step: 5, value: 20, unit: ' kgw', mode: 'torque' },
      { id: 'd2', label: '右側力臂 d₂（調到平衡！）', type: 'range', min: 1, max: 5, step: 0.5, value: 3, unit: ' m', mode: 'torque' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'coaster') {
        const g = 9.8, m = 2;
        const phase = Math.cos(st.t * 1.9); // -1..+1 horizontal position along parabolic U-track
        const hCur = p.h0 * phase * phase;
        const ep = m * g * hCur;
        const eTot = m * g * p.h0;
        const ek = eTot - ep;
        const vCur = Math.sqrt(Math.max(0, 2 * g * (p.h0 - hCur)));
        // U-shaped frictionless track
        c.strokeStyle = '#38bdf8'; c.lineWidth = 5; c.beginPath();
        for (let u = -1; u <= 1.01; u += 0.05) {
          const tx = 290 + u * 210, ty = 375 - (u * u) * (p.h0 * 24);
          if (u === -1) c.moveTo(tx, ty); else c.lineTo(tx, ty);
        }
        c.stroke();
        const bx = 290 + phase * 210, by = 375 - hCur * 24;
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(bx, by - 12, 14, 0, Math.PI * 2); c.fill();
        HLP.text(c, `v=${vCur.toFixed(1)}m/s`, bx, by - 36, { size: 12, bold: true, align: 'center', color: '#fde047' });

        // Real-time Energy Bars on right
        HLP.rrect(c, 555, 65, 305, 335, 16, 'rgba(15,23,42,0.9)', '#4ade80', 1.8);
        HLP.text(c, '⚡ 即時能量守恆長條圖', 708, 98, { size: 16, bold: true, align: 'center', color: '#86efac' });
        const maxE = 2 * 9.8 * 10;
        [
          { l: '動能 Ek', v: ek, col: '#4ade80', x: 595 },
          { l: '位能 Ep', v: ep, col: '#38bdf8', x: 682 },
          { l: '總力學能', v: eTot, col: '#facc15', x: 769 }
        ].forEach(b => {
          const bh = Math.max(4, (b.v / maxE) * 210);
          HLP.rrect(c, b.x, 340 - bh, 52, bh, 6, b.col);
          HLP.text(c, b.l, b.x + 26, 360, { size: 12, bold: true, align: 'center', color: b.col });
          HLP.text(c, b.v.toFixed(0) + 'J', b.x + 26, 326 - bh, { size: 11, bold: true, align: 'center', color: '#fff' });
        });
      } else {
        const tL = p.f1 * p.d1, tR = p.f2 * p.d2;
        const diff = tR - tL;
        const ang = Math.max(-0.32, Math.min(0.32, diff * 0.005));
        const cx = 450, cy = 275;
        // Fulcrum triangle
        c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - 32, cy + 75); c.lineTo(cx + 32, cy + 75); c.closePath(); c.fill();
        c.save(); c.translate(cx, cy); c.rotate(ang);
        HLP.rrect(c, -320, -10, 640, 20, 8, '#94a3b8', '#f8fafc', 2);
        // Left weight
        const lx = -p.d1 * 56, rx = p.d2 * 56;
        HLP.rrect(c, lx - 34, -68, 68, 56, 8, '#38bdf8', '#fff', 2);
        HLP.text(c, `${p.f1}kg`, lx, -40, { size: 14, bold: true, align: 'center', color: '#0f172a' });
        HLP.rrect(c, rx - 34, -68, 68, 56, 8, '#fb7185', '#fff', 2);
        HLP.text(c, `${p.f2}kg`, rx, -40, { size: 14, bold: true, align: 'center', color: '#fff' });
        c.restore();
        const bal = Math.abs(diff) < 0.01;
        HLP.badge(c, bal
          ? `✅ 完美力矩平衡！逆時針 ${tL.toFixed(1)} ＝ 順時針 ${tR.toFixed(1)} kgw·m`
          : `⚠️ 傾斜中！逆時針 ${tL.toFixed(1)} vs 順時針 ${tR.toFixed(1)}（往${diff > 0 ? '右順時針' : '左逆時針'}傾倒！）`,
          155, 58, bal ? 'rgba(34,197,94,0.25)' : 'rgba(251,113,133,0.25)', bal ? '#86efac' : '#fda4af');
      }
    },
    readouts(st, p) {
      if (p.mode === 'coaster') {
        const tot = 2 * 9.8 * p.h0, vmax = Math.sqrt(2 * 9.8 * p.h0);
        return [
          { label: '總力學能 (守恆定值)', value: tot.toFixed(1) + ' J', color: '#facc15' },
          { label: '最低點最大速率', value: vmax.toFixed(1) + ' m/s', color: '#4ade80' },
          { label: '軌道支撐力作功', value: '0 J (永遠垂直位移!)', color: '#38bdf8' }
        ];
      }
      const tL = p.f1 * p.d1, tR = p.f2 * p.d2;
      return [
        { label: '逆時針力矩 F₁d₁', value: tL.toFixed(1) + ' kgw·m', color: '#38bdf8' },
        { label: '順時針力矩 F₂d₂', value: tR.toFixed(1) + ' kgw·m', color: '#fb7185' },
        { label: '平衡狀態', value: Math.abs(tL - tR) < 0.01 ? '✅ 水平平衡！' : (tR > tL ? '向右順時針傾' : '向左逆時針傾'), color: '#4ade80' }
      ];
    }
  };

  // #48 electricity: 串並聯歐姆定律電路台 (電子流vs電流) + 感應起電四步驟
  E['electricity'] = {
    principle: '歐姆定律 V=IR；串聯 I同V加(R總變大)；並聯 V同I加(越並總電阻越小、總電流越大!)；真實電子流與電流相反！',
    formula: 'V = I × R ｜ 串聯：R總 = R₁+R₂ ｜ 並聯：1/R總 = 1/R₁ + 1/R₂ ｜ 電子流：負極 → 正極',
    missions: [
      '固定 V=12V、R₁=6Ω、R₂=6Ω，比較「串聯（R總=12Ω, I=1A）」與「並聯（R總=3Ω, I=4A）」總電流暴增 4 倍！',
      '觀察藍色電子流顆粒由「電池負極 → 正極」流動，與紅色傳統電流箭頭方向完全相反！'
    ],
    modes: [
      { id: 'circuit', label: '💡 串聯 vs 並聯歐姆電路台' },
      { id: 'induct',  label: '⚡ 金屬球感應起電四步驟' }
    ],
    controls: [
      { id: 'conn', label: '電路接法', type: 'select', value: 'par', mode: 'circuit', options: [
        { v: 'ser', t: '🔗 串聯電路（I 同・V 加・R總 = R₁ + R₂）' },
        { v: 'par', t: '🔀 並聯電路（V 同・I 加・越並總電阻越小！）' }
      ]},
      { id: 'volt', label: '電池總電壓 V', type: 'range', min: 3, max: 18, step: 3, value: 12, unit: ' V', mode: 'circuit' },
      { id: 'r1',   label: '電阻 R₁', type: 'range', min: 2, max: 12, step: 2, value: 6, unit: ' Ω', mode: 'circuit' },
      { id: 'r2',   label: '電阻 R₂', type: 'range', min: 2, max: 12, step: 2, value: 6, unit: ' Ω', mode: 'circuit' },
      { id: 'iStep', label: '感應起電步驟（1 靠近 → 2 接地 → 3 先移手 → 4 再移棒！）', type: 'range', min: 1, max: 4, step: 1, value: 3, mode: 'induct' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'circuit') {
        const isPar = p.conn === 'par';
        const rTot = isPar ? (p.r1 * p.r2) / (p.r1 + p.r2) : (p.r1 + p.r2);
        const iTot = p.volt / rTot;
        // Battery on left
        HLP.rrect(c, 75, 175, 70, 120, 10, '#1e293b', '#facc15', 2.5);
        HLP.text(c, '＋', 110, 195, { size: 20, bold: true, align: 'center', color: '#fb7185' });
        HLP.text(c, `${p.volt}V`, 110, 235, { size: 18, bold: true, align: 'center', color: '#fde047' });
        HLP.text(c, '－', 110, 275, { size: 20, bold: true, align: 'center', color: '#38bdf8' });

        // Circuit wires
        c.strokeStyle = '#94a3b8'; c.lineWidth = 4;
        if (!isPar) {
          c.strokeRect(110, 110, 440, 250);
          HLP.rrect(c, 220, 88, 100, 44, 10, '#312e81', '#818cf8', 2);
          HLP.text(c, `R₁=${p.r1}Ω`, 270, 110, { size: 15, bold: true, align: 'center', color: '#fff' });
          HLP.rrect(c, 380, 88, 100, 44, 10, '#0f766e', '#2dd4bf', 2);
          HLP.text(c, `R₂=${p.r2}Ω`, 430, 110, { size: 15, bold: true, align: 'center', color: '#fff' });
        } else {
          c.strokeRect(110, 110, 440, 250);
          c.beginPath(); c.moveTo(210, 235); c.lineTo(550, 235); c.stroke();
          HLP.rrect(c, 315, 88, 110, 44, 10, '#312e81', '#818cf8', 2);
          HLP.text(c, `R₁=${p.r1}Ω`, 370, 110, { size: 15, bold: true, align: 'center', color: '#fff' });
          HLP.rrect(c, 315, 213, 110, 44, 10, '#0f766e', '#2dd4bf', 2);
          HLP.text(c, `R₂=${p.r2}Ω`, 370, 235, { size: 15, bold: true, align: 'center', color: '#fff' });
        }
        // Moving blue electrons (from - bottom to + top!)
        for (let i = 0; i < 8; i++) {
          const ex = 140 + ((st.t * (30 + iTot * 35) + i * 52) % 390);
          c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(ex, 360, 5.5, 0, Math.PI * 2); c.fill();
        }
        HLP.arrow(c, 165, 386, 330, 386, '#38bdf8', 3);
        HLP.text(c, '🔵 真實電子流（由電池負極流出）', 250, 408, { size: 12, bold: true, align: 'center', color: '#7dd3fc' });
        HLP.arrow(c, 330, 62, 165, 62, '#fb7185', 3);
        HLP.text(c, '🔴 傳統電流 I（正極流出，與電子流相反！）', 320, 42, { size: 12, bold: true, align: 'center', color: '#fda4af' });

        // Live Ammeter & Meter Panel
        HLP.rrect(c, 590, 75, 275, 315, 16, 'rgba(15,23,42,0.92)', '#4ade80', 1.8);
        HLP.text(c, '📊 電路即時量測儀', 728, 110, { size: 16, bold: true, align: 'center', color: '#86efac' });
        HLP.text(c, `總電阻 R總 = ${rTot.toFixed(2)} Ω`, 615, 155, { size: 15, bold: true, color: '#fde047' });
        HLP.text(c, `安培計 I總 = ${iTot.toFixed(2)} A`, 615, 195, { size: 16, bold: true, color: '#4ade80' });
        const i1 = isPar ? p.volt / p.r1 : iTot, i2 = isPar ? p.volt / p.r2 : iTot;
        HLP.text(c, `支路 I₁ = ${i1.toFixed(2)} A｜I₂ = ${i2.toFixed(2)} A`, 615, 238, { size: 13, color: '#7dd3fc' });
        HLP.text(c, isPar ? '✅ 並聯：電壓同、總電阻更小！' : '🔗 串聯：電流同、電阻越大分壓越大', 615, 290, { size: 13, bold: true, color: '#c084fc' });
        HLP.text(c, '⚠️ 安培計必串聯、伏特計必並聯！', 615, 336, { size: 12, color: '#fda4af' });
      } else {
        const s = p.iStep;
        // Charged negative rod (present in steps 1..3)
        if (s <= 3) {
          HLP.rrect(c, 85, 185, 175, 52, 12, '#2563eb', '#93c5fd', 2.5);
          HLP.text(c, '－ － － 負電棒', 172, 211, { size: 15, bold: true, align: 'center', color: '#fff' });
        }
        // Metal sphere
        c.fillStyle = 'rgba(148,163,184,0.28)'; c.strokeStyle = '#cbd5e1'; c.lineWidth = 3.5;
        c.beginPath(); c.arc(445, 210, 95, 0, Math.PI * 2); c.fill(); c.stroke();
        // Charges inside sphere
        if (s === 1) {
          HLP.text(c, '+  +  +', 392, 210, { size: 22, bold: true, align: 'center', color: '#fb7185' });
          HLP.text(c, '-  -  -', 498, 210, { size: 24, bold: true, align: 'center', color: '#38bdf8' });
        } else if (s === 2 || s === 3) {
          HLP.text(c, '+  +  +', 392, 210, { size: 22, bold: true, align: 'center', color: '#fb7185' });
        } else {
          HLP.text(c, '+   +   +', 445, 170, { size: 22, bold: true, align: 'center', color: '#fb7185' });
          HLP.text(c, '+       +', 445, 245, { size: 22, bold: true, align: 'center', color: '#fb7185' });
        }
        // Ground finger in step 2
        if (s === 2) {
          HLP.arrow(c, 545, 210, 685, 210, '#38bdf8', 4);
          HLP.badge(c, '👆 手指接地：電子流向大地！', 575, 172, 'rgba(56,189,248,0.25)', '#7dd3fc');
        }
        const desc = ['', '1. 負電棒靠近（不接觸）➔ 電子被推到球右側', '2. 手指觸碰右側接地 ➔ 負電電子流向大地！', '3. 【先移開接地手指！】把缺電子狀態鎖死在球上', '4. 【最後移走負電棒！】正電均勻分布 ➔ 感應帶正電成功！'][s];
        HLP.badge(c, desc, 95, 380, 'rgba(250,204,21,0.22)', '#fde047');
      }
    },
    readouts(st, p) {
      if (p.mode === 'circuit') {
        const isPar = p.conn === 'par', rT = isPar ? (p.r1 * p.r2) / (p.r1 + p.r2) : (p.r1 + p.r2);
        return [
          { label: '總電阻 R總', value: rT.toFixed(2) + ' Ω', color: '#facc15' },
          { label: '電池總電流 I總', value: (p.volt / rT).toFixed(2) + ' A', color: '#4ade80' },
          { label: '總消耗功率 P=IV', value: (p.volt * p.volt / rT).toFixed(1) + ' W', color: '#fb7185' }
        ];
      }
      return [
        { label: '目前步驟', value: `第 ${p.iStep} / 4 步`, color: '#facc15' },
        { label: '移動的微粒', value: '僅負電「電子」移動！', color: '#38bdf8' },
        { label: '最終金屬球電性', value: p.iStep >= 3 ? '帶正電（異性電）' : '仍電中性', color: '#4ade80' }
      ];
    }
  };

  // #49 electric-chem: 鋅銅電池(電子走外線+鹽橋走離子) + 110V 延長線過載跳電斷路器
  E['electric-chem'] = {
    principle: '鋅銅電池：活性 Zn＞Cu ➔ 鋅負極變輕氧化、銅正極析銅變重、外線走電子・鹽橋只走離子！110V 並聯超 15A 跳電！',
    formula: 'Zn → Zn²⁺ + 2e⁻ ｜ Cu²⁺ + 2e⁻ → Cu ｜ P = I × V ｜ 1 度 = 1 kWh = 3.6×10⁶ J',
    missions: [
      '在「🔋 鋅銅電池」取消勾選「🌉 鹽橋連接」，觀察電流表立刻歸零、電子停止流動！',
      '切換到「🔌 延長線過載保護」，同時開啟吹風機(1200W)＋電鍋(800W)，觸發火線無熔絲開關自動跳電！'
    ],
    modes: [
      { id: 'zncu',     label: '🔋 鋅銅電池與鹽橋動畫' },
      { id: 'overload', label: '🔌 110V 延長線過載跳電' }
    ],
    controls: [
      { id: 'bridge', label: '🌉 放入裝滿 KNO₃ 的 U 形鹽橋（維持兩杯電中性）', type: 'toggle', value: true, mode: 'zncu' },
      { id: 'dryer',  label: '💨 開啟吹風機 (1200 W)', type: 'toggle', value: true, mode: 'overload' },
      { id: 'cooker', label: '🍚 開啟電鍋 (800 W)', type: 'toggle', value: false, mode: 'overload' },
      { id: 'kettle', label: '🫖 開啟快煮壺 (1000 W)', type: 'toggle', value: false, mode: 'overload' },
      { id: 'fan',    label: '🌀 開啟電風扇 (110 W)', type: 'toggle', value: true, mode: 'overload' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'zncu') {
        const on = p.bridge;
        HLP.beaker(c, 110, 175, 220, 215, 0.72, 'rgba(226,232,240,0.22)', '硫酸鋅 ZnSO₄（負極鋅杯）');
        HLP.beaker(c, 570, 175, 220, 215, 0.72, 'rgba(56,189,248,0.42)', '硫酸銅 CuSO₄（正極銅杯・藍漸淡）');
        // Zn & Cu electrodes
        HLP.rrect(c, 165, 130, 34, 215, 4, '#94a3b8', '#f8fafc', 2);
        HLP.text(c, 'Zn 負極\n(變輕)', 182, 238, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        HLP.rrect(c, 700, 130, 38, 215, 4, '#ea580c', '#fdba74', 2);
        HLP.text(c, 'Cu 正極\n(變重)', 719, 238, { size: 12, bold: true, align: 'center', color: '#fff' });
        // External wire + LED
        c.strokeStyle = '#facc15'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(182, 130); c.lineTo(182, 65); c.lineTo(719, 65); c.lineTo(719, 130); c.stroke();
        c.fillStyle = on ? '#4ade80' : '#334155'; c.beginPath(); c.arc(450, 65, 22, 0, Math.PI * 2); c.fill();
        HLP.text(c, on ? '1.1V' : '0.0V', 450, 65, { size: 12, bold: true, align: 'center', color: on ? '#052e16' : '#94a3b8' });
        // Salt bridge
        if (on) {
          c.strokeStyle = 'rgba(254,240,138,0.85)'; c.lineWidth = 24; c.lineCap = 'round';
          c.beginPath(); c.moveTo(285, 275); c.lineTo(285, 150); c.lineTo(615, 150); c.lineTo(615, 275); c.stroke();
          HLP.text(c, '🌉 鹽橋：NO₃⁻ ← 左 ｜ 右 → K⁺（只走離子不走電子！）', 450, 150, { size: 12, bold: true, align: 'center', color: '#0f172a' });
          // Flowing electrons Zn -> Cu along top wire
          for (let i = 0; i < 6; i++) {
            const ex = 195 + ((st.t * 110 + i * 85) % 510);
            c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(ex, 65, 6, 0, Math.PI * 2); c.fill();
          }
          HLP.badge(c, '⚡ 電子流：外電路 Zn → Cu ｜ 傳統電流：Cu → Zn', 260, 26, 'rgba(34,197,94,0.22)', '#86efac');
        } else {
          HLP.badge(c, '❌ 未放入鹽橋：兩杯電荷累積無法中和 ➔ 斷路電流歸零！', 210, 145, 'rgba(251,113,133,0.25)', '#fda4af');
        }
      } else {
        const totW = (p.dryer ? 1200 : 0) + (p.cooker ? 800 : 0) + (p.kettle ? 1000 : 0) + (p.fan ? 110 : 0);
        const totI = totW / 110;
        const tripped = totI > 15;
        HLP.rrect(c, 70, 75, 760, 130, 16, tripped ? 'rgba(225,29,72,0.22)' : 'rgba(15,23,42,0.9)', tripped ? '#fb7185' : '#4ade80', 3);
        HLP.text(c, tripped ? '🚨 總電流突破 15 A 上限 ➔ 火線「無熔絲開關」自動跳電保護！' : '✅ 110 V 家用並聯延長線安全供電中（額定上限 15 A / 1650 W）', 450, 118, { size: 17, bold: true, align: 'center', color: tripped ? '#fda4af' : '#86efac' });
        HLP.text(c, `總功率 P = ${totW} W ｜ 總電流 I = ${totW} ÷ 110 = ${totI.toFixed(1)} A ｜ 開 2 小時耗電 ${(totW / 1000 * 2).toFixed(2)} 度`, 450, 164, { size: 15, bold: true, align: 'center', color: '#fde047' });
        // Current Gauge Bar
        HLP.rrect(c, 95, 250, 710, 44, 22, '#0f172a', '#64748b', 2);
        HLP.rrect(c, 95, 250, Math.min(710, Math.max(10, (totI / 25) * 710)), 44, 22, tripped ? '#ef4444' : totI > 11 ? '#facc15' : '#22c55e');
        const limX = 95 + (15 / 25) * 710;
        c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(limX, 238); c.lineTo(limX, 306); c.stroke();
        HLP.text(c, '⚠️ 15 A 跳電紅線', limX, 326, { size: 13, bold: true, align: 'center', color: '#fda4af' });
        HLP.text(c, '💡 安全守則：高功率發熱家電切勿並聯在同一條延長線！保險絲必串聯於火線！', 450, 392, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'zncu') {
        return [
          { label: '外電路電子流向', value: p.bridge ? '鋅負極 → 銅正極' : '斷路（0 A）', color: '#38bdf8' },
          { label: '鹽橋移動粒子', value: '僅陰陽離子（無電子）', color: '#facc15' },
          { label: '電極質量變化', value: '鋅變輕・銅析出變重', color: '#4ade80' }
        ];
      }
      const w = (p.dryer ? 1200 : 0) + (p.cooker ? 800 : 0) + (p.kettle ? 1000 : 0) + (p.fan ? 110 : 0), i = w / 110;
      return [
        { label: '並聯總電流 I=P/V', value: i.toFixed(1) + ' A', color: i > 15 ? '#fb7185' : '#4ade80' },
        { label: '無熔絲開關狀態', value: i > 15 ? '🚨 已跳電斷路！' : '✅ 正常通電', color: i > 15 ? '#ef4444' : '#4ade80' },
        { label: '開啟 2 小時電能', value: (w / 1000 * 2).toFixed(2) + ' 度 (kWh)', color: '#facc15' }
      ];
    }
  };

  // #50 electromagnetism: 法拉第電磁感應(拖曳磁鐵進出線圈看檢流計!) + 安培右手電磁鐵
  E['electromagnetism'] = {
    principle: '安培右手（電生磁）；右手開掌（載流受力→馬達）；法拉第電磁感應（通過線圈【磁場必須變化】才產生感應電流！）',
    formula: '安培右手：大拇指=I/N極 ｜ 右手開掌：拇指I・四指B・掌心F ｜ 磁鐵靜止 ➔ 感應電流 = 0！',
    missions: [
      '在「⚡ 法拉第電磁感應」讓磁鐵保持靜止，觀察檢流計指針死鎖 0 mA；再點「➡️ 快速插入」與「⬅️ 快速拔出」對比指針反偏！',
      '切換到「🧲 安培右手電磁鐵」，反轉電池方向與勾選「插入軟鐵棒」，觀察 N/S 極互換與磁力暴增！'
    ],
    modes: [
      { id: 'faraday', label: '⚡ 法拉第電磁感應（磁生電）' },
      { id: 'emag',    label: '🧲 安培右手螺線管電磁鐵' }
    ],
    controls: [
      { id: 'magX', label: '🧲 手動拖曳強力磁鐵水平位置（快拖動生大電流！）', type: 'range', min: 0, max: 100, step: 1, value: 20, unit: ' %', mode: 'faraday' },
      { id: 'fAct', label: '快速磁鐵實驗', type: 'buttons', mode: 'faraday', items: [
        { id: 'pushIn',  label: '➡️ 快速插入線圈！', cls: 'btn-amber' },
        { id: 'pullOut', label: '⬅️ 快速拔出線圈！', cls: 'btn-cyan' },
        { id: 'stop',    label: '⏸️ 靜止於線圈內', cls: 'btn-outline' }
      ]},
      { id: 'turns', label: '線圈纏繞匝數', type: 'range', min: 20, max: 100, step: 20, value: 60, unit: ' 匝', mode: 'emag' },
      { id: 'revI',  label: '🔄 反轉電池正負極（測試 N/S 極互換！）', type: 'toggle', value: false, mode: 'emag' },
      { id: 'iron',  label: '🔩 插入「軟鐵棒」鐵芯（磁力暴增 10 倍！）', type: 'toggle', value: true, mode: 'emag' }
    ],
    init(st) { st.prevX = 20; st.vel = 0; st.animDir = 0; st.emf = 0; },
    action(id, st, p) {
      if (id === 'pushIn')  { p.magX = 10; st.animDir = 1; }
      if (id === 'pullOut') { p.magX = 95; st.animDir = -1; }
      if (id === 'stop')    { st.animDir = 0; st.vel = 0; }
    },
    update(dt, st, p) {
      if (p.mode === 'faraday') {
        if (st.animDir !== 0) {
          p.magX = Math.max(5, Math.min(95, p.magX + st.animDir * dt * 135));
          if (p.magX <= 6 || p.magX >= 94) st.animDir = 0;
          const el = document.getElementById('cv_magX');
          if (el) el.textContent = Math.round(p.magX) + ' %';
        }
        const v = (p.magX - st.prevX) / Math.max(0.01, dt);
        st.prevX = p.magX;
        const nearCoil = p.magX > 25 && p.magX < 92 ? 1 : 0.25;
        const targetEmf = Math.max(-100, Math.min(100, v * 0.65 * nearCoil));
        st.emf += (targetEmf - st.emf) * Math.min(1, dt * 12);
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'faraday') {
        // Solenoid coil on right
        HLP.rrect(c, 430, 175, 220, 110, 14, 'rgba(30,41,59,0.75)', '#94a3b8', 2);
        c.strokeStyle = '#fb923c'; c.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          c.beginPath(); c.ellipse(455 + i * 24, 230, 11, 56, 0, 0, Math.PI * 2); c.stroke();
        }
        // Moving Bar Magnet (S left, N right)
        const mx = 70 + (p.magX / 100) * 340;
        HLP.rrect(c, mx, 205, 85, 50, 6, '#38bdf8', '#fff', 2);
        HLP.rrect(c, mx + 85, 205, 85, 50, 6, '#ef4444', '#fff', 2);
        HLP.text(c, 'S', mx + 42, 230, { size: 22, bold: true, align: 'center', color: '#0f172a' });
        HLP.text(c, 'N', mx + 128, 230, { size: 22, bold: true, align: 'center', color: '#fff' });

        // Galvanometer dial on right
        const gx = 760, gy = 225;
        c.fillStyle = '#0f172a'; c.strokeStyle = '#facc15'; c.lineWidth = 4;
        c.beginPath(); c.arc(gx, gy, 84, 0, Math.PI * 2); c.fill(); c.stroke();
        HLP.text(c, '檢流計 G', gx, gy + 45, { size: 14, bold: true, align: 'center', color: '#fde047' });
        const ang = -Math.PI / 2 + (st.emf / 100) * 1.15;
        HLP.arrow(c, gx, gy + 12, gx + Math.cos(ang) * 62, gy + 12 + Math.sin(ang) * 62, Math.abs(st.emf) > 5 ? '#4ade80' : '#94a3b8', 4);
        HLP.badge(c, Math.abs(st.emf) < 3
          ? '⏸️ 磁鐵靜止：磁場無變化 ➔ 感應電流 ＝ 0 mA！'
          : (st.emf > 0 ? '⚡ N 極插入：磁場增強 ➔ 正向感應電流（線圈左端生 N 極排斥！）' : '⚡ N 極拔出：磁場減弱 ➔ 反向感應電流（線圈左端生 S 極吸引！）'),
          95, 55, Math.abs(st.emf) < 3 ? 'rgba(148,163,184,0.2)' : 'rgba(74,222,128,0.22)', Math.abs(st.emf) < 3 ? '#cbd5e1' : '#86efac');
      } else {
        const str = Math.round((p.turns / 20) * (p.iron ? 4 : 1));
        const nRight = !p.revI;
        // Core
        if (p.iron) {
          HLP.rrect(c, 220, 195, 360, 70, 10, '#64748b', '#e2e8f0', 2.5);
          HLP.text(c, '軟鐵棒鐵芯（斷電即消磁）', 400, 230, { size: 13, bold: true, align: 'center', color: '#fff' });
        }
        // Coils
        const coils = Math.round(p.turns / 10);
        c.strokeStyle = '#fb923c'; c.lineWidth = 4.5;
        for (let i = 0; i < coils; i++) {
          const cx = 250 + (i / (coils - 1)) * 300;
          c.beginPath(); c.ellipse(cx, 230, 10, 56, 0, 0, Math.PI * 2); c.stroke();
        }
        // N and S pole badges
        HLP.badge(c, nRight ? 'S 極' : 'N 極', 140, 230, nRight ? 'rgba(56,189,248,0.3)' : 'rgba(239,68,68,0.35)', nRight ? '#7dd3fc' : '#fca5a5');
        HLP.badge(c, nRight ? 'N 極' : 'S 極', 605, 230, nRight ? 'rgba(239,68,68,0.35)' : 'rgba(56,189,248,0.3)', nRight ? '#fca5a5' : '#7dd3fc');
        HLP.badge(c, `🧲 安培右手定則：四指順電流繞向 ➔ 大拇指指向【${nRight ? '右側' : '左側'} N 極】！可吸起約 ${str} 根迴紋針！`, 95, 62, 'rgba(129,140,248,0.25)', '#c7d2fe');
      }
    },
    readouts(st, p) {
      if (p.mode === 'faraday') {
        return [
          { label: '即時感應電流', value: (Math.abs(st.emf) < 2 ? '0.0' : st.emf.toFixed(1)) + ' mA', color: Math.abs(st.emf) > 5 ? '#4ade80' : '#94a3b8' },
          { label: '發電唯一條件', value: '磁場必須「有變化」', color: '#facc15' },
          { label: '發電機能量轉換', value: '動能 → 電能', color: '#38bdf8' }
        ];
      }
      const str = Math.round((p.turns / 20) * (p.iron ? 4 : 1));
      return [
        { label: '電磁鐵 N 極位置', value: p.revI ? '左側（反向）' : '右側（正向）', color: '#fb7185' },
        { label: '可吸起迴紋針數', value: str + ' 根', color: '#4ade80' },
        { label: '增強磁力三招', value: '加電流・加匝數・插軟鐵', color: '#facc15' }
      ];
    }
  };

})(window.SIM_ENGINES);
