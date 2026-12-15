// =========================================================================
// 翰林七上生物 15 單元專屬互動科學原理模擬引擎（Vol.1 Ch1～Ch6）
// =========================================================================
(function(E) {

  // #31 sci-method: 複式顯微鏡倍率切換、對焦模糊度與上下顛倒左右相反玻片平移
  E['sci-method'] = {
    principle: '複式顯微鏡呈「上下顛倒、左右相反」實像；倍率越高，視野越窄、亮度越暗、細胞數越少但越大',
    formula: '總放大倍率 = 目鏡 × 物鏡 ｜ 目標在右上方 ➔ 玻片往「右上方」推回中央！',
    missions: [
      '切換物鏡 4X → 10X → 40X，觀察視野亮度、可見細胞數與字母「b」成像的變化！',
      '移動玻片 X/Y 滑桿把偏掉的字母「b」（視野看起來像 q！）移回十字準心正中央！',
      '調整對焦輪讓影像達到 100% 清晰！'
    ],
    controls: [
      { id: 'obj', label: '物鏡倍率（目鏡固定 10X）', type: 'select', value: '10', options: [
        { v: '4', t: '4X 低倍物鏡（總倍率 40X・亮・視野大）' },
        { v: '10', t: '10X 中倍物鏡（總倍率 100X）' },
        { v: '40', t: '40X 高倍物鏡（總倍率 400X・暗・視野窄）' }
      ]},
      { id: 'sx', label: '移動玻片（左右 X）', type: 'range', min: -60, max: 60, step: 4, value: 28, unit: ' mm' },
      { id: 'sy', label: '移動玻片（上下 Y）', type: 'range', min: -60, max: 60, step: 4, value: -24, unit: ' mm' },
      { id: 'focus', label: '粗／細調節輪對焦位置', type: 'range', min: 0, max: 100, step: 2, value: 64, unit: '' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const obj = parseInt(p.obj, 10);
      const tot = obj * 10;
      const bright = obj === 4 ? 0.96 : obj === 10 ? 0.72 : 0.44;
      const blur = Math.abs(p.focus - 50) * 0.22;

      // Left: Actual slide on stage
      HLP.rrect(c, 55, 85, 290, 290, 14, 'rgba(15,23,42,0.9)', '#38bdf8', 1.8);
      HLP.text(c, '🔍 載物台上的真實玻片（字母 b）', 200, 112, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
      HLP.rrect(c, 110 + p.sx * 0.5, 195 + p.sy * 0.5, 180, 74, 6, 'rgba(226,232,240,0.2)', '#94a3b8', 1.5);
      HLP.text(c, 'b', 200 + p.sx * 0.5, 232 + p.sy * 0.5, { size: 42, bold: true, align: 'center', color: '#4ade80' });
      HLP.text(c, '💡 視野中物體偏右上 ➔ 玻片往右上移！', 200, 348, { size: 12, align: 'center', color: '#fde047' });

      // Right: Microscope circular FOV (inverted 180 deg!)
      const fx = 620, fy = 230, fr = 175;
      c.save();
      c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2); c.clip();
      c.fillStyle = `rgb(${Math.round(240 * bright)},${Math.round(248 * bright)},${Math.round(255 * bright)})`;
      c.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
      // Crosshair
      c.strokeStyle = 'rgba(239,68,68,0.45)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(fx - fr, fy); c.lineTo(fx + fr, fy); c.moveTo(fx, fy - fr); c.lineTo(fx, fy + fr); c.stroke();
      // Inverted letter 'b' -> rotated 180 deg = 'q'
      const sc = obj / 8;
      c.save();
      c.translate(fx - p.sx * sc * 1.4, fy - p.sy * sc * 1.4);
      c.rotate(Math.PI);
      c.filter = blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : 'none';
      c.font = `900 ${Math.round(52 * sc)}px Georgia, serif`;
      c.fillStyle = '#0f172a'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('b', 0, 0);
      c.restore();
      c.restore();
      c.strokeStyle = '#38bdf8'; c.lineWidth = 4; c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2); c.stroke();
      HLP.badge(c, `視野成像（總倍率 ${tot}X｜反轉成 q）`, 495, 36, 'rgba(56,189,248,0.22)', '#7dd3fc');
    },
    readouts(st, p) {
      const obj = parseInt(p.obj, 10), clr = Math.max(0, 100 - Math.abs(p.focus - 50) * 2);
      return [
        { label: '總放大倍率', value: (obj * 10) + ' X', color: '#38bdf8' },
        { label: '視野亮度', value: obj === 4 ? '最亮 (100%)' : obj === 10 ? '中等 (70%)' : '較暗 (40%)', color: '#facc15' },
        { label: '對焦清晰度', value: clr + ' %', color: clr > 90 ? '#4ade80' : '#fb923c' }
      ];
    }
  };

  // #01 cell: 動植物細胞構造與胞器互動解剖模擬
  const ORGS = {
    nucleus: { name: '細胞核（生命中樞）', desc: '內含遺傳物質 DNA，控制細胞分裂、代謝與所有生理活動！', both: true, col: '#c084fc' },
    mito:    { name: '粒線體（發電廠）', desc: '進行呼吸作用分解葡萄糖，產生能量 ATP 供動植物細胞使用！', both: true, col: '#fb923c' },
    chloro:  { name: '葉綠體（太陽能廠）', desc: '僅綠色植物細胞擁有！吸收光能進行光合作用製造葡萄糖與氧氣！', both: false, col: '#4ade80' },
    wall:    { name: '細胞壁（纖維素護甲）', desc: '植物細胞特有！位於最外層，保護並支撐細胞形狀，吸水不會脹破！', both: false, col: '#2dd4bf' },
    vacuole: { name: '液胞（大水庫）', desc: '儲存水分、養分與廢物；成熟植物細胞有大型中央液胞，動物小而多！', both: true, col: '#38bdf8' }
  };
  E['cell'] = {
    principle: '細胞是生物體構造與功能的基本單位；植物細胞比動物細胞多了「細胞壁、葉綠體（綠色部位）、大型液胞」',
    formula: '動植物共有：細胞膜・細胞質・細胞核・粒線體 ｜ 植物特有：細胞壁・葉綠體・大型液胞',
    missions: [
      '切換「動物細胞」與「植物細胞」，找出兩者在形狀、最外層構造與綠色胞器上的三大差異！',
      '依序點選「細胞核、粒線體、葉綠體、細胞壁」，觀察各胞器運作動畫與能量流向！'
    ],
    controls: [
      { id: 'cType', label: '切換細胞類型', type: 'select', value: 'plant', options: [
        { v: 'plant', t: '🌿 植物葉肉細胞（有細胞壁、葉綠體、大型液胞）' },
        { v: 'animal', t: '🧬 動物口腔皮膜細胞（不規則形、無壁無葉綠體）' }
      ]},
      { id: 'org', label: '聚焦檢視胞器功能', type: 'select', value: 'chloro', options: [
        { v: 'nucleus', t: '🟣 細胞核（DNA 遺傳控制中樞）' },
        { v: 'mito',    t: '🟠 粒線體（呼吸作用 ATP 發電廠）' },
        { v: 'chloro',  t: '🟢 葉綠體（光合作用製造養分）' },
        { v: 'wall',    t: '🛡️ 細胞壁（支撐防脹破）' },
        { v: 'vacuole', t: '💧 液胞（儲水與養分）' }
      ]}
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const isP = p.cType === 'plant';
      const pulse = 1 + Math.sin(st.t * 4) * 0.08;
      const cx = 270, cy = 235;
      if (isP) {
        // Cell wall (hex-ish rounded rect)
        HLP.rrect(c, 85, 70, 370, 330, 36, 'rgba(20,83,45,0.45)', p.org === 'wall' ? '#facc15' : '#2dd4bf', p.org === 'wall' ? 6 : 4);
        HLP.rrect(c, 100, 85, 340, 300, 26, 'rgba(34,197,94,0.16)', '#86efac', 2);
        // Large central vacuole
        HLP.rrect(c, 155, 165, 225, 165, 45, 'rgba(56,189,248,0.28)', p.org === 'vacuole' ? '#facc15' : '#38bdf8', p.org === 'vacuole' ? 4 : 1.8);
        HLP.text(c, '大型液胞', 268, 248, { size: 14, bold: true, align: 'center', color: '#bae6fd' });
        // Chloroplasts
        [[140, 125], [380, 130], [135, 345], [385, 340]].forEach(([x, y]) => {
          c.save(); c.translate(x, y); c.scale(p.org === 'chloro' ? pulse : 1, p.org === 'chloro' ? pulse : 1);
          c.fillStyle = '#22c55e'; c.strokeStyle = p.org === 'chloro' ? '#facc15' : '#86efac'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(0, 0, 24, 13, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
          c.restore();
        });
      } else {
        // Animal irregular membrane
        c.save();
        c.fillStyle = 'rgba(251,113,133,0.18)'; c.strokeStyle = '#fb7185'; c.lineWidth = 3.5;
        c.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.25) {
          const r = 152 + Math.sin(a * 3 + st.t) * 8;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85;
          if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.closePath(); c.fill(); c.stroke(); c.restore();
        // Small vacuoles
        [[185, 295], [345, 280]].forEach(([x, y]) => {
          c.fillStyle = 'rgba(56,189,248,0.35)'; c.strokeStyle = p.org === 'vacuole' ? '#facc15' : '#38bdf8'; c.lineWidth = 2;
          c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fill(); c.stroke();
        });
      }
      // Nucleus
      const nx = isP ? 265 : 270, ny = isP ? 128 : 210;
      c.save(); c.translate(nx, ny); c.scale(p.org === 'nucleus' ? pulse : 1, p.org === 'nucleus' ? pulse : 1);
      c.fillStyle = 'rgba(192,132,252,0.55)'; c.strokeStyle = p.org === 'nucleus' ? '#facc15' : '#e9d5ff'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill(); c.stroke();
      HLP.text(c, '細胞核', 0, 0, { size: 12, bold: true, align: 'center', color: '#fff' });
      c.restore();
      // Mitochondria
      [[165, 210], [375, 220]].forEach(([x, y]) => {
        c.save(); c.translate(x, y); c.scale(p.org === 'mito' ? pulse : 1, p.org === 'mito' ? pulse : 1);
        c.fillStyle = '#ea580c'; c.strokeStyle = p.org === 'mito' ? '#facc15' : '#fdba74'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 0, 22, 11, -0.4, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
      });

      // Right info card
      const info = ORGS[p.org];
      const hasIt = isP || info.both;
      HLP.rrect(c, 505, 80, 355, 305, 16, 'rgba(15,23,42,0.92)', info.col, 2);
      HLP.text(c, info.name, 528, 120, { size: 18, bold: true, color: info.col });
      HLP.badge(c, hasIt ? '✅ 本細胞具有此構造！' : '❌ 動物細胞沒有此構造！', 528, 165, hasIt ? 'rgba(34,197,94,0.22)' : 'rgba(251,113,133,0.22)', hasIt ? '#86efac' : '#fda4af');
      HLP.text(c, info.desc.slice(0, 18), 528, 220, { size: 14, color: '#f8fafc' });
      HLP.text(c, info.desc.slice(18), 528, 248, { size: 14, color: '#f8fafc' });
      HLP.text(c, '⚡ 提醒：動、植物細胞都「需要粒線體」呼吸！', 528, 315, { size: 13, bold: true, color: '#fde047' });
      HLP.text(c, '🔬 亦可開啟細胞實驗室 ?mode=studio 進行顯微量測', 528, 348, { size: 12, color: '#7dd3fc' });
    },
    readouts(st, p) {
      const isP = p.cType === 'plant';
      return [
        { label: '目前細胞', value: isP ? '植物葉肉細胞' : '動物表皮細胞', color: isP ? '#4ade80' : '#fb7185' },
        { label: '細胞壁 / 葉綠體', value: isP ? '皆具備' : '皆無', color: '#38bdf8' },
        { label: '焦點胞器', value: ORGS[p.org].name.split('（')[0], color: '#facc15' }
      ];
    }
  };

  // #29 diffusion: 紅血球 vs 植物細胞滲透壓模擬（高張/等張/低張溶液）
  E['diffusion'] = {
    principle: '水分子由高水勢（低濃度）穿過細胞膜滲透至低水勢（高濃度）；紅血球泡清水會脹破，植物有細胞壁不會破！',
    formula: '低張(清水)：水淨流入 ➔ 紅血球脹破・植物膨脹不破 ｜ 高張(濃鹽水)：水淨流出 ➔ 萎縮／質壁分離',
    missions: [
      '把外界食鹽水濃度調降到 0%（純水/低張），對比左邊紅血球與右邊植物細胞命運有何不同！',
      '把外界濃度調高到 3.0%（濃鹽水/高張），觀察水分子箭頭方向與植物細胞「質壁分離」現象！'
    ],
    controls: [
      { id: 'salt', label: '外界食鹽水濃度（生理食鹽水 = 0.9%）', type: 'range', min: 0, max: 3.0, step: 0.1, value: 0.9, unit: ' %' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const diff = p.salt - 0.9; // <0 hypotonic, 0 iso, >0 hypertonic
      const burst = p.salt < 0.25;
      const bgCol = diff < -0.1 ? 'rgba(56,189,248,0.18)' : diff > 0.1 ? 'rgba(250,204,21,0.16)' : 'rgba(34,197,94,0.12)';
      c.fillStyle = bgCol; c.fillRect(0, 0, W, H);
      HLP.badge(c, diff < -0.1 ? '💧 低張溶液（清水）：水分子淨「流入」細胞！' : diff > 0.1 ? '🧂 高張溶液（濃鹽水）：水分子淨「流出」細胞！' : '✅ 等張溶液（0.9% 生理食鹽水）：水進出平衡！', 220, 42, 'rgba(15,23,42,0.85)', '#fde047');

      // Left: Red Blood Cell
      const lx = 245, ly = 245;
      HLP.text(c, '🩸 紅血球（無細胞壁）', lx, 95, { size: 16, bold: true, align: 'center', color: '#fda4af' });
      if (burst) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + st.t * 0.4;
          c.fillStyle = '#ef4444'; c.beginPath(); c.arc(lx + Math.cos(a) * 85, ly + Math.sin(a) * 85, 16, 0, Math.PI * 2); c.fill();
        }
        HLP.text(c, '💥 吸水過多 ➔ 脹破溶血！', lx, 385, { size: 15, bold: true, align: 'center', color: '#fb7185' });
      } else {
        const r = 74 - diff * 18;
        c.fillStyle = 'rgba(239,68,68,0.72)'; c.strokeStyle = '#fca5a5'; c.lineWidth = 3;
        c.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
          const crinkle = diff > 0.2 ? Math.sin(a * 10) * diff * 4.5 : 0;
          const x = lx + Math.cos(a) * (r + crinkle), y = ly + Math.sin(a) * (r * 0.78 + crinkle);
          if (a === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.closePath(); c.fill(); c.stroke();
        HLP.text(c, diff < -0.1 ? '膨脹緊繃（快破了！）' : diff > 0.1 ? '失水皺縮萎縮！' : '維持雙凹圓盤正常形態', lx, 385, { size: 14, bold: true, align: 'center', color: '#e2e8f0' });
      }

      // Right: Plant Cell (Rigid Cell Wall!)
      const rx = 655, ry = 245;
      HLP.text(c, '🌿 植物細胞（有堅韌細胞壁）', rx, 95, { size: 16, bold: true, align: 'center', color: '#86efac' });
      HLP.rrect(c, rx - 105, ry - 85, 210, 170, 22, 'rgba(20,83,45,0.25)', '#2dd4bf', 5);
      const shrink = Math.max(0, diff * 18);
      HLP.rrect(c, rx - 94 + shrink, ry - 74 + shrink * 0.8, 188 - shrink * 2, 148 - shrink * 1.6, 18, 'rgba(34,197,94,0.35)', '#4ade80', 2.5);
      HLP.rrect(c, rx - 58 + shrink, ry - 44 + shrink * 0.6, 116 - shrink * 2, 88 - shrink * 1.2, 18, 'rgba(56,189,248,0.4)', '#7dd3fc', 1.5);
      HLP.text(c, '中央液胞', rx, ry, { size: 12, bold: true, align: 'center', color: '#fff' });
      HLP.text(c, diff < -0.1 ? '✅ 膨脹飽滿・細胞壁擋住【不會破】！' : diff > 0.1 ? '⚠️ 失水發生【質壁分離】（萎凋）' : '✅ 正常飽滿挺立', rx, 385, { size: 14, bold: true, align: 'center', color: '#86efac' });

      // Water flow arrows
      if (Math.abs(diff) > 0.1) {
        const inward = diff < 0;
        [lx, rx].forEach(cx => {
          [-1, 1].forEach(dir => {
            const x1 = cx + dir * (inward ? 155 : 90), x2 = cx + dir * (inward ? 102 : 152);
            HLP.arrow(c, x1, ry, x2, ry, '#38bdf8', 3.5);
          });
        });
      }
    },
    readouts(st, p) {
      const d = p.salt - 0.9;
      return [
        { label: '外界溶液張力', value: d < -0.1 ? '低張溶液' : d > 0.1 ? '高張溶液' : '等張溶液 (0.9%)', color: '#38bdf8' },
        { label: '紅血球狀態', value: p.salt < 0.25 ? '💥 脹破溶血' : d < -0.1 ? '吸水膨脹' : d > 0.1 ? '失水萎縮' : '正常雙凹盤', color: '#fb7185' },
        { label: '植物細胞狀態', value: d < -0.1 ? '膨脹挺立（不破）' : d > 0.1 ? '質壁分離' : '正常平衡', color: '#4ade80' }
      ];
    }
  };

  // #32 org-levels: 生物體組成層次互動縮放儀（動植物對比：植物缺系統！）
  E['org-levels'] = {
    principle: '動物：細胞→組織→器官→器官系統→個體；植物：細胞→組織→器官→個體（沒有「器官系統」！）',
    formula: '植物營養器官：根・莖・葉 ｜ 植物生殖器官：花・果實・種子 ｜ 植物無「系統」層次！',
    missions: [
      '拖曳「層次縮放」從 1 到 5，觀察動物具有 5 個層次，但切換成「植物」時第 4 層會直接跳過！',
      '辨識「葉片、胡蘿蔔、蕃茄、心臟」分別屬於哪一個層次（全都是【器官】！）'
    ],
    controls: [
      { id: 'kind', label: '選擇生物類型', type: 'select', value: 'plant', options: [
        { v: 'animal', t: '🐱 多細胞動物（5 層次：含器官系統）' },
        { v: 'plant',  t: '🌻 多細胞植物（4 層次：無器官系統！）' },
        { v: 'single', t: '🦠 單細胞生物（草履蟲／眼蟲：1 細胞＝個體）' }
      ]},
      { id: 'lvl', label: '觀察層次深度（1 細胞 → 5 個體）', type: 'range', min: 1, max: 5, step: 1, value: 4 }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const steps = p.kind === 'animal'
        ? ['1. 細胞\n(肌肉/神經細胞)', '2. 組織\n(肌肉/血液組織)', '3. 器官\n(胃・心臟・肝)', '4. 器官系統\n(消化/循環系統)', '5. 個體\n(完整人體/小貓)']
        : p.kind === 'plant'
        ? ['1. 細胞\n(保衛/葉肉細胞)', '2. 組織\n(表皮/輸導組織)', '3. 器官\n(根莖葉花果種子)', '❌ 無系統層次!\n(植物直接成個體)', '5. 個體\n(完整開花植物)']
        : ['1. 單一細胞\n即是完整個體！', '無組織分工', '無器官分工', '無系統分工', '獨立完成代謝生殖'];
      steps.forEach((s, i) => {
        const active = (i + 1) === p.lvl;
        const skip = (p.kind === 'plant' && i === 3) || (p.kind === 'single' && i > 0);
        const x = 40 + i * 168, y = 135;
        HLP.rrect(c, x, y, 152, 185, 14, active ? 'rgba(56,189,248,0.26)' : (skip ? 'rgba(251,113,133,0.12)' : 'rgba(15,23,42,0.88)'),
          active ? '#facc15' : (skip ? '#fb7185' : '#475569'), active ? 3 : 1.5);
        const lines = s.split('\n');
        HLP.text(c, lines[0], x + 76, y + 66, { size: 14, bold: true, align: 'center', color: skip ? '#fda4af' : '#f8fafc' });
        if (lines[1]) HLP.text(c, lines[1], x + 76, y + 108, { size: 12, align: 'center', color: '#cbd5e1' });
        if (i < 4) HLP.arrow(c, x + 154, y + 92, x + 166, y + 92, '#38bdf8', 2.5);
      });
      HLP.badge(c, p.kind === 'plant' ? '⚠️ 會考必殺陷阱：植物「沒有器官系統」，一顆蘋果／一片葉子皆屬於【器官】！' : p.kind === 'single' ? '🦠 單細胞生物（變形蟲、草履蟲、眼蟲）單一細胞就能完成所有生命現象！' : '✅ 動物五大階層：細胞 → 組織 → 器官 → 器官系統 → 個體（血液屬結締組織！）', 75, 380, 'rgba(250,204,21,0.2)', '#fde047');
    },
    readouts(st, p) {
      return [
        { label: '生物類型', value: p.kind === 'plant' ? '多細胞植物' : p.kind === 'animal' ? '多細胞動物' : '單細胞生物', color: '#4ade80' },
        { label: '是否具備系統層次', value: p.kind === 'animal' ? '✅ 有器官系統' : '❌ 無器官系統', color: p.kind === 'animal' ? '#4ade80' : '#fb7185' },
        { label: '目前檢視層次', value: '第 ' + p.lvl + ' 階', color: '#facc15' }
      ];
    }
  };

  // #33 nutrients-enzymes: 酵素溫度×pH雙因素活性曲線（低溫可恢復 vs 高溫變性永久失活）
  E['nutrients-enzymes'] = {
    principle: '酵素為蛋白質，具專一性與重複性；低溫僅抑制活性（回溫可恢復），高溫破壞立體結構【永久失活】！',
    formula: '澱粉＋碘液 → 藍黑色 ｜ 葡萄糖＋本氏液(隔水加熱) → 綠→黃→橘→磚紅 ｜ 胃蛋白酶適 pH=2',
    missions: [
      '把溫度拉到 75°C 再降回 37°C，觀察「永久變性失活」警告（煮熟的酵素再冷卻也救不回來！點重置才復原）！',
      '切換「胃蛋白酶」與「唾液澱粉酶」，調整 pH 找出兩者截然不同的最適酸鹼值！'
    ],
    controls: [
      { id: 'enz', label: '選擇消化酵素', type: 'select', value: 'saliva', options: [
        { v: 'saliva', t: '💧 唾液澱粉酶（最適 pH ≈ 7 中性）' },
        { v: 'pepsin', t: '🍋 胃蛋白酶（最適 pH ≈ 2 強酸）' },
        { v: 'intest', t: '🫧 小腸胰液酵素（最適 pH ≈ 8 弱鹼）' }
      ]},
      { id: 'temp', label: '反應溫度（0°C 低溫暫停 ～ 80°C 高溫變性）', type: 'range', min: 0, max: 80, step: 2, value: 37, unit: ' °C' },
      { id: 'ph',   label: '溶液酸鹼值 pH', type: 'range', min: 1, max: 11, step: 0.5, value: 7, unit: '' },
      { id: 'eBtn', label: '換新酵素', type: 'buttons', items: [{ id: 'fresh', label: '🧪 重新配製新鮮酵素', cls: 'btn-green' }] }
    ],
    init(st) { st.denatured = false; },
    onChange(id, st, p) { if (id === 'temp' && p.temp >= 65) st.denatured = true; },
    action(id, st, p) { if (id === 'fresh') { st.denatured = false; p.temp = 37; } },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const optPH = p.enz === 'pepsin' ? 2 : p.enz === 'saliva' ? 7 : 8.5;
      const tFac = st.denatured ? 0 : (p.temp > 62 ? 0 : Math.exp(-Math.pow((p.temp - 37) / 16, 2)));
      const phFac = Math.exp(-Math.pow((p.ph - optPH) / 1.8, 2));
      const act = Math.round(tFac * phFac * 100);

      // Left: Enzyme + Substrate Lock-and-Key visual
      HLP.rrect(c, 45, 70, 345, 320, 14, 'rgba(15,23,42,0.9)', st.denatured ? '#fb7185' : '#4ade80', 2);
      HLP.text(c, st.denatured ? '💥 酵素蛋白質已高溫變性毀損！' : '🔑 酵素鎖鑰專一性模型', 218, 102, { size: 15, bold: true, align: 'center', color: st.denatured ? '#fda4af' : '#86efac' });
      c.save(); c.translate(218, 225);
      if (st.denatured) {
        c.strokeStyle = '#fb7185'; c.lineWidth = 4; c.beginPath();
        c.moveTo(-60, -20); c.bezierCurveTo(-20, 50, 20, -60, 65, 25); c.stroke();
        HLP.text(c, '立體構造崩壞（不可逆！）', 0, 75, { size: 13, bold: true, align: 'center', color: '#fda4af' });
      } else {
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(0, 0, 58, 0.25 * Math.PI, 1.75 * Math.PI); c.lineTo(0, 0); c.closePath(); c.fill();
        const subX = 72 - Math.abs(Math.sin(st.t * (0.5 + act / 25))) * 36;
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(subX, 0, 22, 0, Math.PI * 2); c.fill();
        HLP.text(c, '受質', subX, 0, { size: 12, bold: true, align: 'center', color: '#0f172a' });
        HLP.text(c, act > 50 ? '⚡ 高速催化分解產物！' : (p.temp < 10 ? '❄️ 低溫暫停（回溫可復活！）' : '⚠️ 非最適 pH 活性偏低'), 0, 95, { size: 13, bold: true, align: 'center', color: '#fde047' });
      }
      c.restore();

      // Right: Bell curve
      const box = HLP.plotBox(c, 420, 70, 440, 320, '📈 溫度對酵素活性之鐘形曲線（最適約 37°C）', '溫度 (°C)', '活性 (%)');
      c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath();
      for (let t = 0; t <= 80; t += 2) {
        const yv = t > 62 ? 0 : Math.exp(-Math.pow((t - 37) / 16, 2)) * 100 * phFac;
        const px = box.gx + (t / 80) * box.gw, py = box.gy + box.gh - (yv / 105) * box.gh;
        if (t === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      const cx = box.gx + (p.temp / 80) * box.gw, cy = box.gy + box.gh - (act / 105) * box.gh;
      c.fillStyle = st.denatured ? '#fb7185' : '#facc15'; c.beginPath(); c.arc(cx, cy, 7, 0, Math.PI * 2); c.fill();
    },
    readouts(st, p) {
      const optPH = p.enz === 'pepsin' ? 2 : p.enz === 'saliva' ? 7 : 8.5;
      const act = st.denatured ? 0 : Math.round((p.temp > 62 ? 0 : Math.exp(-Math.pow((p.temp - 37) / 16, 2))) * Math.exp(-Math.pow((p.ph - optPH) / 1.8, 2)) * 100);
      return [
        { label: '目前酵素活性', value: act + ' %', color: act > 60 ? '#4ade80' : '#fb923c' },
        { label: '結構完整性', value: st.denatured ? '💥 已高溫永久變性' : '✅ 結構正常', color: st.denatured ? '#fb7185' : '#4ade80' },
        { label: '該酵素最適 pH', value: 'pH ≈ ' + optPH, color: '#38bdf8' }
      ];
    }
  };

  // #02 photo: 光合作用（光照×CO2濃度）水蘊草產氧氣泡工廠
  E['photo'] = {
    principle: '葉綠體利用光能，光反應分解水釋出 O₂、碳反應固定 CO₂ 合成葡萄糖；光照與 CO₂ 存在飽和上限',
    formula: '水 + 二氧化碳 —(光能・葉綠體)→ 葡萄糖 + 氧氣 + 水 ｜ 澱粉遇碘液變藍黑色',
    missions: [
      '把光照強度拉到 0%（黑暗），觀察產氧氣泡立即歸零！',
      '把光照開到 100%，再比較 CO₂ 低(10%) vs 高(90%) 的最大光合速率差異！'
    ],
    controls: [
      { id: 'light', label: '☀️ 光照強度（燈泡距離越近越強）', type: 'range', min: 0, max: 100, step: 5, value: 75, unit: ' %' },
      { id: 'co2',   label: '💨 水中 CO₂ 濃度（加入碳酸氫鈉）', type: 'range', min: 10, max: 100, step: 5, value: 70, unit: ' %' }
    ],
    init(st) { st.bubs = Array.from({ length: 28 }, (_, i) => ({ x: 175 + (i * 13) % 70, y: 340 - (i * 19) % 200 })); },
    update(dt, st, p) {
      const r = Math.min(p.light, p.co2 * 1.15) * 0.9;
      st.bubs.forEach(b => { b.y -= dt * (15 + r * 1.8); if (b.y < 120) b.y = 335; });
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const rate = Math.round(Math.min(p.light / 100, p.co2 / 85) * (p.light > 0 ? 100 : 0));
      // Sun rays
      c.fillStyle = `rgba(250,204,21,${p.light / 110})`;
      c.beginPath(); c.arc(95, 85, 38, 0, Math.PI * 2); c.fill();
      HLP.beaker(c, 130, 110, 175, 270, 0.8, 'rgba(56,189,248,0.28)', '水蘊草產氧裝置');
      // Plant stems
      c.strokeStyle = '#22c55e'; c.lineWidth = 6;
      [195, 220, 242].forEach(x => { c.beginPath(); c.moveTo(x, 368); c.quadraticCurveTo(x - 12, 280, x + 5, 225); c.stroke(); });
      // O2 Bubbles
      const cnt = Math.round((rate / 100) * 28);
      c.fillStyle = '#e0f2fe';
      for (let i = 0; i < cnt; i++) {
        const b = st.bubs[i]; c.beginPath(); c.arc(b.x, b.y, 4, 0, Math.PI * 2); c.fill();
      }
      // Reaction flow box
      HLP.rrect(c, 365, 80, 495, 310, 16, 'rgba(15,23,42,0.92)', '#4ade80', 1.8);
      HLP.text(c, '🌿 葉綠體兩階段反應即時監控', 612, 116, { size: 16, bold: true, align: 'center', color: '#86efac' });
      HLP.rrect(c, 395, 148, 200, 115, 12, 'rgba(250,204,21,0.16)', '#facc15', 1.5);
      HLP.text(c, '⚡ 光反應（需光）', 495, 174, { size: 14, bold: true, align: 'center', color: '#fde047' });
      HLP.text(c, '分解水 H₂O ➔ 釋出 O₂', 495, 208, { size: 13, align: 'center', color: '#f8fafc' });
      HLP.text(c, `產氧速率：${Math.round(rate * 0.6)} 泡/分`, 495, 238, { size: 13, bold: true, align: 'center', color: '#38bdf8' });
      HLP.arrow(c, 600, 205, 628, 205, '#4ade80', 3);
      HLP.rrect(c, 632, 148, 202, 115, 12, 'rgba(74,222,128,0.16)', '#4ade80', 1.5);
      HLP.text(c, '🍬 碳反應（酵素）', 733, 174, { size: 14, bold: true, align: 'center', color: '#86efac' });
      HLP.text(c, '固定 CO₂ ➔ 合成葡萄糖', 733, 208, { size: 13, align: 'center', color: '#f8fafc' });
      HLP.text(c, `轉存澱粉（碘液藍黑）`, 733, 238, { size: 12, align: 'center', color: '#c084fc' });
      HLP.text(c, p.light === 0 ? '🌑 無光：光反應停擺，無法進行光合作用！' : (p.co2 < p.light * 0.8 ? '⚠️ 限制因子：CO₂ 不足，光合速率達飽和！' : '✅ 光照與 CO₂ 充足，葉綠體全速運轉！'), 612, 330, { size: 14, bold: true, align: 'center', color: '#fde047' });
    },
    readouts(st, p) {
      const rate = Math.round(Math.min(p.light / 100, p.co2 / 85) * (p.light > 0 ? 100 : 0));
      return [
        { label: '產氧速率', value: Math.round(rate * 0.6) + ' 氣泡/分', color: '#38bdf8' },
        { label: '葡萄糖合成量', value: rate + ' %', color: '#4ade80' },
        { label: '氣體來源（會考）', value: 'O₂ 來自水 H₂O！', color: '#facc15' }
      ];
    }
  };

  // #03 digest: 食物消化道旅程模擬器（口腔→胃→小腸絨毛吸收）
  E['digest'] = {
    principle: '澱粉(口腔+小腸)→葡萄糖；蛋白質(胃+小腸)→胺基酸；脂質(膽汁物理乳化+小腸胰脂酶)→脂肪酸+甘油',
    formula: '膽汁由【肝臟製造、膽囊儲存】，【不含酵素】，只負責把大油滴乳化成小油滴！',
    missions: [
      '拖曳「食物旅程進度」從口腔(0%)到小腸(80%)，觀察澱粉、蛋白質、脂質各在哪一站開始被分解！',
      '檢視「小腸」階段：確認膽汁無酵素、小腸絨毛負責吸收絕大部分小分子養分！'
    ],
    controls: [
      { id: 'pos', label: '食物通過消化道進度（0% 口腔 → 100% 大腸）', type: 'range', min: 0, max: 100, step: 2, value: 45, unit: ' %' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const stops = [
        { x: 100, name: '1. 口腔', sub: '唾液分解澱粉', p: 0 },
        { x: 260, name: '2. 食道', sub: '蠕動無消化液', p: 25 },
        { x: 430, name: '3. 胃',   sub: '胃酸+分解蛋白質', p: 50 },
        { x: 620, name: '4. 小腸', sub: '膽/胰/腸液全分解+絨毛吸收', p: 75 },
        { x: 800, name: '5. 大腸', sub: '吸收剩餘水分', p: 100 }
      ];
      c.strokeStyle = '#38bdf8'; c.lineWidth = 6; c.beginPath(); c.moveTo(100, 125); c.lineTo(800, 125); c.stroke();
      stops.forEach(s => {
        const hit = p.pos >= s.p - 8;
        c.fillStyle = hit ? '#4ade80' : '#334155'; c.beginPath(); c.arc(s.x, 125, 16, 0, Math.PI * 2); c.fill();
        HLP.text(c, s.name, s.x, 86, { size: 13, bold: true, align: 'center', color: hit ? '#86efac' : '#94a3b8' });
        HLP.text(c, s.sub, s.x, 162, { size: 11, align: 'center', color: '#cbd5e1' });
      });
      // Moving bolus
      const bx = 100 + (p.pos / 100) * 700;
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(bx, 125, 10, 0, Math.PI * 2); c.fill();

      // 3 Nutrient breakdown meters
      const starch = p.pos < 10 ? 10 : p.pos < 65 ? 35 : 100;
      const prot   = p.pos < 42 ? 0 : p.pos < 68 ? 45 : 100;
      const lipid  = p.pos < 68 ? 0 : 100;
      [
        { n: '🍚 澱粉 → 葡萄糖（口腔始・小腸完）', v: starch, col: '#facc15' },
        { n: '🥩 蛋白質 → 胺基酸（胃始・小腸完）', v: prot, col: '#fb7185' },
        { n: '🥑 脂質 → 脂肪酸＋甘油（僅小腸！肝膽汁乳化無酵素）', v: lipid, col: '#38bdf8' }
      ].forEach((it, i) => {
        const y = 215 + i * 74;
        HLP.text(c, it.n, 85, y, { size: 14, bold: true, color: it.col });
        HLP.rrect(c, 85, y + 14, 730, 26, 13, '#0f172a', '#475569', 1.2);
        HLP.rrect(c, 85, y + 14, Math.max(12, 730 * it.v / 100), 26, 13, it.col);
        HLP.text(c, `已分解 ${it.v}%`, 795, y + 27, { size: 12, bold: true, align: 'right', color: it.v > 80 ? '#0f172a' : '#f8fafc' });
      });
    },
    readouts(st, p) {
      const loc = p.pos < 18 ? '口腔' : p.pos < 38 ? '食道' : p.pos < 64 ? '胃' : p.pos < 88 ? '小腸（主吸收）' : '大腸';
      return [
        { label: '食物所在位置', value: loc, color: '#facc15' },
        { label: '膽汁製造／酵素', value: '肝臟製造・無酵素', color: '#4ade80' },
        { label: '主要吸收構造', value: '小腸絨毛', color: '#38bdf8' }
      ];
    }
  };

  // #04 plant: 植物蒸散拉力(木質部單向上) × 韌皮部雙向運糖 × 氣孔保衛細胞開合
  E['plant'] = {
    principle: '木質部(內側)靠蒸散拉力由下往上單向運水；韌皮部(外側)可上下雙向運糖；環狀剝皮阻斷養分下運至根！',
    formula: '內木外韌 ｜ 蒸散作用 = 向上拉水主動力 ｜ 氣孔保衛細胞吸水膨脹張開、缺水萎凋關閉',
    missions: [
      '調高「陽光與風速」觀察氣孔保衛細胞張開、木質部水分子流速暴衝！',
      '勾選「🪓 樹幹環狀剝皮（剝除韌皮部）」，觀察木質部仍可運水，但根部斷糖終將死亡！'
    ],
    controls: [
      { id: 'sun', label: '☀️ 光照與微風（影響氣孔與蒸散速率）', type: 'range', min: 0, max: 100, step: 5, value: 80, unit: ' %' },
      { id: 'girdle', label: '🪓 環狀剝皮（剝除外側樹皮與韌皮部）', type: 'toggle', value: false }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const open = p.sun / 100;
      // Stem cross-section pipe view (Left: Xylem inside, Right: Phloem outside)
      HLP.rrect(c, 160, 70, 115, 320, 10, 'rgba(56,189,248,0.18)', '#38bdf8', 2.5);
      HLP.text(c, '木質部 (內)', 217, 52, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
      HLP.rrect(c, 285, 70, 115, 320, 10, 'rgba(250,204,21,0.16)', '#facc15', 2.5);
      HLP.text(c, '韌皮部 (外)', 342, 52, { size: 14, bold: true, align: 'center', color: '#fde047' });

      // Xylem upward water drops
      for (let i = 0; i < 8; i++) {
        const y = 375 - ((st.t * (25 + p.sun * 1.4) + i * 40) % 290);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(217, y, 7, 0, Math.PI * 2); c.fill();
      }
      HLP.arrow(c, 185, 340, 185, 110, '#38bdf8', 3);

      // Phloem bidirectional sugar drops (blocked if girdled!)
      if (p.girdle) {
        HLP.rrect(c, 278, 215, 130, 32, 6, '#ef4444', '#fca5a5', 2);
        HLP.text(c, '🪓 環狀剝皮中斷!', 343, 231, { size: 12, bold: true, align: 'center', color: '#fff' });
      }
      for (let i = 0; i < 6; i++) {
        let y = 90 + ((st.t * 48 + i * 48) % 270);
        if (p.girdle && y > 205) y = 192 + (i % 3) * 6; // pile up above girdle!
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(342, y, 7, 0, Math.PI * 2); c.fill();
      }

      // Guard cells & Stoma on right
      HLP.rrect(c, 470, 80, 385, 310, 16, 'rgba(15,23,42,0.9)', '#4ade80', 1.8);
      HLP.text(c, '🍃 葉片氣孔與保衛細胞（含葉綠體）', 662, 114, { size: 15, bold: true, align: 'center', color: '#86efac' });
      const gap = 4 + open * 26;
      c.fillStyle = '#22c55e'; c.strokeStyle = '#86efac'; c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(662 - 34 - gap * 0.5, 220, 26, 68, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(662 + 34 + gap * 0.5, 220, 26, 68, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#050a16'; c.beginPath(); c.ellipse(662, 220, gap, 46, 0, 0, Math.PI * 2); c.fill();
      HLP.text(c, open > 0.3 ? '💧 水蒸氣蒸散逸出 ➔ 產生向上拉水力！' : '🌙 黑暗缺水：氣孔關閉減少散水！', 662, 326, { size: 13, bold: true, align: 'center', color: '#7dd3fc' });
      if (p.girdle) HLP.text(c, '⚠️ 剝皮後切口上方養分堆積腫大，根部餓死！', 662, 358, { size: 12, bold: true, align: 'center', color: '#fda4af' });
    },
    readouts(st, p) {
      return [
        { label: '氣孔開合度', value: p.sun + ' %', color: '#4ade80' },
        { label: '木質部運水方向', value: '僅由下往上（單向）', color: '#38bdf8' },
        { label: '環狀剝皮影響', value: p.girdle ? '韌皮部斷 ➔ 根部餓死' : '雙向運糖正常', color: p.girdle ? '#fb7185' : '#facc15' }
      ];
    }
  };

  // #30 tree-rings: 古氣候年輪生成器（春材寬淺 vs 秋材窄深 + 單子葉無年輪）
  E['tree-rings'] = {
    principle: '形成層向外長韌皮部、向內長木質部；春夏溫暖多雨長出寬淺「春材(早材)」，秋冬乾冷長出窄深「秋材(晚材)」',
    formula: '年輪 ＝ 木質部交替生長結果 ｜ 越靠樹心越老・越靠形成層越年輕 ｜ 單子葉(竹/棕櫚)無形成層無年輪！',
    missions: [
      '把「第 3 年降雨量」降到乾旱(10%)，觀察該年年輪明顯變窄成為古氣候乾旱密碼！',
      '切換成「🎋 單子葉植物（玉米/竹子）」，觀察散生維管束為何完全沒有年輪！'
    ],
    controls: [
      { id: 'tType', label: '植物莖類型', type: 'select', value: 'dicot', options: [
        { v: 'dicot',   t: '🌳 木本雙子葉／裸子植物（環狀＋形成層 ➔ 有年輪）' },
        { v: 'monocot', t: '🎋 單子葉植物（散生維管束・無形成層 ➔ 無年輪）' }
      ]},
      { id: 'r1', label: '第 1 年（最內圈）氣候雨量', type: 'range', min: 20, max: 100, step: 10, value: 80, unit: ' %', mode: 'main' },
      { id: 'r3', label: '第 3 年氣候雨量（試調乾旱！）', type: 'range', min: 10, max: 100, step: 10, value: 20, unit: ' %', mode: 'main' },
      { id: 'r5', label: '第 5 年（最外圈）氣候雨量', type: 'range', min: 20, max: 100, step: 10, value: 90, unit: ' %', mode: 'main' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const cx = 290, cy = 235;
      if (p.tType === 'dicot') {
        const yrs = [p.r1, 70, p.r3, 65, p.r5];
        let rads = [14];
        yrs.forEach(r => rads.push(rads[rads.length - 1] + 10 + r * 0.25));
        const maxR = rads[rads.length - 1] + 16;
        // Bark & Phloem
        c.fillStyle = '#78350f'; c.beginPath(); c.arc(cx, cy, maxR, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#eab308'; c.beginPath(); c.arc(cx, cy, maxR - 10, 0, Math.PI * 2); c.fill();
        // Rings from outside in
        for (let i = yrs.length - 1; i >= 0; i--) {
          c.fillStyle = '#92400e'; c.beginPath(); c.arc(cx, cy, rads[i + 1], 0, Math.PI * 2); c.fill(); // Autumn dark narrow
          c.fillStyle = '#fde68a'; c.beginPath(); c.arc(cx, cy, rads[i + 1] - 4.5, 0, Math.PI * 2); c.fill(); // Spring light wide
        }
        c.fillStyle = '#78350f'; c.beginPath(); c.arc(cx, cy, 12, 0, Math.PI * 2); c.fill();
        HLP.text(c, '髓', cx, cy, { size: 11, bold: true, align: 'center', color: '#fff' });
        HLP.rrect(c, 505, 80, 355, 305, 16, 'rgba(15,23,42,0.9)', '#facc15', 1.8);
        HLP.text(c, '🪵 神木年輪古氣候解碼器', 525, 116, { size: 16, bold: true, color: '#fde047' });
        HLP.text(c, '• 淺色寬帶＝春材（春夏溫暖多雨・細胞大）', 525, 160, { size: 13, color: '#fef08a' });
        HLP.text(c, '• 深色窄環＝秋材（秋冬乾冷・細胞小壁厚）', 525, 194, { size: 13, color: '#fdba74' });
        HLP.text(c, `• 第 3 年雨量 ${p.r3}% ➔ ${p.r3 < 40 ? '⚠️ 顯著乾旱窄輪！' : '✅ 豐水寬輪'}`, 525, 240, { size: 14, bold: true, color: p.r3 < 40 ? '#fb7185' : '#4ade80' });
        HLP.text(c, '• 樹幹由內而外：木質部 → 形成層 → 韌皮部', 525, 290, { size: 13, color: '#7dd3fc' });
        HLP.text(c, '• 越靠內圈越古老，剛長出最新木質部貼近形成層', 525, 326, { size: 12, color: '#cbd5e1' });
      } else {
        c.fillStyle = '#365314'; c.strokeStyle = '#84cc16'; c.lineWidth = 4;
        c.beginPath(); c.arc(cx, cy, 150, 0, Math.PI * 2); c.fill(); c.stroke();
        for (let i = 0; i < 34; i++) {
          const a = i * 2.39996, rad = Math.sqrt(i) * 23;
          c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 8, 0, Math.PI * 2); c.fill();
        }
        HLP.badge(c, '🎋 單子葉植物維管束散生、無形成層 ➔ 莖無法逐年加粗，也沒有年輪！', 175, 425, 'rgba(74,222,128,0.2)', '#86efac');
      }
    },
    readouts(st, p) {
      return [
        { label: '是否形成年輪', value: p.tType === 'dicot' ? '✅ 有（5 年樹齡）' : '❌ 無（缺形成層）', color: '#facc15' },
        { label: '第 3 年氣候判讀', value: p.r3 < 40 ? '乾旱（窄環）' : '濕潤（寬環）', color: p.r3 < 40 ? '#fb7185' : '#4ade80' },
        { label: '年輪組成組織', value: '木質部細胞', color: '#38bdf8' }
      ];
    }
  };

  // #05 circulatory: 人體雙重循環心臟幫浦（肺循環變鮮紅 vs 體循環變暗紅）
  E['circulatory'] = {
    principle: '動脈離心、靜脈回心；肺循環(右心室→肺動脈→肺→肺靜脈→左心房)充氧變鮮紅；體循環(左心室→主動脈→全身→右心房)',
    formula: '肺動脈流缺氧血（暗紅）・肺靜脈流充氧血（鮮紅）｜ 左心室肌肉最厚！',
    missions: [
      '追蹤血球從「右心室」出發經肺循環變鮮紅，回到「左心房→左心室」再打向全身變暗紅！',
      '把心率從靜息 72 次/分調高到運動 150 次/分，觀察雙重循環血流速度與瓣膜節拍！'
    ],
    controls: [
      { id: 'bpm', label: '💓 心跳速率（靜息 72 → 劇烈運動 160 bpm）', type: 'range', min: 50, max: 160, step: 5, value: 75, unit: ' 次/分' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const beat = 1 + Math.pow(Math.max(0, Math.sin(st.t * (p.bpm / 60) * Math.PI * 2)), 4) * 0.08;
      // Top: Lungs, Bottom: Body capillaries
      HLP.rrect(c, 340, 26, 220, 62, 16, 'rgba(56,189,248,0.2)', '#38bdf8', 2);
      HLP.text(c, '🫁 肺部微血管（充氧變鮮紅！）', 450, 57, { size: 13, bold: true, align: 'center', color: '#bae6fd' });
      HLP.rrect(c, 325, 376, 250, 62, 16, 'rgba(148,163,184,0.2)', '#94a3b8', 2);
      HLP.text(c, '💪 全身組織微血管（耗氧變暗紅）', 450, 407, { size: 13, bold: true, align: 'center', color: '#e2e8f0' });

      // Heart 4 chambers (patient's Right is viewer's Left!)
      c.save(); c.translate(450, 232); c.scale(beat, beat);
      HLP.rrect(c, -110, -76, 108, 74, 10, 'rgba(59,130,246,0.35)', '#60a5fa', 2);
      HLP.text(c, '右心房\n(缺氧)', -56, -39, { size: 12, bold: true, align: 'center', color: '#bfdbfe' });
      HLP.rrect(c, -110, 2, 108, 74, 10, 'rgba(37,99,235,0.45)', '#3b82f6', 2);
      HLP.text(c, '右心室\n(打往肺)', -56, 39, { size: 12, bold: true, align: 'center', color: '#bfdbfe' });
      HLP.rrect(c, 2, -76, 108, 74, 10, 'rgba(239,68,68,0.38)', '#f87171', 2);
      HLP.text(c, '左心房\n(充氧)', 56, -39, { size: 12, bold: true, align: 'center', color: '#fecaca' });
      HLP.rrect(c, 2, 2, 108, 74, 10, 'rgba(220,38,38,0.55)', '#ef4444', 4);
      HLP.text(c, '左心室\n(最厚!全身)', 56, 39, { size: 12, bold: true, align: 'center', color: '#fff' });
      c.restore();

      // Vessels + Animated blood cells
      const drawLoop = (pts, col, phaseOff) => {
        c.strokeStyle = col; c.lineWidth = 6; c.beginPath();
        pts.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)); c.stroke();
        const prog = ((st.t * (p.bpm / 75) * 0.45) + phaseOff) % 1;
        const seg = Math.min(pts.length - 2, Math.floor(prog * (pts.length - 1)));
        const local = prog * (pts.length - 1) - seg;
        const bx = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * local;
        const by = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * local;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 7, 0, Math.PI * 2); c.fill();
        c.fillStyle = col; c.beginPath(); c.arc(bx, by, 4.5, 0, Math.PI * 2); c.fill();
      };
      drawLoop([[340, 270], [180, 270], [180, 57], [340, 57]], '#3b82f6', 0);   // Pulmonary artery (deoxygenated!)
      drawLoop([[560, 57], [720, 57], [720, 195], [560, 195]], '#ef4444', 0.25); // Pulmonary vein (oxygenated!)
      drawLoop([[560, 270], [760, 270], [760, 407], [575, 407]], '#ef4444', 0.5);// Aorta (oxygenated!)
      drawLoop([[325, 407], [140, 407], [140, 195], [340, 195]], '#3b82f6', 0.75);// Vena cava (deoxygenated!)

      HLP.text(c, '肺動脈 (暗紅缺氧!)', 110, 130, { size: 12, bold: true, color: '#93c5fd' });
      HLP.text(c, '肺靜脈 (鮮紅充氧!)', 735, 130, { size: 12, bold: true, color: '#fca5a5' });
      HLP.text(c, '主動脈 (鮮紅)', 775, 335, { size: 12, bold: true, color: '#fca5a5' });
      HLP.text(c, '大靜脈 (暗紅)', 55, 335, { size: 12, bold: true, color: '#93c5fd' });
    },
    readouts(st, p) {
      return [
        { label: '目前心率', value: p.bpm + ' 次/分', color: '#fb7185' },
        { label: '肺動脈血色（會考）', value: '暗紅（缺氧血）', color: '#60a5fa' },
        { label: '肺靜脈血色（會考）', value: '鮮紅（充氧血）', color: '#ef4444' }
      ];
    }
  };

  // #06 immune: 三道防線與疫苗二次免疫記憶抗體曲線
  E['immune'] = {
    principle: '第一道皮膜阻隔、第二道白血球吞噬發炎（非專一性）；第三道淋巴球抗體（專一性＋記憶性，疫苗原理！）',
    formula: '疫苗 ＝ 減毒／死病原體（無致病力但保留抗原）➔ 誘發記憶細胞，真感染時抗體量暴衝數十倍！',
    missions: [
      '點「💉 接種疫苗」，看記憶細胞建立後，再點「🦠 真正病毒入侵」，對比抗體反應速度與高度！',
      '點「🔄 重置」改不打疫苗直接病毒入侵，比較初次反應抗體啟動多慢！'
    ],
    controls: [
      { id: 'imAct', label: '免疫防禦實驗操作', type: 'buttons', items: [
        { id: 'vax',   label: '💉 第 1 步：接種疫苗', cls: 'btn-green' },
        { id: 'virus', label: '🦠 真正病毒入侵！', cls: 'btn-rose' },
        { id: 'rst',   label: '🔄 重置免疫記憶', cls: 'btn-outline' }
      ]}
    ],
    init(st) { st.primed = false; st.abCurve = [0]; st.log = '尚未接觸抗原：皮膚黏膜（第一道）＋吞噬白血球（第二道）待命。'; st.level = 0; },
    action(id, st) {
      if (id === 'vax') {
        st.primed = true; st.level = 32;
        st.log = '💉 接種疫苗成功！產生溫和初次抗體並建立【記憶細胞】（無生病風險）！';
      } else if (id === 'virus') {
        st.level = st.primed ? 100 : 42;
        st.log = st.primed
          ? '🚀 二次免疫大爆發！記憶細胞瞬間分泌爆量專一性抗體，快速殲滅病毒不發病！'
          : '⚠️ 無疫苗記憶：初次免疫啟動慢（7~14天），抗體量較低容易發高燒生病！';
        st.primed = true;
      } else if (id === 'rst') {
        st.primed = false; st.level = 0; st.abCurve = [0]; st.log = '已重置免疫記憶。';
      }
    },
    update(dt, st) {
      const cur = st.abCurve[st.abCurve.length - 1] || 0;
      const next = cur + (st.level - cur) * Math.min(1, dt * 3.5);
      st.level = Math.max(st.primed ? 15 : 0, st.level - dt * 6);
      if (Math.floor(st.t * 10) > st.abCurve.length % 1000) {
        st.abCurve.push(next);
        if (st.abCurve.length > 90) st.abCurve.shift();
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      // 3 Lines of Defense badges
      [
        { n: '第一道防線', s: '皮膚・黏膜・胃酸（非專一）', col: '#38bdf8' },
        { n: '第二道防線', s: '吞噬白血球・發炎（非專一）', col: '#facc15' },
        { n: '第三道防線', s: '淋巴球・專一抗體・記憶細胞', col: '#4ade80' }
      ].forEach((d, i) => {
        HLP.rrect(c, 42, 75 + i * 108, 285, 90, 12, 'rgba(15,23,42,0.9)', d.col, 2);
        HLP.text(c, d.n, 62, 106 + i * 108, { size: 15, bold: true, color: d.col });
        HLP.text(c, d.s, 62, 138 + i * 108, { size: 12, color: '#e2e8f0' });
      });
      const box = HLP.plotBox(c, 355, 75, 505, 315, '📈 血液專一性抗體濃度即時曲線（見證二次免疫記憶威力！）', '時間進程', '抗體濃度');
      c.strokeStyle = '#4ade80'; c.lineWidth = 3.2; c.beginPath();
      st.abCurve.forEach((v, i) => {
        const px = box.gx + (i / 89) * box.gw, py = box.gy + box.gh - (v / 110) * box.gh;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      });
      c.stroke();
      HLP.badge(c, st.log, 42, 36, 'rgba(74,222,128,0.2)', '#86efac');
    },
    readouts(st) {
      const cur = Math.round(st.abCurve[st.abCurve.length - 1] || 0);
      return [
        { label: '記憶細胞狀態', value: st.primed ? '✅ 已建立免疫記憶' : '❌ 尚未建立', color: st.primed ? '#4ade80' : '#fb923c' },
        { label: '目前抗體濃度', value: cur + ' U', color: '#38bdf8' },
        { label: '疫苗歸屬防線', value: '第三道（專一性）', color: '#c084fc' }
      ];
    }
  };

  // #07 reaction: 神經傳導路徑比較（意識接尺經大腦 vs 手碰熱鍋脊髓反射 vs 眨眼腦幹反射）
  E['reaction'] = {
    principle: '意識反應必經「大腦」耗時較長（約 220 ms）；四肢縮手反射僅經「脊髓」不經大腦（約 55 ms）搶救更神速！',
    formula: '受器 → 感覺神經元 → 中樞(大腦／脊髓／腦幹) → 運動神經元 → 動器',
    missions: [
      '切換「🖐️ 手碰熱鍋（脊髓反射）」與「📏 視覺接尺（大腦意識）」，對比神經訊號光點走的路線與反應毫秒！',
      '思考：手縮回來之後「才感覺到痛」，是因為訊號另外上傳到哪裡？（大腦！）'
    ],
    controls: [
      { id: 'path', label: '選擇神經傳導路徑', type: 'select', value: 'reflex', options: [
        { v: 'conscious', t: '📏 視覺接尺（眼→大腦意識→脊髓→手，約 220 ms）' },
        { v: 'reflex',    t: '🔥 手碰熱鍋立刻縮手（手→脊髓反射→手，約 55 ms！）' },
        { v: 'blink',     t: '👁️ 沙子飛來眨眼反射（眼→腦幹反射→眼皮，約 40 ms）' }
      ]},
      { id: 'go', label: '觸發刺激', type: 'buttons', items: [{ id: 'fire', label: '⚡ 發出神經衝動！', cls: 'btn-amber' }] }
    ],
    init(st) { st.prog = 0; },
    action(id, st) { if (id === 'fire') st.prog = 0; },
    update(dt, st, p) {
      const spd = p.path === 'conscious' ? 0.35 : 0.9;
      st.prog = (st.prog + dt * spd) % 1.15;
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const nodes = {
        eye:   { x: 120, y: 120, l: '👁️ 眼睛受器' },
        brain: { x: 450, y: 80,  l: '🧠 大腦（意識中樞）' },
        stem:  { x: 450, y: 185, l: '🩺 腦幹（生命/眨眼）' },
        cord:  { x: 450, y: 315, l: '🦴 脊髓（四肢反射）' },
        handS: { x: 120, y: 315, l: '🖐️ 手皮膚受器' },
        handM: { x: 780, y: 315, l: '💪 手部肌肉動器' },
        lid:   { x: 780, y: 185, l: '😌 眼皮肌肉動器' }
      };
      Object.values(nodes).forEach(n => {
        HLP.rrect(c, n.x - 82, n.y - 24, 164, 48, 12, 'rgba(15,23,42,0.9)', '#475569', 1.6);
        HLP.text(c, n.l, n.x, n.y, { size: 13, bold: true, align: 'center', color: '#e2e8f0' });
      });
      const route = p.path === 'conscious'
        ? [nodes.eye, nodes.brain, nodes.cord, nodes.handM]
        : p.path === 'reflex'
        ? [nodes.handS, nodes.cord, nodes.handM]
        : [nodes.eye, nodes.stem, nodes.lid];
      c.strokeStyle = p.path === 'conscious' ? '#38bdf8' : '#facc15'; c.lineWidth = 5; c.beginPath();
      route.forEach((n, i) => i === 0 ? c.moveTo(n.x, n.y) : c.lineTo(n.x, n.y)); c.stroke();
      const pr = Math.min(0.999, st.prog);
      const seg = Math.floor(pr * (route.length - 1));
      const loc = pr * (route.length - 1) - seg;
      const px = route[seg].x + (route[seg + 1].x - route[seg].x) * loc;
      const py = route[seg].y + (route[seg + 1].y - route[seg].y) * loc;
      c.save(); c.shadowColor = '#facc15'; c.shadowBlur = 18;
      c.fillStyle = '#fde047'; c.beginPath(); c.arc(px, py, 11, 0, Math.PI * 2); c.fill(); c.restore();
      HLP.badge(c, p.path === 'conscious' ? '經大腦意識判斷 ➔ 路徑長、反應時間約 220 ms' : p.path === 'reflex' ? '⚡ 脊髓反射弧（不經大腦）➔ 僅約 55 ms 搶救成功！' : '⚡ 腦幹反射（眨眼/唾液/打噴嚏）➔ 約 40 ms！', 140, 415, 'rgba(56,189,248,0.22)', '#7dd3fc');
    },
    readouts(st, p) {
      return [
        { label: '控制中樞', value: p.path === 'conscious' ? '大腦（意識）' : p.path === 'reflex' ? '脊髓（反射）' : '腦幹（反射）', color: '#facc15' },
        { label: '典型反應時間', value: p.path === 'conscious' ? '約 220 ms' : p.path === 'reflex' ? '約 55 ms' : '約 40 ms', color: '#4ade80' },
        { label: '傳導方向', value: '受器→感覺→中樞→運動→動器', color: '#38bdf8' }
      ];
    }
  };

  // #08 endocrine: 血糖恆定負回饋（胰島素降血糖 vs 升糖素/腎上腺素升血糖）
  E['endocrine'] = {
    principle: '血糖高時胰島分泌【胰島素】促肝醣合成降血糖；血糖低時分泌【升糖素／腎上腺素】分解肝醣升血糖（負回饋！）',
    formula: '吃飽飯(血糖↑) → 胰島素 → 肝醣合成(血糖↓) ｜ 飢餓緊張(血糖↓) → 升糖素／腎上腺素 → 肝醣分解(血糖↑)',
    missions: [
      '點「🍔 吃一頓大餐」，看血糖飆高後胰島素如何自動分泌並將血糖拉回 90 mg/dL 正常線！',
      '點「🏃 劇烈運動／空腹」與「⚡ 遇到老虎驚嚇」，比較升糖素與腎上腺素如何緊急調升血糖！'
    ],
    controls: [
      { id: 'eAct', label: '生活情境觸發', type: 'buttons', items: [
        { id: 'meal',  label: '🍔 吃一頓大餐（血糖↑）', cls: 'btn-amber' },
        { id: 'fast',  label: '🏃 運動消耗（血糖↓）', cls: 'btn-cyan' },
        { id: 'scare', label: '⚡ 緊張遇險（腎上腺素!）', cls: 'btn-rose' }
      ]}
    ],
    init(st) { st.gl = 90; st.hist = Array(70).fill(90); st.horm = '動態平衡（正常空腹 90 mg/dL）'; },
    action(id, st) {
      if (id === 'meal')  { st.gl = 165; st.horm = '🩸 血糖驟升 ➔ 胰島分泌【胰島素】促血糖進細胞並合成肝醣！'; }
      if (id === 'fast')  { st.gl = 55;  st.horm = '📉 血糖過低 ➔ 胰島分泌【升糖素】分解肝醣回補血糖！'; }
      if (id === 'scare') { st.gl = 150; st.horm = '⚡ 緊張遇險 ➔ 【腎上腺素】緊急分解肝醣、心跳加速供能！'; }
    },
    update(dt, st) {
      st.gl += (90 - st.gl) * dt * 0.55;
      if (Math.floor(st.t * 8) !== Math.floor((st.t - dt) * 8)) {
        st.hist.push(st.gl);
        if (st.hist.length > 70) st.hist.shift();
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const box = HLP.plotBox(c, 55, 82, 790, 320, '📈 人體血糖濃度負回饋自動調節曲線（綠虛線 ＝ 恆定標準 90 mg/dL）', '時間', '血糖 mg/dL');
      const refY = box.gy + box.gh - ((90 - 40) / 140) * box.gh;
      c.strokeStyle = 'rgba(74,222,128,0.55)'; c.setLineDash([6, 4]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(box.gx, refY); c.lineTo(box.gx + box.gw, refY); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#facc15'; c.lineWidth = 3.5; c.beginPath();
      st.hist.forEach((v, i) => {
        const px = box.gx + (i / 69) * box.gw, py = box.gy + box.gh - ((v - 40) / 140) * box.gh;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      });
      c.stroke();
      HLP.badge(c, st.horm, 55, 42, 'rgba(56,189,248,0.22)', '#7dd3fc');
    },
    readouts(st) {
      const hi = st.gl > 105, lo = st.gl < 78;
      return [
        { label: '目前血糖值', value: st.gl.toFixed(0) + ' mg/dL', color: hi ? '#fb923c' : lo ? '#38bdf8' : '#4ade80' },
        { label: '主導激素', value: hi ? '胰島素（降血糖）' : lo ? '升糖素（升血糖）' : '兩者動態平衡', color: '#facc15' },
        { label: '肝醣變化', value: hi ? '血糖 → 合成肝醣' : lo ? '肝醣 → 分解成血糖' : '穩定儲備', color: '#c084fc' }
      ];
    }
  };

  // #34 behavior-tropism: 植物向光性（生長素背光面多）× 含羞草觸發膨壓運動
  E['behavior-tropism'] = {
    principle: '向光性為「生長素背光面濃度高、生長快」導致莖彎向陽光（不可逆慢）；含羞草閉合為「膨壓水分進出」（可逆快）！',
    formula: '向性（向光/背地）：生長素分布不均・慢・不可逆 ｜ 膨壓（含羞草/氣孔/捕蠅草）：水分進出・快・可逆',
    missions: [
      '拖曳「☀️ 太陽水平位置」從左移到右，觀察幼苗背光面黃色生長素聚集並彎向太陽！',
      '點擊「👆 觸碰含羞草葉片」，觀察葉枕瞬間失水閉合、幾秒後吸水張開的可逆膨壓運動！'
    ],
    controls: [
      { id: 'sunX', label: '☀️ 太陽照射方向（左 -100 ↔ 正上 0 ↔ 右 +100）', type: 'range', min: -100, max: 100, step: 5, value: 75 },
      { id: 'touchBtn', label: '膨壓互動', type: 'buttons', items: [{ id: 'touch', label: '👆 輕碰含羞草葉片！', cls: 'btn-green' }] }
    ],
    init(st) { st.bend = 0; st.mimosa = 1; },
    action(id, st) { if (id === 'touch') st.mimosa = 0; },
    update(dt, st, p) {
      st.bend += ((p.sunX / 100) - st.bend) * Math.min(1, dt * 2.5);
      st.mimosa = Math.min(1, st.mimosa + dt * 0.25);
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      // Left half: Phototropism
      const sx = 240 + p.sunX * 1.4;
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(sx, 78, 30, 0, Math.PI * 2); c.fill();
      HLP.rrect(c, 165, 345, 150, 62, 10, '#92400e', '#d97706', 2);
      const tipX = 240 + st.bend * 88, tipY = 175 + Math.abs(st.bend) * 28;
      c.strokeStyle = '#22c55e'; c.lineWidth = 18; c.lineCap = 'round';
      c.beginPath(); c.moveTo(240, 345); c.quadraticCurveTo(240, 240, tipX, tipY); c.stroke();
      // Auxin dots concentrated on shaded side!
      const shadeSign = p.sunX >= 0 ? -1 : 1;
      for (let i = 0; i < 6; i++) {
        c.fillStyle = '#fde047';
        c.beginPath(); c.arc(240 + shadeSign * 14 + st.bend * i * 7, 320 - i * 22, 4.5, 0, Math.PI * 2); c.fill();
      }
      HLP.text(c, '🌻 向光性：黃點生長素聚於背光面', 240, 430, { size: 13, bold: true, align: 'center', color: '#fde047' });

      // Right half: Mimosa turgor movement
      HLP.rrect(c, 500, 60, 360, 360, 16, 'rgba(15,23,42,0.9)', '#4ade80', 1.8);
      HLP.text(c, '🌿 含羞草觸發運動（膨壓變化）', 680, 96, { size: 15, bold: true, align: 'center', color: '#86efac' });
      const ang = (1 - st.mimosa) * 1.15;
      c.strokeStyle = '#22c55e'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(680, 340); c.lineTo(680, 175); c.stroke();
      for (let i = 0; i < 4; i++) {
        const y = 195 + i * 32;
        [-1, 1].forEach(side => {
          c.save(); c.translate(680, y); c.rotate(side * (ang - 0.15));
          c.fillStyle = '#4ade80'; c.beginPath(); c.ellipse(side * 42, 0, 36, 9, 0, 0, Math.PI * 2); c.fill();
          c.restore();
        });
      }
      HLP.text(c, st.mimosa < 0.5 ? '💧 葉枕細胞瞬間失水 ➔ 膨壓驟降閉合！' : '✅ 膨壓恢復挺立（無關生長素・快速可逆）', 680, 382, { size: 13, bold: true, align: 'center', color: '#7dd3fc' });
    },
    readouts(st, p) {
      return [
        { label: '背光面生長素', value: p.sunX > 10 ? '集中左側（左長較快）' : p.sunX < -10 ? '集中右側（右長較快）' : '兩側均勻直立', color: '#facc15' },
        { label: '含羞草開合度', value: Math.round(st.mimosa * 100) + ' %', color: '#4ade80' },
        { label: '兩者關鍵差異', value: '向性靠生長素｜觸發靠膨壓', color: '#38bdf8' }
      ];
    }
  };

  // #09 homeo: 內溫 vs 外溫動物體溫曲線 × 肺呼吸橫膈膜氣壓變化
  E['homeo'] = {
    principle: '內溫動物(鳥/哺乳)藉腦幹調節維持定溫(水平線)，外溫動物隨環境變動(斜線)；吸氣時橫膈下降、胸腔擴大壓力降！',
    formula: '天熱：血管舒張・流汗散熱 ｜ 天冷：血管收縮・顫抖產熱 ｜ 吸氣：肋骨上舉・橫膈下降・肺壓 < 大氣壓',
    missions: [
      '拖曳「🌡️ 環境氣溫（5→40°C）」，比較企鵝／人類（內溫水平線）與青蛙／蛇（外溫斜線）的體溫反應！',
      '切換「🫁 呼吸橫膈膜」觀察吸氣與呼氣時，橫膈膜升降如何改變胸腔容積與壓力！'
    ],
    modes: [
      { id: 'thermo', label: '🌡️ 內溫 vs 外溫體溫調節' },
      { id: 'breath', label: '🫁 呼吸運動與橫膈膜' }
    ],
    controls: [
      { id: 'envT', label: '外界環境氣溫', type: 'range', min: 5, max: 40, step: 1, value: 22, unit: ' °C', mode: 'thermo' },
      { id: 'bRate', label: '呼吸頻率（慢呼吸 ↔ 劇烈喘氣）', type: 'range', min: 10, max: 35, step: 5, value: 15, unit: ' 次/分', mode: 'breath' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      if (p.mode === 'thermo') {
        const box = HLP.plotBox(c, 45, 70, 445, 325, '📈 內溫(紅水平線) vs 外溫(綠斜線) 體溫對照圖', '環境溫度 (°C)', '體溫 (°C)');
        // Endotherm horizontal line at 37C
        const y37 = box.gy + box.gh - (37 / 45) * box.gh;
        c.strokeStyle = '#fb7185'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(box.gx, y37); c.lineTo(box.gx + box.gw, y37); c.stroke();
        // Ectotherm diagonal line
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(box.gx, box.gy + box.gh - (5 / 45) * box.gh);
        c.lineTo(box.gx + box.gw, box.gy + box.gh - (40 / 45) * box.gh); c.stroke();
        const cx = box.gx + ((p.envT - 5) / 35) * box.gw;
        c.fillStyle = '#fb7185'; c.beginPath(); c.arc(cx, y37, 7, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#4ade80'; c.beginPath(); c.arc(cx, box.gy + box.gh - (p.envT / 45) * box.gh, 7, 0, Math.PI * 2); c.fill();

        const hot = p.envT > 29, cold = p.envT < 15;
        HLP.rrect(c, 520, 70, 340, 325, 16, 'rgba(15,23,42,0.9)', '#38bdf8', 1.8);
        HLP.text(c, '🧠 人類體溫恆定反應（約 37°C）', 540, 108, { size: 15, bold: true, color: '#7dd3fc' });
        HLP.text(c, hot ? '🥵 炎熱模式：皮膚血管【舒張】、排汗散熱、食慾減退！' : cold ? '🥶 寒冷模式：皮膚血管【收縮】、肌肉顫抖產熱、食慾增！' : '😌 舒適氣溫：產熱與散熱維持動態平衡！', 540, 168, { size: 13, bold: true, color: hot ? '#fb923c' : cold ? '#38bdf8' : '#4ade80' });
        HLP.text(c, `🦎 外溫動物（蛙/蛇）目前體溫 ≈ ${p.envT}°C`, 540, 240, { size: 14, bold: true, color: '#86efac' });
        HLP.text(c, p.envT < 12 ? '❄️ 外溫動物寒冬活動力銳減（冬眠）' : '☀️ 靠曬太陽或躲陰涼處行為調溫', 540, 280, { size: 13, color: '#cbd5e1' });
      } else {
        const cyc = Math.sin(st.t * (p.bRate / 12) * Math.PI); // +1 inhale, -1 exhale
        const inhaling = cyc > 0;
        const lungScale = 1 + cyc * 0.22;
        const diaY = 315 + cyc * 28;
        // Ribcage + Lungs
        HLP.rrect(c, 150, 70, 290, 290, 30, 'rgba(15,23,42,0.85)', '#94a3b8', 2.5);
        c.fillStyle = 'rgba(251,113,133,0.45)'; c.strokeStyle = '#fb7185'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(245, 195, 48 * lungScale, 76 * lungScale, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(345, 195, 48 * lungScale, 76 * lungScale, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        // Diaphragm dome
        c.strokeStyle = '#facc15'; c.lineWidth = 7; c.beginPath();
        c.moveTo(165, 330); c.quadraticCurveTo(295, diaY - 30, 425, 330); c.stroke();
        HLP.text(c, '橫膈膜', 295, diaY + 18, { size: 13, bold: true, align: 'center', color: '#fde047' });
        HLP.arrow(c, 295, inhaling ? 40 : 105, 295, inhaling ? 105 : 40, inhaling ? '#4ade80' : '#38bdf8', 4);
        HLP.rrect(c, 485, 95, 370, 245, 16, 'rgba(15,23,42,0.9)', inhaling ? '#4ade80' : '#38bdf8', 2);
        HLP.text(c, inhaling ? '🌬️ 吸氣中（Inhale）' : '💨 呼氣中（Exhale）', 510, 138, { size: 19, bold: true, color: inhaling ? '#4ade80' : '#38bdf8' });
        HLP.text(c, inhaling ? '• 肋骨上舉、橫膈收縮【下降】' : '• 肋骨下降、橫膈舒張【上升】', 510, 185, { size: 14, color: '#f8fafc' });
        HLP.text(c, inhaling ? '• 胸腔容積變大 ➔ 肺內壓力【小於】大氣壓' : '• 胸腔容積變小 ➔ 肺內壓力【大於】大氣壓', 510, 224, { size: 14, color: '#fde047' });
        HLP.text(c, '💡 提醒：肺沒有肌肉，全靠胸腔與橫膈驅動！', 510, 280, { size: 13, bold: true, color: '#cbd5e1' });
      }
    },
    readouts(st, p) {
      if (p.mode === 'thermo') {
        return [
          { label: '內溫動物體溫', value: '恆定 ≈ 37.0 °C', color: '#fb7185' },
          { label: '外溫動物體溫', value: p.envT + ' °C（隨環境變）', color: '#4ade80' },
          { label: '體溫調節中樞', value: '腦幹（下視丘）', color: '#38bdf8' }
        ];
      }
      const inh = Math.sin(st.t * (p.bRate / 12) * Math.PI) > 0;
      return [
        { label: '目前呼吸階段', value: inh ? '吸氣（氣體進入）' : '呼氣（氣體排出）', color: inh ? '#4ade80' : '#38bdf8' },
        { label: '橫膈膜狀態', value: inh ? '收縮下降' : '舒張上升', color: '#facc15' },
        { label: '刺激呼吸中樞氣體', value: '血液 CO₂ 濃度！', color: '#fb7185' }
      ];
    }
  };

})(window.SIM_ENGINES);
