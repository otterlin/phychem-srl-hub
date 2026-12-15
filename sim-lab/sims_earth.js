// =========================================================================
// 地球科學 5 單元專屬互動科學原理模擬引擎（翰林九上 Ch5~Ch7 + 九下 Ch3~Ch4）
// =========================================================================
(function(E) {

  // #51 earth-surface: 河流曲流侵蝕沉積・正逆斷層受力・水庫攔沙海岸平衡
  E['earth-surface'] = {
    principle: '曲流外側「凹岸」水深流急侵蝕、內側「凸岸」流緩沉積；正斷層受張力（上盤下）、逆斷層受壓力（上盤上）；海岸平衡靠河沙補給',
    formula: '流速越快 ➔ 搬運與下切力越強 ｜ 疊置定律（下老上新）＋ 截切定律（切斷者較年輕）',
    missions: [
      '在「🌊 河流曲流」把坡度由 2° 調高至 10°：觀察水流主線偏向外側凹岸、搬運粒徑由 1.2 mm 暴增至 19.5 mm，比較凹岸侵蝕與凸岸沙洲！',
      '切換「🪨 正逆斷層受力」：調整水平受力為負值（張力拉裂）與正值（壓力擠壓），觀察「上盤」如何相對下滑（正斷層）或上推（逆斷層）！',
      '切換「🏖️ 水庫攔沙與海岸」並調高攔沙率至 100%：觀察下游海邊沙灘線如何因泥沙入海補給減少而向內陸後退！'
    ],
    modes: [
      { id: 'meander', label: '🌊 河流曲流（凹蝕凸積）' },
      { id: 'fault',   label: '🪨 正斷層 vs 逆斷層' },
      { id: 'coast',   label: '🏖️ 水庫攔沙與海岸平衡' }
    ],
    controls: [
      { id: 'slope',  label: '河床坡度', type: 'range', min: 2, max: 10, step: 1, value: 6, unit: '°', mode: 'meander' },
      { id: 'stress', label: '水平受力（負＝張力｜正＝壓力）', type: 'range', min: -100, max: 100, step: 10, value: 70, unit: '%', mode: 'fault' },
      { id: 'trap',   label: '上游水庫攔沙率', type: 'range', min: 0, max: 100, step: 10, value: 70, unit: '%', mode: 'coast' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const t = st.t;
      if (p.mode === 'meander') {
        const slope = p.slope;
        const erode = (slope - 2) * 3.5;
        c.fillStyle = '#14532d'; c.fillRect(0, 0, W, H);
        c.save();
        c.beginPath();
        c.moveTo(0, H * 0.46);
        c.bezierCurveTo(W * 0.25, H * 0.14 - erode, W * 0.45, H * 0.14 - erode, W * 0.56, H * 0.52);
        c.bezierCurveTo(W * 0.67, H * 0.86 + erode, W * 0.85, H * 0.86 + erode, W, H * 0.48);
        c.lineWidth = 128 + erode * 1.3;
        c.strokeStyle = '#0284c7'; c.lineCap = 'round'; c.stroke();
        c.fillStyle = '#eab308';
        c.beginPath(); c.ellipse(W * 0.35, H * 0.45, 58 + slope * 2.2, 34 + slope * 1.1, 0.15, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(W * 0.74, H * 0.57, 54 + slope * 2.0, 32 + slope * 1.0, -0.15, 0, Math.PI * 2); c.fill();
        c.restore();
        for (let i = 0; i < 18; i++) {
          const lane = i % 3;
          const speed = (lane === 0 ? 1.55 : lane === 1 ? 1.0 : 0.48) * (0.4 + slope * 0.14);
          const u = ((t * 0.22 * speed) + i * 0.09) % 1;
          const x = u * W;
          const cy = H * 0.5 - Math.sin(u * Math.PI * 2) * (H * 0.24 + (lane === 0 ? erode * 0.9 : lane === 2 ? -24 : 0));
          c.fillStyle = lane === 0 ? '#7dd3fc' : lane === 1 ? '#bae6fd' : '#fde047';
          c.beginPath(); c.arc(x, cy, lane === 0 ? 5.5 : 4, 0, Math.PI * 2); c.fill();
        }
        HLP.badge(c, '⚠️ 凹岸（外側）：離心水深流速快 ➔ 【強烈侵蝕掏空】', 24, 24, 'rgba(225,29,72,0.28)', '#fda4af');
        HLP.badge(c, '🏖️ 凸岸（內側）：水淺流速慢 ➔ 【泥沙沉積出沙洲】', 24, H - 48, 'rgba(234,179,8,0.25)', '#fef08a');
      } else if (p.mode === 'fault') {
        const stress = p.stress, isRev = stress >= 0;
        const shift = (stress / 100) * 62;
        const fxTop = W * 0.56, fxBot = W * 0.42;
        const cols = ['#78350f', '#b45309', '#475569', '#0f766e'];
        const lys = [155, 200, 245, 290];
        // Left: Hanging Wall (上盤)
        c.save();
        c.beginPath(); c.moveTo(0, 0); c.lineTo(fxTop, 70); c.lineTo(fxBot, H); c.lineTo(0, H); c.closePath(); c.clip();
        const dy = -shift;
        lys.forEach((ly, i) => { c.fillStyle = cols[i]; c.fillRect(60, ly + dy, W * 0.6, 44); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.strokeRect(60, ly + dy, W * 0.6, 44); });
        c.fillStyle = '#16a34a'; c.fillRect(60, 141 + dy, W * 0.6, 14);
        c.restore();
        // Right: Footwall (下盤)
        c.save();
        c.beginPath(); c.moveTo(fxTop, 70); c.lineTo(W, 70); c.lineTo(W, H); c.lineTo(fxBot, H); c.closePath(); c.clip();
        lys.forEach((ly, i) => { c.fillStyle = cols[i]; c.fillRect(W * 0.35, ly, W * 0.6, 44); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.strokeRect(W * 0.35, ly, W * 0.6, 44); });
        c.fillStyle = '#16a34a'; c.fillRect(W * 0.35, 141, W * 0.6, 14);
        c.restore();
        c.strokeStyle = '#f43f5e'; c.lineWidth = 4; c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(fxTop, 70); c.lineTo(fxBot, H - 10); c.stroke(); c.setLineDash([]);
        HLP.badge(c, isRev ? '➡️ 水平壓力擠壓 ➔ 上盤相對【上推】＝ 逆斷層（臺灣常見！）' : '⬅️ 水平張力拉裂 ➔ 上盤相對【下滑】＝ 正斷層（裂谷帶）', 28, 22, isRev ? 'rgba(225,29,72,0.28)' : 'rgba(2,132,199,0.28)', isRev ? '#fda4af' : '#7dd3fc');
        HLP.text(c, '上盤（位於斷層面之上）', 110, 96, { size: 14, bold: true, color: '#fef08a' });
        HLP.text(c, '下盤（位於斷層面之下）', W * 0.62, 96, { size: 14, bold: true, color: '#cbd5e1' });
      } else {
        const trap = p.trap, retreat = (trap / 100) * 140;
        c.fillStyle = '#065f46'; c.fillRect(0, 0, W * 0.32, H);
        c.fillStyle = '#0284c7'; c.fillRect(0, H * 0.42, W * 0.42, 54);
        c.fillStyle = '#94a3b8'; c.fillRect(W * 0.24, H * 0.36, 18, 86);
        const beachRight = W * 0.60 - retreat;
        c.fillStyle = '#eab308'; c.fillRect(W * 0.32, 0, Math.max(14, beachRight - W * 0.32), H);
        c.fillStyle = '#0369a1'; c.fillRect(Math.max(W * 0.34, beachRight), 0, W, H);
        c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(W * 0.60, 20); c.lineTo(W * 0.60, H - 20); c.stroke(); c.setLineDash([]);
        HLP.text(c, '原海岸線', W * 0.60 + 8, 36, { size: 13, bold: true, color: '#fef08a' });
        for (let i = 0; i < 6; i++) {
          const wx = Math.max(W * 0.35, beachRight) + 25 + ((i * 55 - t * 38) % 240 + 240) % 240;
          c.strokeStyle = 'rgba(224,242,254,0.65)'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(wx, 30); c.quadraticCurveTo(wx - 10, H * 0.5, wx, H - 30); c.stroke();
        }
        const sandCnt = Math.round(16 * (1 - trap / 100));
        for (let i = 0; i < sandCnt; i++) {
          const sx = W * 0.26 + ((t * 60 + i * 30) % (W * 0.34));
          c.fillStyle = '#fde047'; c.beginPath(); c.arc(sx, H * 0.45 + (i % 3) * 14, 4, 0, Math.PI * 2); c.fill();
        }
        HLP.badge(c, `水庫攔沙率 ${trap}% ➔ 入海泥沙剩 ${100 - trap}%（海岸後退 ${(retreat * 0.8).toFixed(0)} m）`, 24, 24, 'rgba(15,23,42,0.85)', '#fde047');
      }
    },
    readouts(st, p) {
      if (p.mode === 'meander') {
        const g = (0.3 * p.slope * p.slope * 0.65 + 0.5).toFixed(1);
        return [
          { label: '河床坡度', value: `${p.slope}°`, color: '#38bdf8' },
          { label: '凹岸最大流速', value: `${(0.5 + p.slope * 0.35).toFixed(1)} m/s`, color: '#fb7185' },
          { label: '可搬運最大粒徑', value: `${g} mm`, color: '#facc15' },
          { label: '主導作用', value: '凹岸侵蝕・凸岸沉積', color: '#4ade80' }
        ];
      }
      if (p.mode === 'fault') {
        const isRev = p.stress >= 0;
        return [
          { label: '斷層類型', value: isRev ? '逆斷層（臺灣常見）' : '正斷層（裂谷帶）', color: isRev ? '#fb7185' : '#38bdf8' },
          { label: '板塊受力', value: isRev ? '水平壓力擠壓' : '水平張力拉裂', color: '#facc15' },
          { label: '上盤移動方向', value: isRev ? '相對上推 ↑' : '相對下滑 ↓', color: '#4ade80' }
        ];
      }
      return [
        { label: '水庫攔沙率', value: `${p.trap}%`, color: '#fb7185' },
        { label: '入海泥沙補給', value: `${100 - p.trap}%`, color: '#facc15' },
        { label: '海岸狀態', value: p.trap > 50 ? '沙灘侵蝕後退 ⚠️' : '動態平衡 ✅', color: p.trap > 50 ? '#fb7185' : '#4ade80' }
      ];
    }
  };

  // #52 plate-quake: 地震 P/S 波預警・張裂中洋脊・聚合海溝隱沒與臺灣構造
  E['plate-quake'] = {
    principle: '板塊＝岩石圈浮於塑性軟流圈受熱對流驅動；同次地震規模全臺唯一（每差 1 級能量約 32 倍）、震度各地不同；光速電波 ≫ P波 ＞ S波',
    formula: 'S-P 時間差 ∝ 震央距（至少 3 測站定震央）｜ 臺灣＝歐亞板塊 × 菲律賓海板塊（花東縱谷）',
    missions: [
      '在「📡 P/S 波與預警」將測站距離調到 200 km：觀察快 P 波（青圈）與慢 S 波（紅圈）時間差拉長，爭取更長國家級警報避震秒數！',
      '將芮氏規模從 5.0 調高到 7.0：觀察能量釋放倍數暴增至 1,000 倍（每差 1 級約 32 倍），並區分「規模」與「震度」！',
      '切換「🌊 中洋脊張裂」與「⛰️ 海溝聚合隱沒」：比較岩石年齡對稱分布與淺、中、深源地震帶位置！'
    ],
    modes: [
      { id: 'quake',      label: '📡 地震 P/S 波與國家警報' },
      { id: 'divergent',  label: '🌊 張裂型（中洋脊擴張）' },
      { id: 'convergent', label: '⛰️ 聚合型（海溝與臺灣造山）' }
    ],
    controls: [
      { id: 'dist', label: '測站距震央距離', type: 'range', min: 40, max: 200, step: 20, value: 120, unit: ' km', mode: 'quake' },
      { id: 'mag',  label: '芮氏規模 M', type: 'range', min: 5.0, max: 7.5, step: 0.5, value: 6.5, unit: '', mode: 'quake' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 45);
      const t = st.t;
      if (p.mode === 'quake') {
        const dist = p.dist, mag = p.mag;
        const cx = W * 0.22, cy = H * 0.56;
        const scalePx = (W * 0.66) / 200;
        const stX = cx + dist * scalePx;
        const cycle = (t * 6.5) % 42;
        const vp = 6.0, vs = 3.5;
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
        c.beginPath(); c.arc(cx, cy, cycle * vp * scalePx, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#fb7185'; c.lineWidth = 5;
        c.beginPath(); c.arc(cx, cy, cycle * vs * scalePx, 0, Math.PI * 2); c.stroke();

        c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fill();
        HLP.text(c, `💥 震央 (規模 ${mag.toFixed(1)})`, cx - 44, cy - 18, { size: 13, bold: true, color: '#fef08a' });

        const pHit = cycle >= dist / vp, sHit = cycle >= dist / vs;
        const shake = sHit && cycle < dist / vs + 5 ? Math.sin(t * 55) * 6 : (pHit && !sHit ? Math.sin(t * 35) * 2 : 0);
        c.fillStyle = sHit ? '#ef4444' : pHit ? '#38bdf8' : '#22c55e';
        c.fillRect(stX - 13 + shake, cy - 22, 26, 26);
        HLP.text(c, `🏫 學校測站 (${dist} km)`, stX - 54, cy + 28, { size: 13, bold: true, color: '#fff' });

        c.strokeStyle = 'rgba(250,204,21,0.5)'; c.setLineDash([4, 4]); c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(stX, cy); c.stroke(); c.setLineDash([]);
        const msg = sHit ? '🌊 破壞性 S 波抵達劇烈搖晃！請保持「趴下・掩護・穩住」'
          : pHit ? '📱 P 波先抵達！光速國家級警報搶先響起 — 黃金避震倒數中！'
          : '📡 震波向外傳播：青圈＝快 P 波(6 km/s)｜紅圈＝慢 S 波(3.5 km/s)';
        HLP.badge(c, msg, 24, 22, sHit ? 'rgba(225,29,72,0.35)' : 'rgba(2,132,199,0.28)', '#fff');
      } else if (p.mode === 'divergent') {
        c.fillStyle = '#0369a1'; c.fillRect(0, 0, W, 125);
        c.fillStyle = '#7c2d12'; c.fillRect(0, 195, W, H - 195);
        const spd = (t * 26) % 40;
        for (let k = 0; k <= 10; k++) {
          c.fillStyle = k % 2 === 0 ? '#334155' : '#64748b';
          c.fillRect(W / 2 - (k + 1) * 40 - spd, 125, 40, 70);
          c.fillRect(W / 2 + k * 40 + spd, 125, 40, 70);
        }
        c.fillStyle = '#f97316';
        c.beginPath(); c.moveTo(W / 2 - 24, H); c.lineTo(W / 2 - 12, 110); c.lineTo(W / 2 + 12, 110); c.lineTo(W / 2 + 24, H); c.fill();
        HLP.badge(c, '🌋 中洋脊（張裂型邊界・中央 0 萬年最年輕・淺源地震）', 210, 26, 'rgba(234,88,12,0.3)', '#fef08a');
        HLP.text(c, '⬅️ 越遠離中洋脊岩石越老（對稱磁條）', 24, 165, { size: 13, bold: true, color: '#bae6fd' });
        HLP.text(c, '越遠離中洋脊岩石越老 ➡️', W - 215, 165, { size: 13, bold: true, color: '#bae6fd' });
        HLP.text(c, '🔥 軟流圈熱對流上升向兩側拉張，不斷生成新玄武岩質海洋地殼！', 210, H - 36, { size: 14, bold: true, color: '#fed7aa' });
      } else {
        c.fillStyle = '#0369a1'; c.fillRect(0, 0, W * 0.48, 135);
        c.fillStyle = '#7c2d12'; c.fillRect(0, 215, W, H - 215);
        c.strokeStyle = '#334155'; c.lineWidth = 48;
        c.beginPath(); c.moveTo(0, 158); c.lineTo(W * 0.36, 158); c.quadraticCurveTo(W * 0.54, 170, W * 0.75, H - 15); c.stroke();
        c.fillStyle = '#92400e';
        c.beginPath(); c.moveTo(W * 0.44, 140); c.lineTo(W * 0.56, 68); c.lineTo(W * 0.68, 102); c.lineTo(W * 0.80, 62); c.lineTo(W, 118); c.lineTo(W, 218); c.lineTo(W * 0.46, 218); c.closePath(); c.fill();
        [[0.44, 162, '#4ade80', '淺源'], [0.56, 222, '#facc15', '中源'], [0.68, 298, '#fb7185', '深源']].forEach(([rx, ry, col, lbl], idx) => {
          c.fillStyle = col; c.beginPath(); c.arc(W * rx, ry, 7 + Math.sin(t * 4 + idx) * 2.5, 0, Math.PI * 2); c.fill();
          HLP.text(c, lbl + '地震', W * rx + 14, ry + 5, { size: 13, bold: true, color: '#fff' });
        });
        HLP.badge(c, '🌊 海洋地殼（密度大）向下隱沒成海溝', 20, 24, 'rgba(2,132,199,0.32)', '#e0f2fe');
        HLP.badge(c, '⛰️ 聚合造山與火山島弧（歐亞 × 菲律賓海＝臺灣花東縱谷！）', 385, 24, 'rgba(225,29,72,0.3)', '#fef08a');
      }
    },
    readouts(st, p) {
      if (p.mode === 'quake') {
        const dtSP = (p.dist / 3.5 - p.dist / 6.0).toFixed(1);
        const eRatio = Math.round(Math.pow(31.62, p.mag - 5.0)).toLocaleString();
        return [
          { label: 'P-S 到達時間差', value: `${dtSP} 秒`, color: '#38bdf8' },
          { label: '芮氏規模（全臺唯一）', value: `M ${p.mag.toFixed(1)}`, color: '#facc15' },
          { label: '相對 M5.0 釋放能量', value: `${eRatio} 倍`, color: '#fb7185' },
          { label: '預估本地震度', value: p.dist < 80 ? '5強～6弱' : p.dist < 140 ? '4 級' : '2～3 級', color: '#4ade80' }
        ];
      }
      return p.mode === 'divergent'
        ? [{ label: '邊界類型', value: '張裂型（中洋脊）', color: '#fb923c' }, { label: '岩石年齡', value: '中央最年輕・對稱擴張', color: '#facc15' }, { label: '地震深度', value: '淺源地震', color: '#4ade80' }]
        : [{ label: '邊界類型', value: '聚合型（海溝・造山）', color: '#fb7185' }, { label: '地震深度', value: '淺・中・深源皆有', color: '#38bdf8' }, { label: '臺灣陸上交界', value: '花東縱谷（歐亞×菲律賓海）', color: '#4ade80' }];
    }
  };

  // #53 astronomy: 23.5° 四季日照仰角 × 月相盈虧・日月食與潮汐
  E['astronomy'] = {
    principle: '光年是距離單位；四季主因＝地軸傾斜 23.5° 繞日公轉；初一朔（日-月-地）生【日食】＆大潮、十五望（日-地-月）生【月食】＆大潮',
    formula: '嘉義 23.5°N 夏至仰角 90°（立竿無影）｜ 潮汐一日兩滿潮（間隔 12 時 25 分・每日延遲 50 分）',
    missions: [
      '在「☀️ 四季日照」將節氣滑桿拉至 8（夏至）與 23（冬至）：觀察北極傾／背向太陽與北回歸線正午太陽仰角如何由 90° 降至 43°！',
      '切換「🌙 月相與潮汐」依序拉到農曆初一（1）、初八（8）、十五（15）、廿三（23）：對應朔／上弦／望／下弦、日食／月食與大／小潮！',
      '驗證「每日滿潮延遲 50 分鐘」：將農曆由 15 調到 16，觀察滿潮推算時刻如何順延 50 分鐘！'
    ],
    modes: [
      { id: 'seasons', label: '☀️ 地軸 23.5° 四季與太陽仰角' },
      { id: 'lunar',   label: '🌙 月相盈虧、日月食與潮汐' }
    ],
    controls: [
      { id: 'day', label: '節氣 / 農曆日（1=春分/朔｜8=夏至/上弦｜15=秋分/望｜23=冬至/下弦）', type: 'range', min: 1, max: 30, step: 1, value: 8, unit: ' 日' },
      { id: 'lat', label: '觀測緯度（臺灣北回歸線 23.5°N）', type: 'range', min: 0, max: 66, step: 1, value: 24, unit: '°N', mode: 'seasons' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      for (let i = 0; i < 48; i++) { c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect((i * 173) % W, (i * 97) % H, 2, 2); }
      const d = p.day;
      if (p.mode === 'seasons') {
        const lat = p.lat;
        const ang = ((d - 1) / 30) * Math.PI * 2;
        const decl = 23.5 * Math.sin(ang);
        const noonAlt = 90 - Math.abs(lat - decl);
        const ex = W * 0.34, ey = H * 0.56, er = 84;
        c.strokeStyle = 'rgba(250,204,21,0.58)'; c.lineWidth = 2.2;
        for (let y = ey - 75; y <= ey + 75; y += 25) { c.beginPath(); c.moveTo(W * 0.68, y); c.lineTo(ex + er + 8, y); c.stroke(); }
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(W * 0.77, ey, 42, 0, Math.PI * 2); c.fill();
        HLP.text(c, '太陽', W * 0.77, ey + 5, { size: 15, bold: true, align: 'center', color: '#0f172a' });

        c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(ex, ey, er, -Math.PI / 2, Math.PI / 2); c.fill();
        const tiltRad = (decl * Math.PI) / 180;
        const axX = Math.sin(tiltRad) * (er + 28), axY = -Math.cos(tiltRad) * (er + 28);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(ex - axX, ey - axY); c.lineTo(ex + axX, ey + axY); c.stroke();
        HLP.text(c, '北極 N', ex + axX - 20, ey + axY - 8, { size: 13, bold: true, color: '#fda4af' });
        c.strokeStyle = '#fde047'; c.lineWidth = 1.8; c.setLineDash([5, 4]);
        c.beginPath(); c.moveTo(ex - Math.cos(tiltRad) * er, ey - Math.sin(tiltRad) * er);
        c.lineTo(ex + Math.cos(tiltRad) * er, ey + Math.sin(tiltRad) * er); c.stroke(); c.setLineDash([]);

        const sName = decl > 15 ? '☀️ 北半球夏至（北極傾向太陽・直射 23.5°N）' : decl < -15 ? '❄️ 北半球冬至（北極背離太陽・直射 23.5°S）' : Math.cos(ang) >= 0 ? '🌸 春分（直射赤道・全球晝夜等長）' : '🍁 秋分（直射赤道・全球晝夜等長）';
        HLP.badge(c, sName, 24, 24, 'rgba(250,204,21,0.2)', '#fef08a');
        HLP.text(c, `觀測點 ${lat}°N 正午太陽仰角 ＝ ${noonAlt.toFixed(1)}°`, 28, 72, { size: 14, bold: true, color: '#7dd3fc' });
      } else {
        const moonAng = ((d - 1) / 29.5) * Math.PI * 2;
        const cx = W * 0.44, cy = H * 0.54, orbitR = 128;
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(W * 0.88, cy, 38, 0, Math.PI * 2); c.fill();
        HLP.text(c, '太陽', W * 0.88, cy + 5, { size: 14, bold: true, align: 'center', color: '#0f172a' });

        const isSpring = (d <= 2 || d >= 29 || (d >= 14 && d <= 16));
        c.save(); c.translate(cx, cy); c.rotate(-moonAng);
        c.fillStyle = 'rgba(56,189,248,0.34)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 0, isSpring ? 68 : 48, isSpring ? 34 : 38, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();

        c.fillStyle = '#2563eb'; c.beginPath(); c.arc(cx, cy, 28, 0, Math.PI * 2); c.fill();
        HLP.text(c, '地球', cx, cy + 5, { size: 13, bold: true, align: 'center', color: '#fff' });

        c.strokeStyle = 'rgba(148,163,184,0.35)'; c.setLineDash([4, 4]);
        c.beginPath(); c.arc(cx, cy, orbitR, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        const mx = cx + Math.cos(-moonAng) * orbitR, my = cy + Math.sin(-moonAng) * orbitR;
        c.fillStyle = '#475569'; c.beginPath(); c.arc(mx, my, 17, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(mx, my, 17, -Math.PI / 2, Math.PI / 2); c.fill();
        HLP.text(c, `月 (農曆${d})`, mx - 28, my - 24, { size: 13, bold: true, color: '#fde047' });

        // Earth view phase circle
        const px = 96, py = 128, pr = 40;
        c.fillStyle = '#1e293b'; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
        const illum = (1 - Math.cos(moonAng)) / 2;
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(px, py, pr * Math.max(0.05, illum), 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#94a3b8'; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.stroke();
        HLP.text(c, '地球所見月相', px, py + 60, { size: 13, bold: true, align: 'center', color: '#e2e8f0' });
        HLP.badge(c, isSpring ? '🌊 農曆初一／十五：日月同直線 ➔ 【大潮】！（初一日食・十五月食）' : '🌊 上弦／下弦：日月引力垂直 ➔ 【小潮】', 24, 24, 'rgba(56,189,248,0.22)', '#7dd3fc');
      }
    },
    readouts(st, p) {
      const d = p.day;
      if (p.mode === 'seasons') {
        const ang = ((d - 1) / 30) * Math.PI * 2;
        const decl = 23.5 * Math.sin(ang);
        const alt = 90 - Math.abs(p.lat - decl);
        const hrs = 12 + (decl / 23.5) * (p.lat / 45) * 3.2;
        return [
          { label: '太陽直射緯度', value: `${Math.abs(decl).toFixed(1)}°${decl >= 0 ? 'N' : 'S'}`, color: '#facc15' },
          { label: `${p.lat}°N 正午仰角`, value: `${alt.toFixed(1)}°`, color: '#38bdf8' },
          { label: '北半球日照時數', value: `${hrs.toFixed(1)} 小時`, color: '#4ade80' },
          { label: '正午竿影', value: alt > 88 ? '立竿無影!' : (p.lat > decl ? '朝北' : '朝南'), color: '#c084fc' }
        ];
      }
      const isSpring = (d <= 2 || d >= 29 || (d >= 14 && d <= 16));
      const pName = d <= 2 || d >= 29 ? '🌑 朔（新月）' : d <= 10 ? '🌓 上弦月' : d <= 17 ? '🌕 望（滿月）' : '🌗 下弦月';
      const eTxt = (d === 1 || d === 30) ? '可發生【日食】' : (d === 15 || d === 16) ? '可發生【月食】' : '無食相';
      const mTot = ((d - 1) * 50) % 720;
      return [
        { label: `農曆 ${d} 日月相`, value: pName, color: '#facc15' },
        { label: '日月食條件', value: eTxt, color: '#fb7185' },
        { label: '潮汐類型', value: isSpring ? '大潮（潮差最大）' : '小潮（潮差最小）', color: '#38bdf8' },
        { label: '滿潮推算(日+50分)', value: `${String(Math.floor(mTot / 60)).padStart(2, '0')}:${String(mTot % 60).padStart(2, '0')}`, color: '#4ade80' }
      ];
    }
  };

  // #54 weather-atmo: 北半球高壓 H / 低壓 L・大氣四層探空・冷鋒成雲致雨
  E['weather-atmo'] = {
    principle: '對流層越上越冷（天氣層）、平流層臭氧吸 UV 越上越熱；北半球高壓 H 順外下沉晴、低壓 L 逆內上升雨；上升膨脹降溫達露點凝結成雲',
    formula: '等壓線越密 ➔ 氣壓梯度越大、風速越強 ｜ 相對濕度 ＝ (實際水氣 ÷ 飽和水氣) × 100%',
    missions: [
      '在「🌀 高壓 H vs 低壓 L」把氣壓梯度調高到 10：觀察等壓線變密、風速飆升至 30 m/s，並對照 H（順外晴）與 L（逆內雨）！',
      '切換「🚀 大氣四層探空」移動探空氣球高度：辨認「降溫 → 臭氧升溫 → 降溫 → 升溫」四層溫度折線！',
      '切換「⛈️ 冷鋒過境」把相對濕度拉到 100%：觀察冷空氣楔入底部急抬暖空氣、膨脹冷卻凝結成積雨雲降雨！'
    ],
    modes: [
      { id: 'pressure', label: '🌀 北半球高壓 H vs 低壓 L' },
      { id: 'layers',   label: '🚀 大氣四層溫度探空' },
      { id: 'front',    label: '⛈️ 冷鋒楔入與成雲致雨' }
    ],
    controls: [
      { id: 'grad', label: '氣壓梯度（hPa/100km）', type: 'range', min: 2, max: 10, step: 1, value: 6, unit: ' hPa', mode: 'pressure' },
      { id: 'alt',  label: '探空氣球高度', type: 'range', min: 4, max: 96, step: 4, value: 24, unit: ' km', mode: 'layers' },
      { id: 'hum',  label: '暖空氣相對濕度', type: 'range', min: 30, max: 100, step: 5, value: 85, unit: ' %', mode: 'front' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const t = st.t;
      if (p.mode === 'pressure') {
        const grad = p.grad, hx = W * 0.27, lx = W * 0.73, cy = H * 0.56;
        const rings = Math.max(3, Math.round(grad * 0.75));
        for (let i = 1; i <= rings; i++) {
          const r = i * (124 / rings);
          c.strokeStyle = 'rgba(250,204,21,0.45)'; c.lineWidth = 1.8;
          c.beginPath(); c.arc(hx, cy, r, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = 'rgba(56,189,248,0.45)';
          c.beginPath(); c.arc(lx, cy, r, 0, Math.PI * 2); c.stroke();
        }
        for (let i = 0; i < 16; i++) {
          const prog = ((t * (0.18 + grad * 0.04)) + i * 0.17) % 1;
          const rH = 20 + prog * 112, aH = prog * 2.8 + i * 0.8;
          c.fillStyle = '#fde047'; c.beginPath(); c.arc(hx + Math.cos(aH) * rH, cy + Math.sin(aH) * rH, 4.5, 0, Math.PI * 2); c.fill();
          const rL = 130 - prog * 110, aL = -prog * 3.1 + i * 0.8;
          c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(lx + Math.cos(aL) * rL, cy + Math.sin(aL) * rL, 4.5, 0, Math.PI * 2); c.fill();
        }
        HLP.text(c, 'H', hx, cy + 12, { size: 36, bold: true, align: 'center', color: '#facc15' });
        HLP.text(c, 'L', lx, cy + 12, { size: 36, bold: true, align: 'center', color: '#38bdf8' });
        HLP.badge(c, '☀️ 北半球高壓 H：順時針向外＋下沉晴朗', 40, 22, 'rgba(234,179,8,0.22)', '#fef08a');
        HLP.badge(c, '🌧️ 北半球低壓 L：逆時針向內＋上升陰雨', W * 0.52, 22, 'rgba(2,132,199,0.28)', '#7dd3fc');
        HLP.arrow(c, hx + 132, cy, lx - 132, cy, '#4ade80', 3);
        HLP.text(c, `風速 ${grad * 3} m/s`, W / 2, cy - 14, { size: 13, bold: true, align: 'center', color: '#86efac' });
      } else if (p.mode === 'layers') {
        const km = p.alt;
        const bands = [
          { y0: H * 0.72, y1: H - 20, col: 'rgba(56,189,248,0.22)', name: '對流層 (0-12km) 越上越冷・集中天氣現象' },
          { y0: H * 0.48, y1: H * 0.72, col: 'rgba(167,139,250,0.22)', name: '平流層 (12-50km) 含臭氧層 O₃ 吸UV升溫' },
          { y0: H * 0.25, y1: H * 0.48, col: 'rgba(30,64,175,0.22)', name: '中氣層 (50-85km) 再度降溫・流星燃燒' },
          { y0: 20, y1: H * 0.25, col: 'rgba(244,63,94,0.18)', name: '增溫層 (>85km) 吸太陽高能輻射・極光' }
        ];
        bands.forEach(b => {
          c.fillStyle = b.col; c.fillRect(28, b.y0, W - 56, b.y1 - b.y0);
          HLP.text(c, b.name, 44, (b.y0 + b.y1) / 2 + 5, { size: 13, bold: true, color: '#e2e8f0' });
        });
        c.strokeStyle = '#facc15'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(W * 0.74, H - 22); c.lineTo(W * 0.48, H * 0.72); c.lineTo(W * 0.68, H * 0.48); c.lineTo(W * 0.38, H * 0.25); c.lineTo(W * 0.84, 26); c.stroke();
        const py = H - 24 - (km / 100) * (H - 52);
        c.fillStyle = '#fb7185'; c.beginPath(); c.arc(W * 0.58, py, 9, 0, Math.PI * 2); c.fill();
        HLP.text(c, `🎈 探空儀 ${km} km`, W * 0.58 + 14, py + 5, { size: 13, bold: true, color: '#fff' });
      } else {
        const hum = p.hum, fx = W * 0.26 + ((t * 28) % (W * 0.44));
        c.fillStyle = '#1e3a8a';
        c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.44); c.quadraticCurveTo(fx * 0.85, H * 0.52, fx, H); c.closePath(); c.fill();
        HLP.text(c, '❄️ 冷空氣（密度大・楔入底部）', 24, H - 30, { size: 14, bold: true, color: '#93c5fd' });
        HLP.text(c, '☀️ 暖濕空氣被迫急抬 ➔ 膨脹降溫凝結成雲！', Math.min(W - 310, fx + 18), H * 0.64, { size: 14, bold: true, color: '#fca5a5' });
        c.fillStyle = hum >= 75 ? '#cbd5e1' : '#64748b';
        for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(fx - 20 + k * 26, H * 0.28 + (k % 2) * 14, 36, 0, Math.PI * 2); c.fill(); }
        if (hum >= 65) {
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2.2;
          for (let r = 0; r < 14; r++) {
            const rx = fx - 55 + r * 9, ry = H * 0.38 + ((t * 160 + r * 29) % 180);
            c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 14); c.stroke();
          }
        }
        HLP.badge(c, '⛈️ 冷鋒（藍三角）：鋒面與鋒後短時強陣雨，過境後降溫升壓！', 24, 24, 'rgba(2,132,199,0.32)', '#e0f2fe');
      }
    },
    readouts(st, p) {
      if (p.mode === 'pressure') {
        return [
          { label: '氣壓梯度', value: `${p.grad} hPa/100km`, color: '#facc15' },
          { label: '地面風速', value: `${p.grad * 3}.0 m/s`, color: '#fb7185' },
          { label: '北半球高壓 H', value: '順時針外・下沉晴朗', color: '#fde047' },
          { label: '北半球低壓 L', value: '逆時針內・上升陰雨', color: '#38bdf8' }
        ];
      }
      if (p.mode === 'layers') {
        const km = p.alt, nm = km <= 12 ? '對流層（天氣）' : km <= 50 ? '平流層（臭氧）' : km <= 85 ? '中氣層（流星）' : '增溫層（極光）';
        return [
          { label: '探空高度', value: `${km} km`, color: '#38bdf8' },
          { label: '所在大氣層', value: nm, color: '#facc15' },
          { label: '分層依據', value: '氣溫垂直變化（降升降升）', color: '#4ade80' }
        ];
      }
      return [
        { label: '鋒面類型', value: '冷鋒（藍色三角形）', color: '#38bdf8' },
        { label: '相對濕度', value: `${p.hum}%`, color: '#4ade80' },
        { label: '過境後天氣', value: '氣溫驟降・氣壓升高', color: '#fb7185' }
      ];
    }
  };

  // #55 climate-sustain: 赤道太平洋正常/聖嬰/反聖嬰 × 溫室長波鎖熱與 2050 淨零
  E['climate-sustain'] = {
    principle: '聖嬰年赤道東風減弱 ➔ 暖水東移、秘魯湧升流弱漁獲暴跌且豪雨、印尼澳洲乾旱；溫室氣體透太陽短波、吸地球長波紅外線',
    formula: '海平面上升 ＝ 海水熱膨脹 ＋ 陸地冰川融化（非浮海冰！）｜ 2050 淨零 ＝ 減緩（再生能源碳匯）＋ 調適',
    missions: [
      '在「🌊 赤道太平洋」把東風強度從 0%（正常年）調至 -75%（聖嬰年）再調至 +75%（反聖嬰年）：觀察暖水團、秘魯魚群與豪雨區大翻轉！',
      '切換「☀️ 溫室效應鎖熱」並把 CO₂ 從 280 ppm 推升至 420～520 ppm：觀察黃光（短波）照進地表，紅點（長波紅外線）反彈鎖熱！',
      '檢視海平面高度與升溫幅：記住浮冰融化不抬海面，【海水熱膨脹＋陸冰融化】才是主因！'
    ],
    modes: [
      { id: 'elnino',     label: '🌊 正常年 / 聖嬰年 / 反聖嬰年' },
      { id: 'greenhouse', label: '☀️ 溫室紅外線鎖熱與 2050 淨零' }
    ],
    controls: [
      { id: 'wind', label: '赤道東風強度（負＝聖嬰｜0＝正常｜正＝反聖嬰）', type: 'range', min: -100, max: 100, step: 25, value: -75, unit: '%', mode: 'elnino' },
      { id: 'co2',  label: '大氣 CO₂ 濃度', type: 'range', min: 280, max: 520, step: 20, value: 420, unit: ' ppm', mode: 'greenhouse' }
    ],
    init(st) { st.t = 0; },
    update(dt, st) { st.t += dt; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const t = st.t;
      if (p.mode === 'elnino') {
        const wind = p.wind, isEN = wind < -20, isLN = wind > 25;
        c.fillStyle = '#0c4a6e'; c.fillRect(46, H * 0.50, W - 92, H * 0.44);
        const wD = 120 + wind * 0.55, eD = 30 - wind * 0.62;
        const grd = c.createLinearGradient(0, H * 0.50, 0, H * 0.88);
        grd.addColorStop(0, '#ef4444'); grd.addColorStop(1, '#f97316');
        c.fillStyle = grd;
        c.beginPath(); c.moveTo(46, H * 0.50); c.lineTo(W - 46, H * 0.50); c.lineTo(W - 46, H * 0.50 + Math.max(14, eD)); c.lineTo(46, H * 0.50 + Math.max(18, wD)); c.closePath(); c.fill();
        c.fillStyle = '#15803d'; c.fillRect(0, H * 0.42, 50, H * 0.54);
        c.fillStyle = '#78350f'; c.fillRect(W - 50, H * 0.40, 50, H * 0.56);
        HLP.text(c, '西(印尼)', 4, H * 0.39, { size: 12, bold: true, color: '#fff' });
        HLP.text(c, '東(秘魯)', W - 49, H * 0.37, { size: 12, bold: true, color: '#fff' });

        const cloudX = isEN ? W * 0.76 : isLN ? W * 0.16 : W * 0.24;
        c.fillStyle = '#cbd5e1';
        for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(cloudX - 24 + k * 24, H * 0.25, 28, 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = '#38bdf8'; c.lineWidth = 2.2;
        for (let r = 0; r < 8; r++) {
          const rx = cloudX - 28 + r * 8, ry = H * 0.31 + ((t * 115 + r * 17) % 68);
          c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx, ry + 11); c.stroke();
        }
        const fCnt = isEN ? 2 : isLN ? 10 : 6;
        for (let f = 0; f < fCnt; f++) {
          c.fillStyle = '#7dd3fc';
          c.beginPath(); c.ellipse(W - 76 - (f % 3) * 28, H * 0.64 + Math.floor(f / 3) * 18, 7.5, 3.8, 0, 0, Math.PI * 2); c.fill();
        }
        const lbl = isEN ? '🔥 聖嬰年 (El Niño)：東風減弱 ➔ 暖水東移・秘魯少魚豪雨・印尼澳洲乾旱！'
          : isLN ? '❄️ 反聖嬰年 (La Niña)：東風更強 ➔ 西太平洋豪雨・秘魯更冷湧升強漁豐！'
          : '✅ 正常年：赤道東風推暖水向西 ➔ 印尼多雨・秘魯湧升流強大漁場！';
        HLP.badge(c, lbl, 24, 22, isEN ? 'rgba(225,29,72,0.32)' : 'rgba(2,132,199,0.28)', '#fef08a');
      } else {
        const co2 = p.co2, gD = (co2 - 280) / 240;
        c.fillStyle = '#065f46'; c.fillRect(0, H - 62, W * 0.55, 62);
        c.fillStyle = '#0369a1'; c.fillRect(W * 0.55, H - 62 - gD * 18, W * 0.45, 82);
        c.fillStyle = `rgba(251,146,60,${0.14 + gD * 0.34})`; c.fillRect(0, H * 0.28, W, 48);
        HLP.text(c, `🌫️ 溫室氣體層（CO₂ ＝ ${co2} ppm ＋ CH₄ ＋ H₂O）：透太陽短波・吸收地球長波紅外線`, 32, H * 0.28 + 30, { size: 13.5, bold: true, color: '#fed7aa' });
        for (let i = 0; i < 4; i++) {
          const sx = 105 + i * 185, sy = ((t * 95 + i * 70) % (H - 76));
          c.strokeStyle = '#facc15'; c.lineWidth = 3.2;
          c.beginPath(); c.moveTo(sx, Math.max(12, sy - 30)); c.lineTo(sx, sy); c.stroke();
        }
        const trapN = Math.round(2 + gD * 6);
        for (let i = 0; i < 8; i++) {
          const rx = 74 + i * 102, trapped = i < trapN, prog = ((t * 0.55 + i * 0.19) % 1);
          const y = trapped ? (prog < 0.5 ? H - 66 - prog * 2 * (H * 0.60) : H * 0.36 + (prog - 0.5) * 2 * (H * 0.56)) : (H - 66 - prog * (H - 76));
          c.fillStyle = trapped ? '#ef4444' : '#fb923c';
          c.beginPath(); c.arc(rx, y, trapped ? 6.5 : 4.5, 0, Math.PI * 2); c.fill();
        }
        HLP.badge(c, '☀️ 黃光：太陽短波可見光（穿透）｜ 🔥 紅點：地球長波紅外線（被溫室氣體鎖熱！）', 24, 22, 'rgba(15,23,42,0.86)', '#fef08a');
      }
    },
    readouts(st, p) {
      if (p.mode === 'elnino') {
        const isEN = p.wind < -20, isLN = p.wind > 25;
        return [
          { label: '太平洋狀態', value: isEN ? '聖嬰年 🔥' : isLN ? '反聖嬰年 ❄️' : '正常年 ✅', color: isEN ? '#fb7185' : '#38bdf8' },
          { label: '秘魯湧升與漁獲', value: isEN ? '減弱・漁獲暴跌' : '強勁・大漁場', color: '#facc15' },
          { label: '東太平洋（秘魯）', value: isEN ? '異常豪雨 ⛈️' : '乾冷少雨', color: '#38bdf8' },
          { label: '西太平洋（印尼）', value: isEN ? '嚴重乾旱野火' : '多雨潮濕', color: '#4ade80' }
        ];
      }
      const gD = (p.co2 - 280) / 240, dT = (gD * 2.4).toFixed(1);
      return [
        { label: '大氣 CO₂ 濃度', value: `${p.co2} ppm`, color: p.co2 >= 420 ? '#fb7185' : '#4ade80' },
        { label: '全球均溫升幅', value: `+${dT} °C`, color: Number(dT) >= 1.5 ? '#ef4444' : '#facc15' },
        { label: '海平面上升兩主因', value: '海水熱膨脹＋陸地冰川', color: '#38bdf8' }
      ];
    }
  };

})(window.SIM_ENGINES);
