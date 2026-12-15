// =========================================================================
// 翰林七下生物 19 單元專屬互動科學原理模擬引擎（Vol.2 Ch1～Ch5）
// =========================================================================
(function(E) {

  // #10 division: 細胞分裂(1次 2n→2×2n) vs 減數分裂(2次 2n→4×n) 同步步進模擬
  E['division'] = {
    principle: '細胞分裂：複製1次・分裂1次 ➔ 產生 2 個與母細胞相同(2n)體細胞；減數分裂：複製1次・分裂2次 ➔ 產生 4 個減半(n)配子！',
    formula: '兩者 DNA 都只【複製 1 次】！｜ 減數第一次分裂「同源染色體分離」，第二次「姊妹染色分體分離」',
    missions: [
      '拖曳「分裂階段進度」由 0% 到 100%，同步對比左邊細胞分裂與右邊減數分裂的子細胞數與染色體套數！',
      '停在 55% 處，觀察減數第一次分裂如何把成對的「同源染色體」分開成單套 n！'
    ],
    controls: [
      { id: 'step', label: '分裂階段進度（0% 母細胞 → 30% 複製 → 65% 第一分裂 → 100% 完成）', type: 'range', min: 0, max: 100, step: 2, value: 65, unit: ' %' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const s = p.step;
      const drawChr = (x, y, col, dbl) => {
        c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - 4, y - 14); c.lineTo(x + 4, y + 14); c.stroke();
        if (dbl) { c.beginPath(); c.moveTo(x + 4, y - 14); c.lineTo(x - 4, y + 14); c.stroke(); }
      };
      // Left: Mitosis
      HLP.rrect(c, 35, 55, 400, 355, 16, 'rgba(15,23,42,0.88)', '#38bdf8', 2);
      HLP.text(c, '🧬 細胞分裂（體細胞生長修補：2n → 2n）', 235, 86, { size: 15, bold: true, align: 'center', color: '#7dd3fc' });
      if (s < 70) {
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(235, 230, 82, 0, Math.PI * 2); c.stroke();
        const dbl = s >= 25;
        drawChr(210, 215, '#fb7185', dbl); drawChr(260, 215, '#38bdf8', dbl);
        drawChr(215, 255, '#4ade80', dbl); drawChr(255, 255, '#facc15', dbl);
      } else {
        [155, 315].forEach(cx => {
          c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(cx, 235, 62, 0, Math.PI * 2); c.stroke();
          drawChr(cx - 16, 222, '#fb7185', false); drawChr(cx + 16, 222, '#38bdf8', false);
          drawChr(cx - 14, 252, '#4ade80', false); drawChr(cx + 14, 252, '#facc15', false);
          HLP.text(c, '2n (4條)', cx, 318, { size: 13, bold: true, align: 'center', color: '#7dd3fc' });
        });
      }
      HLP.text(c, s < 25 ? '母細胞 2n=4' : s < 70 ? 'DNA 複製 1 次（呈 X 形）' : '✅ 結果：2 個子細胞（皆 2n=4）', 235, 375, { size: 14, bold: true, align: 'center', color: '#4ade80' });

      // Right: Meiosis
      HLP.rrect(c, 465, 55, 400, 355, 16, 'rgba(15,23,42,0.88)', '#c084fc', 2);
      HLP.text(c, '🌸 減數分裂（產生精卵配子：2n → n）', 665, 86, { size: 15, bold: true, align: 'center', color: '#e9d5ff' });
      if (s < 45) {
        c.strokeStyle = '#c084fc'; c.lineWidth = 3; c.beginPath(); c.arc(665, 230, 82, 0, Math.PI * 2); c.stroke();
        const dbl = s >= 20;
        drawChr(640, 215, '#fb7185', dbl); drawChr(690, 215, '#38bdf8', dbl);
        drawChr(645, 255, '#4ade80', dbl); drawChr(685, 255, '#facc15', dbl);
      } else if (s < 80) {
        [585, 745].forEach((cx, idx) => {
          c.strokeStyle = '#c084fc'; c.lineWidth = 3; c.beginPath(); c.arc(cx, 235, 58, 0, Math.PI * 2); c.stroke();
          drawChr(cx - 14, 235, idx === 0 ? '#fb7185' : '#38bdf8', true);
          drawChr(cx + 14, 235, idx === 0 ? '#4ade80' : '#facc15', true);
        });
      } else {
        [[550, 180], [625, 285], [705, 180], [780, 285]].forEach(([cx, cy], idx) => {
          c.strokeStyle = '#facc15'; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, 40, 0, Math.PI * 2); c.stroke();
          drawChr(cx - 10, cy, idx < 2 ? '#fb7185' : '#38bdf8', false);
          drawChr(cx + 10, cy, idx < 2 ? '#4ade80' : '#facc15', false);
          HLP.text(c, 'n=2', cx, cy + 52, { size: 12, bold: true, align: 'center', color: '#fde047' });
        });
      }
      HLP.text(c, s < 20 ? '母細胞 2n=4' : s < 45 ? 'DNA 複製 1 次（成對聯會）' : s < 80 ? '第 1 次分裂：同源染色體分離！' : '✅ 結果：4 個配子（皆減半 n=2）', 665, 375, { size: 14, bold: true, align: 'center', color: '#fde047' });
    },
    readouts(st, p) {
      return [
        { label: 'DNA 複製次數', value: '兩者皆只複製 1 次！', color: '#facc15' },
        { label: '細胞分裂結果', value: '2 個子細胞 (2n)', color: '#38bdf8' },
        { label: '減數分裂結果', value: '4 個配子 (n 減半)', color: '#c084fc' }
      ];
    }
  };

  // #11 repro: 有性生殖(基因變異抗環境劇變) vs 無性生殖(快速複製但基因全相同)
  E['repro'] = {
    principle: '無性生殖繁殖快、保留優良性狀，但基因全同怕環境劇變；有性生殖經配子結合具高度變異，較易適應環境變化！',
    formula: '無性：分裂・出芽・孢子・營養器官(落地生根/馬鈴薯塊莖) ｜ 有性：受精作用 → 遺傳多樣性高',
    missions: [
      '點「🦠 爆發致命新瘟疫！」對比左邊「無性生殖純種族群」與右邊「有性生殖變異族群」的存活率差異！',
      '點「🔄 恢復世代繁殖」觀察無性生殖在穩定環境下繁殖速度反而較快！'
    ],
    controls: [
      { id: 'rAct', label: '環境挑戰實驗', type: 'buttons', items: [
        { id: 'plague', label: '🦠 爆發致命新瘟疫！（環境劇變）', cls: 'btn-rose' },
        { id: 'reset',  label: '🌱 恢復穩定環境繁殖', cls: 'btn-green' }
      ]}
    ],
    init(st) { st.plague = false; st.colors = ['#38bdf8', '#4ade80', '#facc15', '#fb7185', '#c084fc', '#2dd4bf']; },
    action(id, st) { if (id === 'plague') st.plague = true; if (id === 'reset') st.plague = false; },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      // Left: Asexual clones (all identical blue)
      HLP.rrect(c, 42, 65, 390, 340, 16, 'rgba(15,23,42,0.9)', '#38bdf8', 2);
      HLP.text(c, '🧬 無性生殖族群（基因 100% 相同）', 237, 98, { size: 15, bold: true, align: 'center', color: '#7dd3fc' });
      for (let i = 0; i < 18; i++) {
        const x = 92 + (i % 6) * 58, y = 155 + Math.floor(i / 6) * 65;
        c.fillStyle = st.plague ? '#334155' : '#38bdf8';
        c.beginPath(); c.arc(x, y, 18, 0, Math.PI * 2); c.fill();
        HLP.text(c, st.plague ? '💀' : 'AA', x, y, { size: 12, bold: true, align: 'center', color: '#0f172a' });
      }
      HLP.text(c, st.plague ? '❌ 全體基因相同皆無抗性 ➔ 全滅！' : '✅ 穩定環境下快速複製保留優良性狀', 237, 368, { size: 14, bold: true, align: 'center', color: st.plague ? '#fb7185' : '#4ade80' });

      // Right: Sexual varied population
      HLP.rrect(c, 468, 65, 390, 340, 16, 'rgba(15,23,42,0.9)', '#4ade80', 2);
      HLP.text(c, '🌸 有性生殖族群（基因變異豐富）', 663, 98, { size: 15, bold: true, align: 'center', color: '#86efac' });
      for (let i = 0; i < 18; i++) {
        const x = 518 + (i % 6) * 58, y = 155 + Math.floor(i / 6) * 65;
        const resist = (i % 3 === 0);
        c.fillStyle = (st.plague && !resist) ? '#334155' : st.colors[i % st.colors.length];
        c.beginPath(); c.arc(x, y, 18, 0, Math.PI * 2); c.fill();
        HLP.text(c, (st.plague && !resist) ? '💀' : (resist ? '抗!' : '變'), x, y, { size: 12, bold: true, align: 'center', color: '#0f172a' });
      }
      HLP.text(c, st.plague ? '✅ 具抗病變異個體成功存活並繁衍後代！' : '🌈 減數分裂＋受精產生多樣化基因組合', 663, 368, { size: 14, bold: true, align: 'center', color: '#4ade80' });
    },
    readouts(st) {
      return [
        { label: '無性族群存活', value: st.plague ? '0 / 18 (0%)' : '18 / 18 (100%)', color: st.plague ? '#fb7185' : '#38bdf8' },
        { label: '有性族群存活', value: st.plague ? '6 / 18 (抗病存活!)' : '18 / 18 (100%)', color: '#4ade80' },
        { label: '演化優勢關鍵', value: '有性生殖具遺傳變異', color: '#facc15' }
      ];
    }
  };

  // #12 genetics: 互動孟德爾棋盤方格 + 100次隨機受精大數法則統計器
  E['genetics'] = {
    principle: '遺傳因子成對存在、配子形成時分離（棋盤方格）；單次生育為獨立機率，樣本數越多比例越逼近理論值！',
    formula: 'Aa × Aa → 基因型 AA:Aa:aa = 1:2:1 ｜ 表型 顯:隱 = 3:1 ｜ 人類生男生女永遠各 50%',
    missions: [
      '選「Aa × Aa」，點「🎲 模擬 100 次隨機受精」，驗證實際表型比如何高度逼近理論的 3：1！',
      '改選「Aa × aa（試交）」驗證顯隱性 1：1 比例！'
    ],
    controls: [
      { id: 'p1', label: '父本基因型', type: 'select', value: 'Aa', options: [{ v: 'AA', t: 'AA（純合高莖）' }, { v: 'Aa', t: 'Aa（雜合高莖）' }, { v: 'aa', t: 'aa（矮莖隱性）' }] },
      { id: 'p2', label: '母本基因型', type: 'select', value: 'Aa', options: [{ v: 'AA', t: 'AA（純合高莖）' }, { v: 'Aa', t: 'Aa（雜合高莖）' }, { v: 'aa', t: 'aa（矮莖隱性）' }] },
      { id: 'simBtn', label: '隨機受精抽樣', type: 'buttons', items: [
        { id: 'run100', label: '🎲 模擬 100 次隨機受精！', cls: 'btn-amber' },
        { id: 'clr',    label: '🔄 清空統計', cls: 'btn-outline' }
      ]}
    ],
    init(st) { st.cnt = { AA: 0, Aa: 0, aa: 0 }; },
    onChange(id, st) { st.cnt = { AA: 0, Aa: 0, aa: 0 }; },
    action(id, st, p) {
      if (id === 'clr') { st.cnt = { AA: 0, Aa: 0, aa: 0 }; return; }
      if (id === 'run100') {
        const g1 = p.p1.split(''), g2 = p.p2.split('');
        for (let i = 0; i < 100; i++) {
          const a = g1[Math.random() < 0.5 ? 0 : 1], b = g2[Math.random() < 0.5 ? 0 : 1];
          const geno = (a === 'A' && b === 'A') ? 'AA' : (a === 'a' && b === 'a') ? 'aa' : 'Aa';
          st.cnt[geno]++;
        }
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const g1 = p.p1.split(''), g2 = p.p2.split('');
      // Left: Punnett Square
      HLP.text(c, '🧬 棋盤方格理論預測', 210, 62, { size: 17, bold: true, align: 'center', color: '#7dd3fc' });
      HLP.text(c, g1[0], 175, 108, { size: 22, bold: true, align: 'center', color: '#38bdf8' });
      HLP.text(c, g1[1], 295, 108, { size: 22, bold: true, align: 'center', color: '#38bdf8' });
      HLP.text(c, g2[0], 85, 185, { size: 22, bold: true, align: 'center', color: '#fb7185' });
      HLP.text(c, g2[1], 85, 305, { size: 22, bold: true, align: 'center', color: '#fb7185' });
      let tDom = 0;
      for (let r = 0; r < 2; r++) for (let col = 0; col < 2; col++) {
        const a = g1[col], b = g2[r];
        const geno = (a === 'A' && b === 'A') ? 'AA' : (a === 'a' && b === 'a') ? 'aa' : 'Aa';
        const isDom = geno !== 'aa';
        if (isDom) tDom++;
        const x = 118 + col * 120, y = 132 + r * 120;
        HLP.rrect(c, x, y, 112, 112, 12, isDom ? 'rgba(74,222,128,0.22)' : 'rgba(250,204,21,0.2)', isDom ? '#4ade80' : '#facc15', 2);
        HLP.text(c, geno, x + 56, y + 46, { size: 28, bold: true, align: 'center', color: '#fff' });
        HLP.text(c, isDom ? '高莖 (顯)' : '矮莖 (隱)', x + 56, y + 82, { size: 13, bold: true, align: 'center', color: isDom ? '#86efac' : '#fde047' });
      }
      // Right: Monte Carlo Bar Chart
      const tot = st.cnt.AA + st.cnt.Aa + st.cnt.aa;
      const dom = st.cnt.AA + st.cnt.Aa;
      HLP.rrect(c, 420, 65, 440, 330, 16, 'rgba(15,23,42,0.9)', '#facc15', 1.8);
      HLP.text(c, `📊 隨機受精實測統計（累積 ${tot} 次）`, 640, 102, { size: 16, bold: true, align: 'center', color: '#fde047' });
      [
        { l: `高莖顯性 (AA+Aa)：${dom} 次 (${tot ? (dom / tot * 100).toFixed(1) : 0}%)`, r: tot ? dom / tot : tDom / 4, col: '#4ade80' },
        { l: `矮莖隱性 (aa)：${st.cnt.aa} 次 (${tot ? (st.cnt.aa / tot * 100).toFixed(1) : 0}%)`, r: tot ? st.cnt.aa / tot : (4 - tDom) / 4, col: '#facc15' }
      ].forEach((b, i) => {
        const y = 160 + i * 86;
        HLP.text(c, b.l, 448, y, { size: 14, bold: true, color: b.col });
        HLP.rrect(c, 448, y + 18, 384, 30, 10, '#0f172a', '#475569', 1.2);
        HLP.rrect(c, 448, y + 18, Math.max(8, 384 * b.r), 30, 10, b.col);
      });
      HLP.text(c, `理論值：高莖 ${tDom * 25}% vs 矮莖 ${(4 - tDom) * 25}%`, 640, 348, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
    },
    readouts(st, p) {
      const tot = st.cnt.AA + st.cnt.Aa + st.cnt.aa, dom = st.cnt.AA + st.cnt.Aa;
      return [
        { label: '親代組合', value: `${p.p1} × ${p.p2}`, color: '#38bdf8' },
        { label: '已模擬子代數', value: tot + ' 株', color: '#facc15' },
        { label: '實測顯性比例', value: tot ? (dom / tot * 100).toFixed(1) + ' %' : '尚未模擬', color: '#4ade80' }
      ];
    }
  };

  // #13 biotech: 基因轉殖(細菌生產胰島素) × 桃莉羊細胞核轉植複製
  E['biotech'] = {
    principle: '基因轉殖把人類胰島素基因接進細菌質體大量生產；複製羊(桃莉)是將體細胞核植入去核卵細胞（無性生殖！）',
    formula: '桃莉羊性狀 ＝ 提供「體細胞核」的母羊（DNA 全在細胞核內！）｜ 複製屬於無性生殖',
    missions: [
      '在「🧬 胰島素基因轉殖」逐步推進 1→4 步，觀察細菌如何替人類量產救命胰島素！',
      '切換到「🐑 桃莉羊複製」確認桃莉長得像哪一隻母羊（提供細胞核的甲羊，而非代理孕母丙羊！）'
    ],
    modes: [
      { id: 'gm',    label: '🧬 基因轉殖（量產胰島素）' },
      { id: 'clone', label: '🐑 桃莉羊細胞核轉植複製' }
    ],
    controls: [
      { id: 'stage', label: '生物科技操作步驟（第 1 步 → 第 4 步）', type: 'range', min: 1, max: 4, step: 1, value: 3 }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const labels = p.mode === 'gm'
        ? ['1. 取出人類胰島素基因\n與細菌環狀質體', '2. 用限制酶剪開\n接合為「重組 DNA」', '3. 將重組質體\n轉殖送回大腸桿菌', '4. 細菌快速分裂\n大量分泌人類胰島素!']
        : ['1. 甲白臉羊取體細胞核\n乙黑臉羊取卵去核', '2. 電擊融合：白臉核\n植入乙去核卵細胞', '3. 體外培養成胚胎\n植入丙代理孕母子宮', '4. 誕生桃莉白臉羊!\n(性狀 100% 同甲羊)'];
      labels.forEach((txt, i) => {
        const on = (i + 1) <= p.stage, cur = (i + 1) === p.stage;
        const x = 38 + i * 212, y = 130;
        HLP.rrect(c, x, y, 192, 200, 14, on ? 'rgba(56,189,248,0.2)' : 'rgba(15,23,42,0.85)', cur ? '#facc15' : (on ? '#38bdf8' : '#334155'), cur ? 3 : 1.5);
        const lines = txt.split('\n');
        HLP.text(c, lines[0], x + 96, y + 74, { size: 14, bold: true, align: 'center', color: on ? '#f8fafc' : '#64748b' });
        HLP.text(c, lines[1], x + 96, y + 114, { size: 13, align: 'center', color: on ? '#fde047' : '#475569' });
        if (i < 3) HLP.arrow(c, x + 194, y + 100, x + 210, y + 100, '#4ade80', 2.5);
      });
      HLP.badge(c, p.mode === 'gm' ? '💡 基因轉殖跨越物種界線：細菌也能讀懂人類 DNA 密碼製造胰島素！' : '🐑 會考必考：桃莉羊未經受精屬「無性生殖」，遺傳特徵與提供【細胞核】的甲羊完全相同！', 85, 385, 'rgba(74,222,128,0.2)', '#86efac');
    },
    readouts(st, p) {
      return [
        { label: '目前技術', value: p.mode === 'gm' ? '基因轉殖技術' : '細胞核轉植複製', color: '#38bdf8' },
        { label: '目前步驟', value: `第 ${p.stage} / 4 步`, color: '#facc15' },
        { label: '生殖分類（桃莉羊）', value: '無性生殖（無受精）', color: '#4ade80' }
      ];
    }
  };

  // #23 evolution: 胡椒蛾工業黑化天擇模擬器（達爾文天擇說）
  E['evolution'] = {
    principle: '達爾文天擇說：遺傳變異→過度繁殖→生存競爭→適者生存！環境不會「讓生物變色」，而是「篩選」已有變異！',
    formula: '未受污染淺樹皮：淺色蛾易隱蔽存活 ｜ 工業煤煙黑樹皮：深色蛾易隱蔽存活（天擇篩選！）',
    missions: [
      '把「🏭 工業煤煙樹幹黑度」拉到 90%，連點 4 次「🦅 進行下一世代鳥類捕食」，看深色蛾比例如何反超！',
      '再把煤煙降回 10%（環保復育），繼續繁殖幾代，見證天擇方向逆轉回淺色蛾！'
    ],
    controls: [
      { id: 'soot', label: '🏭 樹幹煙煤黑度（0% 潔白地衣 ↔ 100% 工業焦黑）', type: 'range', min: 0, max: 100, step: 10, value: 85, unit: ' %' },
      { id: 'evBtn', label: '世代演化', type: 'buttons', items: [
        { id: 'nextGen', label: '🦅 推進 +1 世代（鳥類捕食篩選）', cls: 'btn-amber' },
        { id: 'rst',     label: '🔄 重置為 50:50 初始族群', cls: 'btn-outline' }
      ]}
    ],
    init(st) { st.darkPct = 50; st.hist = [50]; },
    action(id, st, p) {
      if (id === 'rst') { st.darkPct = 50; st.hist = [50]; return; }
      if (id === 'nextGen') {
        const darkFit = 0.25 + (p.soot / 100) * 0.7;
        const lightFit = 0.25 + (1 - p.soot / 100) * 0.7;
        const dSurv = st.darkPct * darkFit, lSurv = (100 - st.darkPct) * lightFit;
        st.darkPct = Math.max(4, Math.min(96, Math.round((dSurv / (dSurv + lSurv)) * 100)));
        st.hist.push(st.darkPct);
        if (st.hist.length > 14) st.hist.shift();
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      // Left: Tree bark with moths
      const bVal = Math.round(215 - p.soot * 1.85);
      HLP.rrect(c, 45, 65, 365, 335, 16, `rgb(${bVal},${bVal - 8},${bVal - 15})`, '#94a3b8', 2);
      HLP.badge(c, `樹幹環境（黑度 ${p.soot}%）`, 60, 92, 'rgba(15,23,42,0.82)', '#f8fafc');
      const nDark = Math.round(st.darkPct * 0.22);
      for (let i = 0; i < 22; i++) {
        const isD = i < nDark;
        const mx = 95 + (i % 5) * 65 + Math.sin(i * 3) * 10;
        const my = 140 + Math.floor(i / 5) * 55;
        c.fillStyle = isD ? '#1e293b' : '#f8fafc';
        c.strokeStyle = isD ? '#64748b' : '#94a3b8'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(mx, my - 10); c.lineTo(mx - 18, my + 8); c.lineTo(mx + 18, my + 8); c.closePath(); c.fill(); c.stroke();
      }
      // Right: Allele frequency curve
      const box = HLP.plotBox(c, 440, 65, 420, 335, '📈 深色蛾(紫) vs 淺色蛾(白) 天擇演化曲線', '世代數', '族群比例 (%)');
      const drawLine = (arr, col) => {
        c.strokeStyle = col; c.lineWidth = 3.2; c.beginPath();
        arr.forEach((v, i) => {
          const px = box.gx + (i / Math.max(1, arr.length - 1)) * box.gw;
          const py = box.gy + box.gh - (v / 100) * box.gh;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        });
        c.stroke();
      };
      drawLine(st.hist, '#c084fc');
      drawLine(st.hist.map(v => 100 - v), '#f8fafc');
      HLP.text(c, `目前深色蛾：${st.darkPct}% ｜ 淺色蛾：${100 - st.darkPct}%`, 650, 422, { size: 14, bold: true, align: 'center', color: '#fde047' });
    },
    readouts(st, p) {
      return [
        { label: '深色蛾比例', value: st.darkPct + ' %', color: '#c084fc' },
        { label: '淺色蛾比例', value: (100 - st.darkPct) + ' %', color: '#f8fafc' },
        { label: '演化機制', value: '天擇篩選既有變異！', color: '#4ade80' }
      ];
    }
  };

  // #14 taxonomy: 七大分類階層與二名法親緣距離分析儀
  const TAXA = {
    cat:   { n: '家貓 Felis catus',        r: ['動物界', '脊索動物門', '哺乳綱', '食肉目', '貓科', '貓屬', '家貓'] },
    tiger: { n: '老虎 Panthera tigris',    r: ['動物界', '脊索動物門', '哺乳綱', '食肉目', '貓科', '豹屬', '老虎'] },
    dog:   { n: '家犬 Canis lupus',        r: ['動物界', '脊索動物門', '哺乳綱', '食肉目', '犬科', '犬屬', '家犬'] },
    eagle: { n: '老鷹 Aquila chrysaetos',  r: ['動物界', '脊索動物門', '鳥綱',   '鷹形目', '鷹科', '雕屬', '金雕'] },
    bee:   { n: '蜜蜂 Apis mellifera',     r: ['動物界', '節肢動物門', '昆蟲綱', '膜翅目', '蜜蜂科','蜜蜂屬','蜜蜂'] }
  };
  E['taxonomy'] = {
    principle: '七大分類階層由大到小：界→門→綱→目→科→屬→種；共享階層越多（尤其同科/同屬），親緣關係越近！',
    formula: '林奈二名法：屬名(大寫名詞) + 種小名(小寫形容詞) ｜ 同種條件：自然交配能產生「具生殖力後代」',
    missions: [
      '比較「家貓 vs 老虎（同科）」與「家貓 vs 家犬（同目不同科）」，看共享階層數如何決定親緣遠近！',
      '觀察學名格式：屬名首字大寫、種小名全小寫（拉丁文斜體）！'
    ],
    controls: [
      { id: 'spA', label: '生物 A', type: 'select', value: 'cat', options: Object.entries(TAXA).map(([k, v]) => ({ v: k, t: v.n })) },
      { id: 'spB', label: '生物 B', type: 'select', value: 'tiger', options: Object.entries(TAXA).map(([k, v]) => ({ v: k, t: v.n })) }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const a = TAXA[p.spA], b = TAXA[p.spB];
      const ranks = ['界 Kingdom', '門 Phylum', '綱 Class', '目 Order', '科 Family', '屬 Genus', '種 Species'];
      let shared = 0;
      ranks.forEach((rk, i) => {
        const same = a.r[i] === b.r[i];
        if (same) shared++;
        const y = 62 + i * 52;
        HLP.rrect(c, 55, y, 145, 40, 10, same ? 'rgba(34,197,94,0.25)' : 'rgba(51,65,85,0.55)', same ? '#4ade80' : '#475569', 1.5);
        HLP.text(c, rk, 127, y + 20, { size: 13, bold: true, align: 'center', color: same ? '#86efac' : '#94a3b8' });
        HLP.rrect(c, 220, y, 270, 40, 10, 'rgba(15,23,42,0.9)', same ? '#4ade80' : '#38bdf8', 1.5);
        HLP.text(c, a.r[i], 355, y + 20, { size: 14, bold: true, align: 'center', color: '#f8fafc' });
        HLP.rrect(c, 515, y, 270, 40, 10, 'rgba(15,23,42,0.9)', same ? '#4ade80' : '#fb7185', 1.5);
        HLP.text(c, b.r[i], 650, y + 20, { size: 14, bold: true, align: 'center', color: '#f8fafc' });
        HLP.text(c, same ? '✅ 相同' : '✖ 分枝', 810, y + 20, { size: 13, bold: true, color: same ? '#4ade80' : '#fb7185' });
      });
      HLP.text(c, `生物 A：${a.n}  vs  生物 B：${b.n}（共共享 ${shared} / 7 階層！）`, 450, 28, { size: 15, bold: true, align: 'center', color: '#fde047' });
    },
    readouts(st, p) {
      const a = TAXA[p.spA], b = TAXA[p.spB];
      let s = 0; for (let i = 0; i < 7; i++) if (a.r[i] === b.r[i]) s++;
      return [
        { label: '共享分類階層', value: s + ' / 7 階', color: '#4ade80' },
        { label: '親緣關係判讀', value: s >= 5 ? '非常親近（同科以上）' : s >= 3 ? '中度親緣' : '親緣較遠', color: '#facc15' },
        { label: '最小分類單位', value: '種（Species）', color: '#38bdf8' }
      ];
    }
  };

  // #24 monera-protist: 原核無核膜(細菌/藍綠菌) vs 原生真核(眼蟲/變形蟲/草履蟲)
  E['monera-protist'] = {
    principle: '原核生物界（細菌、藍綠菌）沒有核膜；原生生物界已具真核（含藻類、原生動物、黏菌），是真核生物的演化起點！',
    formula: '病毒不算五界（無細胞構造・絕對寄生）｜ 藍綠菌無葉綠體但有葉綠素可行光合作用！',
    missions: [
      '切換「原核：細菌指數分裂」與「原生：眼蟲趨光／草履蟲纖毛」，比較兩者有沒有「紫色細胞核膜」！'
    ],
    controls: [
      { id: 'org', label: '顯微鏡池塘標本切換', type: 'select', value: 'euglena', options: [
        { v: 'bac',     t: '🦠 原核生物：大腸桿菌（無核膜・環狀 DNA）' },
        { v: 'euglena', t: '🟢 原生生物：眼蟲（具真核＋葉綠體＋鞭毛趨光）' },
        { v: 'para',    t: '🫧 原生生物：草履蟲（具真核＋纖毛游動＋伸縮泡）' }
      ]},
      { id: 'lightX', label: '💡 池塘手電筒光源方向（測試眼蟲正趨光性！）', type: 'range', min: 120, max: 780, step: 20, value: 680 }
    ],
    init(st) { st.ex = 320; st.ey = 230; },
    update(dt, st, p) {
      if (p.org === 'euglena') {
        st.ex += (p.lightX - st.ex) * dt * 1.4;
        st.ey = 230 + Math.sin(st.t * 3) * 24;
      }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c, '#061522', '#0b2236');
      // Light beam
      c.fillStyle = 'rgba(250,204,21,0.16)'; c.beginPath(); c.arc(p.lightX, 110, 75, 0, Math.PI * 2); c.fill();
      HLP.text(c, '💡 光源', p.lightX, 55, { size: 13, bold: true, align: 'center', color: '#fde047' });
      if (p.org === 'bac') {
        for (let i = 0; i < 6; i++) {
          const bx = 170 + (i % 3) * 260 + Math.sin(st.t * 2 + i) * 14;
          const by = 170 + Math.floor(i / 3) * 145 + Math.cos(st.t * 2 + i) * 10;
          HLP.rrect(c, bx - 55, by - 24, 110, 48, 24, 'rgba(251,146,60,0.35)', '#fb923c', 2.5);
          c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, 14, 0, Math.PI * 1.6); c.stroke();
        }
        HLP.badge(c, '🦠 原核生物（細菌/藍綠菌）：【沒有核膜】！遺傳物質直接散在細胞質中！', 140, 415, 'rgba(251,146,60,0.22)', '#fdba74');
      } else if (p.org === 'euglena') {
        c.save(); c.translate(st.ex, st.ey);
        c.fillStyle = 'rgba(34,197,94,0.45)'; c.strokeStyle = '#4ade80'; c.lineWidth = 3;
        c.beginPath(); c.ellipse(0, 0, 62, 26, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#c084fc'; c.beginPath(); c.arc(-8, 0, 14, 0, Math.PI * 2); c.fill();
        HLP.text(c, '核', -8, 0, { size: 11, bold: true, align: 'center', color: '#fff' });
        c.fillStyle = '#ef4444'; c.beginPath(); c.arc(42, -5, 5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(62, 0);
        c.quadraticCurveTo(90, Math.sin(st.t * 14) * 22, 118, 0); c.stroke();
        c.restore();
        HLP.badge(c, '🟢 眼蟲（原生生物）：有真核＋眼點感光＋葉綠體行光合，主動游向光源！', 140, 415, 'rgba(74,222,128,0.22)', '#86efac');
      } else {
        const px = 450 + Math.sin(st.t * 1.4) * 190, py = 235 + Math.cos(st.t * 2) * 45;
        c.save(); c.translate(px, py);
        c.fillStyle = 'rgba(56,189,248,0.32)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 3;
        c.beginPath(); c.ellipse(0, 0, 78, 34, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#c084fc'; c.beginPath(); c.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2); c.fill();
        HLP.text(c, '真核', 0, 0, { size: 11, bold: true, align: 'center', color: '#fff' });
        c.restore();
        HLP.badge(c, '🫧 草履蟲（原生動物）：具真核細胞核膜、靠全身纖毛高速游動與伸縮泡排水！', 140, 415, 'rgba(56,189,248,0.22)', '#7dd3fc');
      }
    },
    readouts(st, p) {
      return [
        { label: '界別歸屬', value: p.org === 'bac' ? '原核生物界' : '原生生物界', color: p.org === 'bac' ? '#fb923c' : '#4ade80' },
        { label: '有無核膜', value: p.org === 'bac' ? '❌ 無核膜' : '✅ 有核膜（真核）', color: '#c084fc' },
        { label: '運動／營養方式', value: p.org === 'euglena' ? '鞭毛＋光合自營' : p.org === 'para' ? '纖毛＋異營攝食' : '分裂極快', color: '#38bdf8' }
      ];
    }
  };

  // #25 fungi: 酵母菌無氧發酵產 CO2 氣球膨脹模擬
  E['fungi'] = {
    principle: '真菌界皆為真核、具幾丁質細胞壁、無葉綠體（異營分解者）；酵母菌為單細胞出芽生殖，發酵產生酒精與 CO₂！',
    formula: '酵母菌發酵：葡萄糖 → 酒精 + 二氧化碳(CO₂) + 少許能量 ｜ 多細胞真菌由「菌絲」組成、孢子繁殖',
    missions: [
      '把糖濃度調高並將水溫調至最適 35°C，觀察錐形瓶上方氣球因 CO₂ 釋放而急速膨脹！',
      '把水溫拉高至 75°C（煮死酵母菌），驗證氣球停止膨大！'
    ],
    controls: [
      { id: 'sugar', label: '🍬 葡萄糖液濃度', type: 'range', min: 0, max: 100, step: 10, value: 80, unit: ' %' },
      { id: 'temp',  label: '🌡️ 發酵水浴溫度（最適 35°C）', type: 'range', min: 5, max: 75, step: 5, value: 35, unit: ' °C' }
    ],
    init(st) { st.vol = 10; },
    update(dt, st, p) {
      const rate = p.temp >= 65 ? 0 : (p.sugar / 100) * Math.exp(-Math.pow((p.temp - 35) / 16, 2));
      const tgt = 15 + rate * 95;
      st.vol += (tgt - st.vol) * Math.min(1, dt * 1.8);
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      // Flask
      HLP.beaker(c, 195, 225, 160, 165, 0.65, 'rgba(250,204,21,0.35)', '酵母菌＋葡萄糖液');
      // Inflating CO2 balloon
      const r = 18 + st.vol * 0.72;
      c.fillStyle = 'rgba(251,113,133,0.75)'; c.strokeStyle = '#fda4af'; c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(275, 210 - r, r * 0.85, r, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      HLP.text(c, 'CO₂ 氣球', 275, 210 - r, { size: 14, bold: true, align: 'center', color: '#fff' });
      HLP.rrect(c, 430, 85, 425, 295, 16, 'rgba(15,23,42,0.9)', '#facc15', 1.8);
      HLP.text(c, '🍄 真菌界三大核心特徵', 452, 122, { size: 16, bold: true, color: '#fde047' });
      HLP.text(c, '1. 皆為真核、無葉綠體 ➔ 靠分泌酵素體外分解吸收', 452, 165, { size: 13, color: '#f8fafc' });
      HLP.text(c, '2. 酵母菌：唯一常見【單細胞】真菌，無菌絲、出芽生殖', 452, 200, { size: 13, color: '#86efac' });
      HLP.text(c, '3. 黴菌／蕈類（香菇）：多細胞【菌絲】＋孢子繁殖', 452, 235, { size: 13, color: '#7dd3fc' });
      HLP.text(c, p.temp >= 65 ? '💥 高溫殺死酵母菌，發酵完全停止！' : `🫧 目前 CO₂ 發酵速率：${Math.round(st.vol)}%（使麵包蓬鬆！）`, 452, 300, { size: 14, bold: true, color: p.temp >= 65 ? '#fb7185' : '#4ade80' });
    },
    readouts(st, p) {
      return [
        { label: '氣球膨脹量 (CO₂)', value: Math.round(st.vol) + ' mL', color: '#fb7185' },
        { label: '酵母菌細胞數', value: '單細胞（出芽生殖）', color: '#facc15' },
        { label: '生態角色', value: '重要分解者（異營）', color: '#4ade80' }
      ];
    }
  };

  // #26 plantae: 四大植物演化特徵開關過濾器（蘚苔→蕨類→裸子→被子）
  E['plantae'] = {
    principle: '植物演化登陸四里程碑：維管束（蕨類起）→ 種子＆花粉管免水受精（裸子起）→ 花與果實包覆種子（被子！）',
    formula: '蘚苔(無維管束・孢子) → 蕨類(有維管束・孢子) → 裸子(毬果裸露種子) → 被子(開花結果・最優勢！)',
    missions: [
      '依序勾選「維管束 → 種子與花粉管 → 花與果實」，見證植物一步步擺脫水分限制征服陸地！'
    ],
    controls: [
      { id: 'vasc',  label: '🌿 具備「維管束」（可長高輸送水分）', type: 'toggle', value: true },
      { id: 'seed',  label: '🌰 具備「種子與花粉管」（受精不再需要水！）', type: 'toggle', value: false },
      { id: 'fruit', label: '🍎 具備「花與果實」（子房包覆種子）', type: 'toggle', value: false }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const groups = [
        { n: '🌱 蘚苔植物', ex: '地錢・土馬騌', v: false, s: false, f: false, col: '#2dd4bf', note: '無維管束・矮小潮濕・孢子' },
        { n: '🌿 蕨類植物', ex: '腎蕨・筆筒樹', v: true,  s: false, f: false, col: '#4ade80', note: '有維管束・羽狀複葉・孢子囊堆' },
        { n: '🌲 裸子植物', ex: '松・柏・蘇鐵', v: true,  s: true,  f: false, col: '#facc15', note: '毬果裸露種子・花粉管免水' },
        { n: '🌸 被子植物', ex: '稻・百合・玫瑰', v: true,  s: true,  f: true,  col: '#fb7185', note: '開花結果・分單雙子葉・種類最多' }
      ];
      groups.forEach((g, i) => {
        const match = (!p.vasc || g.v) && (!p.seed || g.s) && (!p.fruit || g.f);
        const x = 35 + i * 212, y = 95;
        HLP.rrect(c, x, y, 196, 265, 16, match ? 'rgba(34,197,94,0.2)' : 'rgba(15,23,42,0.5)', match ? g.col : '#334155', match ? 3 : 1.2);
        HLP.text(c, g.n, x + 98, y + 48, { size: 17, bold: true, align: 'center', color: match ? g.col : '#475569' });
        HLP.text(c, g.ex, x + 98, y + 84, { size: 13, align: 'center', color: match ? '#e2e8f0' : '#475569' });
        HLP.text(c, g.note, x + 98, y + 145, { size: 12, bold: true, align: 'center', color: match ? '#fde047' : '#475569' });
        HLP.badge(c, match ? '✅ 符合條件' : '❌ 尚未演化', x + 46, y + 220, match ? 'rgba(34,197,94,0.28)' : 'rgba(71,85,105,0.25)', match ? '#86efac' : '#64748b');
      });
      HLP.badge(c, '💡 記憶口訣：蘚苔缺管矮潮濕 → 蕨類有管靠孢子 → 裸子毬果無果實 → 被子開花又結果！', 110, 412, 'rgba(56,189,248,0.2)', '#7dd3fc');
    },
    readouts(st, p) {
      const cnt = [0, 1, 2, 3].filter(i => (!p.vasc || i >= 1) && (!p.seed || i >= 2) && (!p.fruit || i >= 3)).length;
      return [
        { label: '符合演化門類數', value: cnt + ' / 4 大類', color: '#4ade80' },
        { label: '受精是否需水', value: p.seed ? '❌ 免水（靠花粉管）' : '💧 需水（精子游動）', color: '#38bdf8' },
        { label: '種類最優勢植物', value: '被子植物（開花植物）', color: '#fb7185' }
      ];
    }
  };

  // #27 invertebrates: 無脊椎動物六大門互動特徵辨識台
  const INV = [
    { id: 'cnid', n: '🪼 刺絲胞動物門', ex: '水母・海葵・珊瑚', feat: '輻射對稱・觸手具刺絲胞・單一開口消化腔', col: '#38bdf8' },
    { id: 'plat', n: '🪱 扁形動物門',   ex: '渦蟲・絛蟲',       feat: '身體扁平・左右對稱・無肛門・再生力超強', col: '#c084fc' },
    { id: 'moll', n: '🐙 軟體動物門',   ex: '蝸牛・文蛤・章魚', feat: '身體柔軟不分節・多有外套膜分泌碳酸鈣殼', col: '#fb923c' },
    { id: 'anne', n: '🪱 環節動物門',   ex: '蚯蚓・水蛭・沙蠶', feat: '身體分節且各節相似・無外骨骼・閉鎖循環', col: '#4ade80' },
    { id: 'arth', n: '🦋 節肢動物門',   ex: '昆蟲・蜘蛛・蝦蟹', feat: '種類數量最多！具幾丁質外骨骼（必蛻皮）＋分節附肢', col: '#facc15' },
    { id: 'echi', n: '⭐ 棘皮動物門',   ex: '海星・海膽・海參', feat: '全海生！成體輻射對稱・體表棘刺＋管足移動', col: '#fb7185' }
  ];
  E['invertebrates'] = {
    principle: '動物界無脊椎六大門以體對稱性、分節、外骨骼與管足區分；節肢動物門佔動物界種類超過 80%！',
    formula: '輻射對稱：刺絲胞＆棘皮(成體) ｜ 幾丁質外骨骼需定期蛻皮：節肢動物門（昆蟲 6 腳、蜘蛛 8 腳）',
    missions: [
      '依序切換六大無脊椎動物門，找出哪兩個門是「輻射對稱」、哪一個門需要「定期蛻皮」才能長大！'
    ],
    controls: [
      { id: 'ph', label: '選擇無脊椎動物門檢視', type: 'select', value: 'arth', options: INV.map(x => ({ v: x.id, t: x.n + '（' + x.ex + '）' })) }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      INV.forEach((it, i) => {
        const sel = it.id === p.ph;
        const col = i % 3, row = Math.floor(i / 3);
        const x = 40 + col * 282, y = 60 + row * 185;
        HLP.rrect(c, x, y, 266, 165, 14, sel ? 'rgba(56,189,248,0.22)' : 'rgba(15,23,42,0.88)', sel ? '#facc15' : it.col, sel ? 3.5 : 1.5);
        HLP.text(c, it.n, x + 133, y + 36, { size: 16, bold: true, align: 'center', color: it.col });
        HLP.text(c, '代表：' + it.ex, x + 133, y + 68, { size: 13, bold: true, align: 'center', color: '#f8fafc' });
        HLP.text(c, it.feat.slice(0, 17), x + 133, y + 106, { size: 12, align: 'center', color: '#cbd5e1' });
        HLP.text(c, it.feat.slice(17), x + 133, y + 128, { size: 12, align: 'center', color: '#fde047' });
      });
    },
    readouts(st, p) {
      const it = INV.find(x => x.id === p.ph);
      return [
        { label: '目前檢視門類', value: it.n, color: it.col },
        { label: '代表生物', value: it.ex, color: '#f8fafc' },
        { label: '種類最龐大門', value: '節肢動物門（>80%）', color: '#facc15' }
      ];
    }
  };

  // #28 chordates: 五大脊椎動物特徵對照儀（魚/兩生/爬蟲/鳥/哺乳）
  const VERT = [
    { id: 'fish', n: '🐟 魚類',   temp: '外溫', resp: '鰓',       fert: '體外受精・卵生', skin: '鱗片＋黏液', ex: '鯊魚(軟骨)・吳郭魚(硬骨)' },
    { id: 'amph', n: '🐸 兩生類', temp: '外溫', resp: '幼鰓/成肺+皮膚', fert: '體外受精・卵無殼', skin: '濕潤裸露皮膚', ex: '青蛙・蟾蜍・山椒魚' },
    { id: 'rept', n: '🦎 爬蟲類', temp: '外溫', resp: '肺',       fert: '體內受精・卵有殼', skin: '乾燥鱗片或骨板', ex: '蛇・龜・鱷魚（首完全陸生!）' },
    { id: 'bird', n: '🦅 鳥類',   temp: '內溫', resp: '肺＋氣囊', fert: '體內受精・硬殼卵', skin: '羽毛（飛翔保溫）', ex: '企鵝・鴕鳥・老鷹' },
    { id: 'mamm', n: '🐬 哺乳類', temp: '內溫', resp: '肺（橫膈）', fert: '體內受精・多胎生哺乳', skin: '毛髮＋乳腺', ex: '鯨豚・蝙蝠・鴨嘴獸(卵生!)' }
  ];
  E['chordates'] = {
    principle: '五大脊椎動物中僅「鳥類、哺乳類」為內溫動物；爬蟲類起演化出乾燥鱗片＋體內受精＋卵殼才真正完全登陸！',
    formula: '會考陷阱：鯨魚／海豚／蝙蝠皆為【哺乳類（肺呼吸・胎生哺乳）】；鴨嘴獸為卵生哺乳類！',
    missions: [
      '切換五大脊椎動物，找出哪一綱是「第一個完全擺脫水分限制登陸的脊椎動物」（爬蟲類）！',
      '確認「鳥類」與「哺乳類」體溫調節與胎生／卵生的關鍵差異！'
    ],
    controls: [
      { id: 'cls', label: '選擇脊椎動物綱別', type: 'select', value: 'mamm', options: VERT.map(v => ({ v: v.id, t: v.n + '（' + v.temp + '）' })) }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const v = VERT.find(x => x.id === p.cls);
      VERT.forEach((it, i) => {
        const sel = it.id === p.cls;
        HLP.rrect(c, 32 + i * 170, 58, 158, 72, 12, sel ? 'rgba(56,189,248,0.28)' : 'rgba(15,23,42,0.85)', sel ? '#facc15' : '#475569', sel ? 3 : 1.5);
        HLP.text(c, it.n, 111 + i * 170, 84, { size: 16, bold: true, align: 'center', color: '#fff' });
        HLP.text(c, it.temp + '動物', 111 + i * 170, 112, { size: 12, bold: true, align: 'center', color: it.temp === '內溫' ? '#fb7185' : '#4ade80' });
      });
      HLP.rrect(c, 65, 165, 770, 240, 16, 'rgba(15,23,42,0.92)', '#38bdf8', 2);
      HLP.text(c, `${v.n} 核心生理與演化檔案`, 95, 206, { size: 20, bold: true, color: '#7dd3fc' });
      HLP.text(c, `🌡️ 體溫類型：${v.temp}動物`, 95, 250, { size: 15, bold: true, color: v.temp === '內溫' ? '#fb7185' : '#4ade80' });
      HLP.text(c, `🫁 呼吸構造：${v.resp}`, 465, 250, { size: 15, color: '#f8fafc' });
      HLP.text(c, `🥚 受精生殖：${v.fert}`, 95, 294, { size: 15, color: '#fde047' });
      HLP.text(c, `🛡️ 體表特徵：${v.skin}`, 465, 294, { size: 15, color: '#e2e8f0' });
      HLP.text(c, `🐾 必考代表生物：${v.ex}`, 95, 348, { size: 15, bold: true, color: '#86efac' });
    },
    readouts(st, p) {
      const v = VERT.find(x => x.id === p.cls);
      return [
        { label: '體溫調節', value: v.temp + '動物', color: v.temp === '內溫' ? '#fb7185' : '#4ade80' },
        { label: '呼吸構造', value: v.resp, color: '#38bdf8' },
        { label: '生殖方式', value: v.fert, color: '#facc15' }
      ];
    }
  };

  // #15 pop-est: 互動抓放法（捉放法）魚池田野抽樣模擬器
  E['pop-est'] = {
    principle: '抓放法適用會移動動物：初捕標記 M 隻放回均勻混合，再捕 n 隻中有 m 隻帶標記 ➔ 估計總數 N = (M × n) ÷ m！',
    formula: 'N = (M × n) / m ｜ 若標記脫落使 m 偏小 ➔ 估計值 N 會「嚴重高估」！（多次抽樣取平均最準）',
    missions: [
      '點「1️⃣ 初捕並標記 20 隻金魚」→ 觀察紅標魚在池中均勻游動 → 連點「2️⃣ 再捕抽樣 25 隻」進行 5 次估算！',
      '點「👁️ 揭曉池塘真實總數」，看看你的多次平均估算誤差有多小！'
    ],
    controls: [
      { id: 'pAct', label: '抓放法田野操作流程', type: 'buttons', items: [
        { id: 'mark',   label: '1️⃣ 初捕並標記 20 隻 (M=20)', cls: 'btn-amber' },
        { id: 'recap',  label: '2️⃣ 再捕抽樣 25 隻 (n=25)', cls: 'btn-cyan' },
        { id: 'reveal', label: '👁️ 揭曉真實魚群總數', cls: 'btn-green' },
        { id: 'newPond',label: '🔄 換一個新神秘魚池', cls: 'btn-outline' }
      ]}
    ],
    init(st) {
      st.trueN = 70 + Math.floor(Math.random() * 55); // 70..124
      st.fishes = Array.from({ length: st.trueN }, () => ({
        x: 70 + Math.random() * 440, y: 80 + Math.random() * 310,
        vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 60, marked: false, caught: false
      }));
      st.M = 0; st.lastN = 0; st.lastm = 0; st.ests = []; st.revealed = false;
    },
    action(id, st) {
      if (id === 'newPond') { this.init(st); return; }
      if (id === 'mark') {
        st.fishes.forEach(f => { f.marked = false; f.caught = false; });
        const idx = [...Array(st.trueN).keys()].sort(() => Math.random() - 0.5).slice(0, 20);
        idx.forEach(i => st.fishes[i].marked = true);
        st.M = 20; st.ests = [];
      } else if (id === 'recap' && st.M > 0) {
        st.fishes.forEach(f => f.caught = false);
        const idx = [...Array(st.trueN).keys()].sort(() => Math.random() - 0.5).slice(0, 25);
        let m = 0;
        idx.forEach(i => { st.fishes[i].caught = true; if (st.fishes[i].marked) m++; });
        st.lastN = 25; st.lastm = m;
        if (m > 0) st.ests.push(Math.round((st.M * 25) / m));
      } else if (id === 'reveal') {
        st.revealed = true;
      }
    },
    update(dt, st) {
      st.fishes.forEach(f => {
        f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.x < 55 || f.x > 525) f.vx *= -1;
        if (f.y < 75 || f.y > 400) f.vy *= -1;
      });
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      // Pond
      HLP.rrect(c, 42, 62, 495, 350, 24, 'rgba(14,165,233,0.2)', '#38bdf8', 2.5);
      st.fishes.forEach(f => {
        c.fillStyle = f.marked ? '#fb7185' : '#38bdf8';
        c.beginPath(); c.ellipse(f.x, f.y, 7, 4, 0, 0, Math.PI * 2); c.fill();
        if (f.caught) { c.strokeStyle = '#facc15'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, 10, 0, Math.PI * 2); c.stroke(); }
      });
      HLP.text(c, '🔴 紅魚＝初捕標記魚 ｜ 🟡 黃圈＝本次再捕抽樣魚', 290, 42, { size: 13, bold: true, align: 'center', color: '#fde047' });
      // Right calculation panel
      const avg = st.ests.length ? Math.round(st.ests.reduce((a, b) => a + b, 0) / st.ests.length) : 0;
      HLP.rrect(c, 558, 62, 305, 350, 16, 'rgba(15,23,42,0.92)', '#4ade80', 1.8);
      HLP.text(c, '🧮 抓放法即時推算看板', 710, 96, { size: 16, bold: true, align: 'center', color: '#86efac' });
      HLP.text(c, `初捕標記 M = ${st.M} 隻`, 580, 140, { size: 14, color: '#fda4af' });
      HLP.text(c, `本次再捕 n = ${st.lastN} 隻（帶標 m = ${st.lastm}）`, 580, 174, { size: 14, color: '#7dd3fc' });
      HLP.text(c, st.lastm > 0 ? `單次估算 = (${st.M}×${st.lastN})÷${st.lastm} = ${Math.round(st.M * st.lastN / st.lastm)} 隻` : '請依序點擊 1️⃣標記 → 2️⃣再捕！', 580, 214, { size: 14, bold: true, color: '#fde047' });
      HLP.text(c, `累積 ${st.ests.length} 次平均估算：${avg || '--'} 隻`, 580, 260, { size: 15, bold: true, color: '#4ade80' });
      HLP.text(c, st.revealed ? `🎯 神秘魚池真實總數：${st.trueN} 隻！` : '🎯 真實總數：???（點揭曉查看）', 580, 315, { size: 15, bold: true, color: '#c084fc' });
      HLP.text(c, '💡 樣區法才適用不動植物（如野花）！', 580, 370, { size: 12, color: '#94a3b8' });
    },
    readouts(st) {
      const avg = st.ests.length ? Math.round(st.ests.reduce((a, b) => a + b, 0) / st.ests.length) : 0;
      return [
        { label: '已抽樣次數', value: st.ests.length + ' 次', color: '#38bdf8' },
        { label: '平均估算總數 N', value: avg ? avg + ' 隻' : '待抽樣', color: '#4ade80' },
        { label: '池塘真實總數', value: st.revealed ? st.trueN + ' 隻' : '隱藏中', color: '#facc15' }
      ];
    }
  };

  // #16 eco-levels: 個體→族群→群集→生態系(含非生物因子)→生物圈
  E['eco-levels'] = {
    principle: '族群＝同時間同地點「同種」生物；群集＝所有「不同種」生物；生態系＝群集 ＋ 非生物環境因子（水/光/土/溫）！',
    formula: '個體 → 族群(單一物種) → 群集(所有生物) → 生態系(生物＋非生物！) → 生物圈(海平面上下各10km)',
    missions: [
      '拖曳「生態階層縮放 1→5」，確認從第 3 階「群集」升級到第 4 階「生態系」多了哪些非生物因子！'
    ],
    controls: [
      { id: 'tier', label: '生態階層縮放（1 個體 → 5 生物圈）', type: 'range', min: 1, max: 5, step: 1, value: 4 }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const t = p.tier;
      const rings = [
        { r: 205, col: '#818cf8', l: '5. 生物圈（海平面上下各 10 km）' },
        { r: 165, col: '#38bdf8', l: '4. 生態系（群集 ＋ 陽光・水・土壤・空氣）' },
        { r: 125, col: '#4ade80', l: '3. 群集（池塘所有不同種生物：魚・蛙・蓮花）' },
        { r: 85,  col: '#facc15', l: '2. 族群（同一池塘全部的「青蛙」同種！）' },
        { r: 44,  col: '#fb7185', l: '1. 個體（一隻青蛙）' }
      ];
      rings.forEach((rg, i) => {
        const tierNum = 5 - i;
        const active = tierNum === t;
        c.fillStyle = active ? 'rgba(56,189,248,0.24)' : 'rgba(15,23,42,0.5)';
        c.strokeStyle = active ? '#facc15' : rg.col; c.lineWidth = active ? 4 : 1.8;
        c.beginPath(); c.arc(265, 235, rg.r, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      HLP.text(c, '🐸', 265, 235, { size: 24, align: 'center' });
      rings.forEach((rg, i) => {
        const tierNum = 5 - i, active = tierNum === t;
        const y = 78 + i * 74;
        HLP.rrect(c, 500, y, 365, 58, 12, active ? 'rgba(56,189,248,0.22)' : 'rgba(15,23,42,0.85)', active ? '#facc15' : rg.col, active ? 3 : 1.4);
        HLP.text(c, rg.l, 518, y + 29, { size: 13, bold: true, color: active ? '#fde047' : '#e2e8f0' });
      });
    },
    readouts(st, p) {
      const names = ['', '個體', '族群（同種）', '群集（多物種）', '生態系（生物+非生物）', '生物圈'];
      return [
        { label: '目前生態階層', value: names[p.tier], color: '#facc15' },
        { label: '是否包含非生物因子', value: p.tier >= 4 ? '✅ 包含（陽光水空氣土）' : '❌ 僅含生物', color: '#38bdf8' },
        { label: '易考陷阱', value: '一條溪的「所有魚」＝群集！', color: '#fb7185' }
      ];
    }
  };

  // #21 eco-inter: 掠食震盪・競爭排斥・互利共生・寄生動態族群曲線
  E['eco-inter'] = {
    principle: '掠食呈現「獵物先升先降、掠食者滯後跟隨」之交替震盪；競爭可能導致弱勢淘汰；互利共生兩者同升雙贏！',
    formula: '掠食(＋/－) ｜ 競爭(－/－) ｜ 互利共生(＋/＋，小丑魚海葵・地衣) ｜ 片利共生(＋/0) ｜ 寄生(＋/－)',
    missions: [
      '切換「🐺 掠食（狼與兔）」、「⚔️ 競爭排斥」、「🤝 互利共生」，觀察兩種生物的族群數量曲線形狀差異！'
    ],
    controls: [
      { id: 'rel', label: '選擇生物交互關係', type: 'select', value: 'pred', options: [
        { v: 'pred', t: '🐺 掠食：狼(＋) 與 兔(－) 滯後震盪曲線' },
        { v: 'comp', t: '⚔️ 競爭：兩種草履蟲搶食（競爭排斥，－/－）' },
        { v: 'mut',  t: '🤝 互利共生：根瘤菌與豆科植物（雙贏，＋/＋）' }
      ]}
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const box = HLP.plotBox(c, 55, 72, 790, 325, '📈 雙族群數量隨時間演變動態曲線（綠線：物種 A ｜ 紅線：物種 B）', '時間（世代）', '族群數量');
      const plot = (fn, col) => {
        c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath();
        for (let i = 0; i <= 100; i++) {
          const t = i / 15 + st.t * 0.45;
          const v = Math.max(0.05, Math.min(0.95, fn(i / 100, t)));
          const px = box.gx + (i / 100) * box.gw, py = box.gy + box.gh - v * box.gh;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      };
      if (p.rel === 'pred') {
        plot((x, t) => 0.55 + Math.sin(t * 1.4) * 0.32, '#4ade80'); // Prey leads!
        plot((x, t) => 0.42 + Math.sin(t * 1.4 - 1.1) * 0.28, '#fb7185'); // Predator lags!
        HLP.badge(c, '🐺 掠食特徵：綠線(兔子/獵物)先達到高峰，紅線(狼/掠食者)永遠「滯後」跟隨上升！', 110, 36, 'rgba(56,189,248,0.22)', '#7dd3fc');
      } else if (p.rel === 'comp') {
        plot((x) => 0.2 + 0.68 / (1 + Math.exp(-(x - 0.35) * 9)), '#4ade80');
        plot((x) => 0.35 * Math.exp(-x * 2.5) + 0.05, '#fb7185');
        HLP.badge(c, '⚔️ 競爭排斥：生態棲位重疊時，優勢物種(綠)勝出，劣勢物種(紅)數量暴跌被淘汰！', 110, 36, 'rgba(251,113,133,0.22)', '#fda4af');
      } else {
        plot((x) => 0.25 + 0.6 * (1 - Math.exp(-x * 4)), '#4ade80');
        plot((x) => 0.2 + 0.58 * (1 - Math.exp(-x * 3.8)), '#fb7185');
        HLP.badge(c, '🤝 互利共生（＋/＋）：兩者互助資源倍增，族群同時成長雙贏（例：根瘤菌固氮＋豆科供糖）！', 95, 36, 'rgba(74,222,128,0.22)', '#86efac');
      }
    },
    readouts(st, p) {
      const m = { pred: ['＋ / －', '獵物先升、掠食者滯後'], comp: ['－ / －', '搶奪相同資源（排斥）'], mut: ['＋ / ＋', '雙方受益同升雙贏'] }[p.rel];
      return [
        { label: '雙方利害記號', value: m[0], color: '#facc15' },
        { label: '曲線核心特徵', value: m[1], color: '#4ade80' },
        { label: '經典代表', value: p.rel === 'pred' ? '狼與兔' : p.rel === 'comp' ? '雙草履蟲' : '地衣 / 小丑魚海葵', color: '#38bdf8' }
      ];
    }
  };

  // #17 foodweb: 互動食物網連鎖衝擊模擬器（移除任一物種看連鎖效應！）
  E['foodweb'] = {
    principle: '食物網中物種彼此牽連（箭頭永遠指「能量流向：被吃 → 吃者」）；網越複雜，生態系越穩定不易崩潰！',
    formula: '箭頭方向：草 → 兔 → 蛇 → 老鷹（絕不可畫反！）｜ 移除掠食者 ➔ 獵物先暴增後因缺草震盪',
    missions: [
      '點「❌ 移除所有蛇類」，觀察兔子／田鼠與老鷹族群數量如何出現連鎖反應！',
      '點「❌ 移除生產者（草原枯萎）」，驗證為何整張食物網會全面崩盤！'
    ],
    controls: [
      { id: 'fwAct', label: '生態干擾測試', type: 'buttons', items: [
        { id: 'noSnake', label: '❌ 濫捕移除「蛇」', cls: 'btn-amber' },
        { id: 'noHawk',  label: '❌ 消失「老鷹」', cls: 'btn-purple' },
        { id: 'noGrass', label: '🏜️ 「草原」乾旱枯萎', cls: 'btn-rose' },
        { id: 'normal',  label: '🌿 恢復平衡食物網', cls: 'btn-green' }
      ]}
    ],
    init(st) { st.pop = { grass: 100, rabbit: 100, mouse: 100, snake: 100, hawk: 100 }; st.msg = '穩定平衡食物網（箭頭指向能量流向：被吃者 → 吃者！）'; },
    action(id, st) {
      if (id === 'normal')  { st.pop = { grass: 100, rabbit: 100, mouse: 100, snake: 100, hawk: 100 }; st.msg = '🌿 恢復穩定動態平衡！'; }
      if (id === 'noSnake') { st.pop = { grass: 65,  rabbit: 135, mouse: 165, snake: 0,   hawk: 70  }; st.msg = '⚠️ 蛇消失 ➔ 田鼠暴增吃光青草，老鷹因少了一項食物來源而略減！'; }
      if (id === 'noHawk')  { st.pop = { grass: 70,  rabbit: 145, mouse: 110, snake: 155, hawk: 0   }; st.msg = '⚠️ 頂級老鷹消失 ➔ 蛇與兔皆大增，草原負荷飆高！'; }
      if (id === 'noGrass') { st.pop = { grass: 10,  rabbit: 15,  mouse: 15,  snake: 12,  hawk: 10  }; st.msg = '💥 生產者（草）崩潰 ➔ 失去太陽能總源頭，全網所有消費者連鎖銳減！'; }
    },
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c);
      const pos = {
        grass:  { x: 450, y: 365, l: '🌿 草原(生產者)' },
        rabbit: { x: 255, y: 245, l: '🐇 野兔(初級)' },
        mouse:  { x: 645, y: 245, l: '🐁 田鼠(初級)' },
        snake:  { x: 610, y: 125, l: '🐍 青蛇(次級)' },
        hawk:   { x: 290, y: 105, l: '🦅 老鷹(頂級)' }
      };
      const edges = [['grass', 'rabbit'], ['grass', 'mouse'], ['rabbit', 'hawk'], ['mouse', 'snake'], ['mouse', 'hawk'], ['snake', 'hawk']];
      edges.forEach(([a, b]) => HLP.arrow(c, pos[a].x, pos[a].y - 18, pos[b].x, pos[b].y + 22, 'rgba(56,189,248,0.65)', 3));
      Object.entries(pos).forEach(([k, v]) => {
        const val = st.pop[k];
        const col = val === 0 ? '#64748b' : val > 120 ? '#facc15' : val < 75 ? '#fb7185' : '#4ade80';
        HLP.rrect(c, v.x - 86, v.y - 26, 172, 54, 14, 'rgba(15,23,42,0.92)', col, 2.5);
        HLP.text(c, v.l, v.x, v.y - 7, { size: 13, bold: true, align: 'center', color: '#fff' });
        HLP.text(c, `族群量：${val}%`, v.x, v.y + 13, { size: 12, bold: true, align: 'center', color: col });
      });
      HLP.badge(c, st.msg, 55, 34, 'rgba(250,204,21,0.2)', '#fde047');
    },
    readouts(st) {
      return [
        { label: '箭頭意義（必考）', value: '能量流向（被吃→吃者）', color: '#38bdf8' },
        { label: '鼠 / 蛇族群量', value: `${st.pop.mouse}% / ${st.pop.snake}%`, color: '#facc15' },
        { label: '草 / 老鷹族群量', value: `${st.pop.grass}% / ${st.pop.hawk}%`, color: '#4ade80' }
      ];
    }
  };

  // #18 energy-cycle: 10% 能量塔遞減計算機 × 碳循環（能量單向不循環 vs 物質循環）
  E['energy-cycle'] = {
    principle: '能量「單向流動不循環」（每上一階只留約 10%，90% 呼吸散熱）；物質（碳/氮）靠生產者與分解者「永續循環」！',
    formula: '生產者 100% → 初級 10% → 次級 1% → 三級 0.1% ｜ 食物鏈通常不超過 4～5 階層！',
    missions: [
      '調整太陽輸入生產者的總能量，觀察每一階為何只剩 10%、高達 90% 以熱能散失！',
      '對比右方「♻️ 碳循環」：光合作用吸收 CO₂，呼吸作用與燃燒化石燃料釋放 CO₂！'
    ],
    controls: [
      { id: 'solar', label: '☀️ 生產者固定之太陽總能量', type: 'range', min: 1000, max: 50000, step: 1000, value: 10000, unit: ' kcal' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      // Left: 10% Energy Pyramid
      const lvls = [
        { n: '四階・三級消費者 (老鷹)', e: p.solar * 0.001, w: 120, col: '#fb7185' },
        { n: '三階・次級消費者 (青蛇)', e: p.solar * 0.01,  w: 205, col: '#fb923c' },
        { n: '二階・初級消費者 (野兔)', e: p.solar * 0.1,   w: 295, col: '#facc15' },
        { n: '一階・生產者 (綠色草原)', e: p.solar,         w: 390, col: '#4ade80' }
      ];
      HLP.text(c, '🔺 10% 能量塔（單向流動・90% 散熱！）', 240, 48, { size: 15, bold: true, align: 'center', color: '#fde047' });
      lvls.forEach((lv, i) => {
        const y = 85 + i * 82;
        HLP.rrect(c, 240 - lv.w / 2, y, lv.w, 68, 10, 'rgba(15,23,42,0.9)', lv.col, 2.5);
        HLP.text(c, lv.n, 240, y + 23, { size: 12, bold: true, align: 'center', color: lv.col });
        HLP.text(c, `${lv.e.toLocaleString()} kcal`, 240, y + 46, { size: 14, bold: true, align: 'center', color: '#fff' });
        if (i > 0) HLP.text(c, '🔥 90%散熱', 240 + lv.w / 2 + 12, y + 10, { size: 11, bold: true, color: '#fda4af' });
      });

      // Right: Carbon Cycle loop
      HLP.rrect(c, 505, 55, 360, 355, 16, 'rgba(15,23,42,0.9)', '#38bdf8', 1.8);
      HLP.text(c, '♻️ 碳元素物質循環（可重複利用！）', 685, 88, { size: 15, bold: true, align: 'center', color: '#7dd3fc' });
      const ang = st.t * 1.1;
      c.strokeStyle = 'rgba(56,189,248,0.45)'; c.lineWidth = 4;
      c.beginPath(); c.arc(685, 240, 102, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#4ade80'; c.beginPath(); c.arc(685 + Math.cos(ang) * 102, 240 + Math.sin(ang) * 102, 8, 0, Math.PI * 2); c.fill();
      HLP.badge(c, '☁️ 大氣 CO₂', 636, 134, 'rgba(56,189,248,0.28)', '#bae6fd');
      HLP.badge(c, '🌿 植物光合吸收', 515, 240, 'rgba(74,222,128,0.28)', '#86efac');
      HLP.badge(c, '🦁 動物呼吸釋出', 725, 240, 'rgba(251,146,60,0.28)', '#fdba74');
      HLP.badge(c, '🍄 分解者歸還環境', 610, 348, 'rgba(192,132,252,0.28)', '#e9d5ff');
    },
    readouts(st, p) {
      return [
        { label: '生產者能量 (100%)', value: p.solar.toLocaleString() + ' kcal', color: '#4ade80' },
        { label: '頂級老鷹 (0.1%)', value: (p.solar * 0.001).toLocaleString() + ' kcal', color: '#fb7185' },
        { label: '能量 vs 物質', value: '能量單向不循環｜物質永續循環', color: '#38bdf8' }
      ];
    }
  };

  // #35 eco-types: 溫度 × 雨量 全球陸域生態系配對儀
  E['eco-types'] = {
    principle: '陸域生態系由「年均溫」與「年降雨量」決定（森林＞草原＞沙漠）；水域以鹽度與 200m 透光區劃分！',
    formula: '雨量 > 750mm 森林 ｜ 250~750mm 草原 ｜ < 250mm 沙漠 ｜ 河口紅樹林(彈塗魚/招潮蟹)生產力極高！',
    missions: [
      '拖曳「🌡️ 年均溫」與「🌧️ 年降雨量」探索 6 大陸域生態系（熱帶雨林、草原、沙漠、溫帶林、針葉林、凍原）！'
    ],
    controls: [
      { id: 'temp', label: '🌡️ 年平均氣溫', type: 'range', min: -10, max: 30, step: 2, value: 26, unit: ' °C' },
      { id: 'rain', label: '🌧️ 年平均降雨量', type: 'range', min: 50, max: 2500, step: 50, value: 2100, unit: ' mm' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const getBiome = (t, r) => {
        if (t < 0) return { n: '❄️ 凍原生態系', col: '#bae6fd', desc: '永凍土・無高大喬木・苔蘚地衣與馴鹿北極狐' };
        if (r < 250) return { n: '🏜️ 沙漠生態系', col: '#facc15', desc: '雨量 < 250mm・仙人掌針葉儲水・日夜溫差劇烈' };
        if (r < 750) return { n: '🦓 草原生態系', col: '#a3e635', desc: '雨量 250~750mm・草本為主・大型奔跑草食動物' };
        if (t < 10) return { n: '🌲 寒帶針葉林', col: '#2dd4bf', desc: '針葉樹(松柏)耐寒・林相單純・冬季漫長' };
        if (t < 22) return { n: '🍂 溫帶落葉林', col: '#fb923c', desc: '四季分明・闊葉樹秋季落葉減少冬季散水' };
        return { n: '🌴 熱帶雨林生態系', col: '#4ade80', desc: '高溫多雨・地球生物多樣性最高・樹冠層分層繁茂！' };
      };
      const bm = getBiome(p.temp, p.rain);
      const box = HLP.plotBox(c, 48, 65, 455, 335, '🌍 氣候座標定位圖（拖曳溫度與雨量滑桿！）', '年均溫 (°C)', '年雨量 (mm)');
      // Plot biome regions softly
      HLP.rrect(c, box.gx, box.gy + box.gh - 35, box.gw, 35, 0, 'rgba(250,204,21,0.18)');
      HLP.rrect(c, box.gx, box.gy + box.gh - 100, box.gw, 65, 0, 'rgba(163,230,53,0.14)');
      HLP.rrect(c, box.gx, box.gy, box.gw, box.gh - 100, 0, 'rgba(74,222,128,0.14)');
      const px = box.gx + ((p.temp + 10) / 40) * box.gw;
      const py = box.gy + box.gh - (p.rain / 2600) * box.gh;
      c.fillStyle = '#fb7185'; c.beginPath(); c.arc(px, py, 9, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();

      HLP.rrect(c, 530, 65, 330, 335, 16, 'rgba(15,23,42,0.92)', bm.col, 2.2);
      HLP.text(c, bm.n, 695, 125, { size: 22, bold: true, align: 'center', color: bm.col });
      HLP.text(c, `氣候：${p.temp}°C ｜ 年雨量 ${p.rain} mm`, 695, 172, { size: 14, bold: true, align: 'center', color: '#7dd3fc' });
      HLP.text(c, bm.desc.slice(0, 17), 695, 232, { size: 14, align: 'center', color: '#f8fafc' });
      HLP.text(c, bm.desc.slice(17), 695, 264, { size: 14, align: 'center', color: '#fde047' });
      HLP.text(c, '🌊 海洋透光區深度約 0～200 公尺（藻類主產區）', 695, 345, { size: 12, align: 'center', color: '#94a3b8' });
    },
    readouts(st, p) {
      const n = p.temp < 0 ? '凍原' : p.rain < 250 ? '沙漠' : p.rain < 750 ? '草原' : p.temp < 10 ? '針葉林' : p.temp < 22 ? '溫帶林' : '熱帶雨林';
      return [
        { label: '判定陸域生態系', value: n, color: '#4ade80' },
        { label: '決定兩大主因子', value: '溫度 ＋ 降雨量', color: '#38bdf8' },
        { label: '最高多樣性陸域', value: '熱帶雨林', color: '#facc15' }
      ];
    }
  };

  // #36 biodiversity: 外來入侵種 & 棲地廊道對生物多樣性衝擊模擬
  E['biodiversity'] = {
    principle: '生物多樣性分三層次：遺傳(基因)多樣性、物種多樣性、生態系多樣性；最大威脅為「棲地破壞」與「外來入侵種」！',
    formula: '外來入侵種（福壽螺・布袋蓮・綠鬣蜥・小花蔓澤蘭）：缺乏天敵 ➔ 搶食排擠原生種！',
    missions: [
      '拉高「🦎 外來入侵種投放」觀察本土物種多樣性如何崩跌！',
      '開啟「🌉 生態廊道與保育區」並移除外來種，觀察原生棲地復育回升！'
    ],
    controls: [
      { id: 'invade', label: '🦎 外來入侵種壓力（福壽螺／綠鬣蜥）', type: 'range', min: 0, max: 100, step: 10, value: 60, unit: ' %' },
      { id: 'corridor', label: '🌉 建置生態廊道（修復棲地破碎化！）', type: 'toggle', value: false }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const health = Math.max(12, Math.min(100, Math.round(92 - p.invade * 0.65 + (p.corridor ? 18 : -10))));
      // Habitat islands + optional wildlife corridor bridge
      HLP.rrect(c, 55, 85, 195, 295, 18, 'rgba(20,83,45,0.45)', '#4ade80', 2);
      HLP.rrect(c, 330, 85, 195, 295, 18, 'rgba(20,83,45,0.45)', '#4ade80', 2);
      // Highway cutting through!
      c.fillStyle = '#334155'; c.fillRect(256, 85, 68, 295);
      HLP.text(c, '道路切割', 290, 125, { size: 12, bold: true, align: 'center', color: '#cbd5e1' });
      if (p.corridor) {
        HLP.rrect(c, 240, 210, 100, 48, 8, '#16a34a', '#fde047', 2.5);
        HLP.text(c, '🌉 生態廊道', 290, 234, { size: 12, bold: true, align: 'center', color: '#fff' });
      }
      // Native vs Invasive dots
      const nNative = Math.round(health * 0.2), nInv = Math.round(p.invade * 0.16);
      for (let i = 0; i < nNative; i++) {
        const x = (i % 2 ? 90 : 365) + (i * 23) % 130, y = 135 + (i * 37) % 210;
        c.fillStyle = '#4ade80'; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
      }
      for (let i = 0; i < nInv; i++) {
        const x = (i % 2 ? 100 : 375) + (i * 31) % 120, y = 145 + (i * 29) % 200;
        c.fillStyle = '#fb7185'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill();
      }
      HLP.rrect(c, 560, 85, 300, 295, 16, 'rgba(15,23,42,0.92)', health > 65 ? '#4ade80' : '#fb7185', 2);
      HLP.text(c, '🐼 生物多樣性健康指數', 710, 125, { size: 16, bold: true, align: 'center', color: '#fde047' });
      HLP.text(c, health + ' 分', 710, 190, { size: 46, bold: true, align: 'center', color: health > 65 ? '#4ade80' : '#fb7185' });
      HLP.text(c, '🟢 綠點＝原生種 ｜ 🔴 紅點＝外來入侵種', 710, 255, { size: 12, align: 'center', color: '#cbd5e1' });
      HLP.text(c, p.corridor ? '✅ 廊道促進基因交流、提升遺傳多樣性！' : '⚠️ 道路阻斷造成近親繁殖、棲地破碎！', 710, 315, { size: 12, bold: true, align: 'center', color: p.corridor ? '#86efac' : '#fda4af' });
    },
    readouts(st, p) {
      const h = Math.max(12, Math.min(100, Math.round(92 - p.invade * 0.65 + (p.corridor ? 18 : -10))));
      return [
        { label: '多樣性健康指數', value: h + ' / 100', color: h > 65 ? '#4ade80' : '#fb7185' },
        { label: '棲地連通性', value: p.corridor ? '已建生態廊道' : '道路破碎化', color: '#38bdf8' },
        { label: '多樣性三層次', value: '遺傳・物種・生態系', color: '#facc15' }
      ];
    }
  };

  // #22 biomagnify: 生物放大作用（DDT/汞重金屬上寬下窄毒素倒塔 vs 能量正塔）
  E['biomagnify'] = {
    principle: '不易分解、脂溶性的重金屬(汞/鉛)或農藥(DDT)隨食物鏈逐級濃縮累積，越高級消費者體內毒素濃度越高（倒金字塔！）',
    formula: '能量塔：上窄下寬（越上越少 10%） ｜ 生物放大毒素塔：上寬下窄（越上濃數萬倍！）',
    missions: [
      '把水域微量汞濃度從 0.001 ppm 調到 0.01 ppm，觀察頂級掠食者（魚鷹／人類）體內毒素竟飆破百萬倍致死線！'
    ],
    controls: [
      { id: 'ppm', label: '☠️ 海洋微量重金屬（汞 Hg）濃度', type: 'range', min: 1, max: 10, step: 1, value: 4, unit: ' ×0.001 ppm' }
    ],
    draw(c, W, H, st, p, HLP) {
      HLP.clear(c); HLP.grid(c, 40);
      const base = p.ppm * 0.001;
      const lvls = [
        { n: '🦅 頂級消費者（魚鷹／大型鮪魚）', val: base * 10000, w: 420, col: '#ef4444' },
        { n: '🐟 次級消費者（中型魚類）',      val: base * 1000,  w: 315, col: '#fb923c' },
        { n: '🦐 初級消費者（小魚小蝦）',      val: base * 100,   w: 225, col: '#facc15' },
        { n: '🦠 生產者（浮游藻類）',          val: base * 10,    w: 150, col: '#4ade80' }
      ];
      HLP.text(c, '☠️ 生物放大作用：毒素倒金字塔（上寬下窄！）', 300, 46, { size: 16, bold: true, align: 'center', color: '#fda4af' });
      lvls.forEach((lv, i) => {
        const y = 80 + i * 84;
        HLP.rrect(c, 300 - lv.w / 2, y, lv.w, 68, 10, 'rgba(15,23,42,0.92)', lv.col, 2.5);
        HLP.text(c, lv.n, 300, y + 22, { size: 13, bold: true, align: 'center', color: lv.col });
        HLP.text(c, `體內毒素：${lv.val.toFixed(2)} ppm（×${Math.pow(10, 4 - i).toLocaleString()}倍）`, 300, y + 46, { size: 13, bold: true, align: 'center', color: '#fff' });
      });
      HLP.rrect(c, 555, 80, 310, 320, 16, 'rgba(15,23,42,0.92)', '#fb7185', 2);
      HLP.text(c, '⚠️ 食安與生態警訊', 710, 120, { size: 16, bold: true, align: 'center', color: '#fda4af' });
      HLP.text(c, `海水微量：${base.toFixed(3)} ppm`, 710, 166, { size: 14, align: 'center', color: '#7dd3fc' });
      HLP.text(c, `頂級魚鷹：${(base * 10000).toFixed(1)} ppm`, 710, 206, { size: 18, bold: true, align: 'center', color: '#ef4444' });
      HLP.text(c, '關鍵條件：', 580, 255, { size: 13, bold: true, color: '#fde047' });
      HLP.text(c, '• 脂溶性・不易代謝排出體外', 580, 285, { size: 13, color: '#e2e8f0' });
      HLP.text(c, '• 吃大型深海掠食魚風險最高！', 580, 315, { size: 13, color: '#fda4af' });
      HLP.text(c, '• 日本水俁病（甲基汞中毒）實例', 580, 348, { size: 12, color: '#94a3b8' });
    },
    readouts(st, p) {
      const top = (p.ppm * 10).toFixed(1);
      return [
        { label: '海水基礎濃度', value: (p.ppm * 0.001).toFixed(3) + ' ppm', color: '#38bdf8' },
        { label: '頂級消費者體內', value: top + ' ppm（放大10,000倍）', color: '#ef4444' },
        { label: '毒素塔形狀', value: '上寬下窄（倒金字塔）', color: '#facc15' }
      ];
    }
  };

})(window.SIM_ENGINES);
