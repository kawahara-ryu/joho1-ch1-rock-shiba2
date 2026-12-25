/**
 * ロック柴2 〜8大知財とデザインボスの謎〜 (main.js)
 */
const sound = new LegoSoundEngine();
let playerLife = 14, ecans = 3, activeWeapon = 'buster';
let currentBossIdx = 0, bossHp = 14, bossQIdx = 0;
let eyeDx = 0, eyeDy = 0;
let gaugeTimer = null, readyTimer = null, isAttacking = false;
let pwGrid = new Array(25).fill(false);

const BOSSES = [
    {
        id: 0, name: '特許マン', sprite: 'tako', weapon: 'パテント弾', weakTo: '整列グリッド', dir: [-1, -1], defeated: false, topic: '高度な発明・20年',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#22D3EE"/><text x="180" y="34" fill="#FDE047" font-size="12" text-anchor="middle">特許権：審査あり／出願から原則20年</text></svg>`,
        qs: [
            { q: '新しく高度な技術的アイデア（発明）を保護する産業財産権は？', opts: ['特許権', '商標権', '著作権'], ans: 0, hint: 'システムやプログラムの発明も対象！' },
            { q: '特許権の存続期間は原則として出願から何年？', opts: ['20年', '10年', '死後70年'], ans: 0, hint: '意匠25年・実用新案10年と区別しよう！' },
        ]
    },
    {
        id: 1, name: '実用新案マン', sprite: 'chikuwa', weapon: '考案ビーム', weakTo: 'パテント弾', dir: [0, -1], defeated: false, topic: '物品の形状・無審査',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#F472B6"/><text x="180" y="34" fill="#F9A8D4" font-size="12" text-anchor="middle">実用新案権：物品の形状・構造／10年</text></svg>`,
        qs: [
            { q: '小発明（物品の形状・構造・組合せ）を保護する権利は？', opts: ['実用新案権', '商標権', '肖像権'], ans: 0, hint: '方式審査のみで登録が早いよ！' },
            { q: '実用新案権の存続期間は出願から何年？', opts: ['10年', '20年', '25年'], ans: 0, hint: '特許20年の半分！' },
        ]
    },
    {
        id: 2, name: '意匠マン', sprite: 'banana', weapon: 'デザイン盾', weakTo: '考案ビーム', dir: [1, -1], defeated: false, topic: '外観デザイン・25年',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#22D3EE"/><text x="180" y="34" fill="#67E8F9" font-size="12" text-anchor="middle">意匠権：物品・画像デザイン／25年</text></svg>`,
        qs: [
            { q: 'スタンプ台の見た目やGUIアイコンなど「デザイン」を守る権利は？', opts: ['意匠権', '特許権', '実用新案権'], ans: 0, hint: '美感・見た目を守る権利！' },
            { q: '現在の意匠権の存続期間は出願から最長何年？', opts: ['25年', '10年', '5年'], ans: 0, hint: '産業財産権の中で更新なしの最長！' },
        ]
    },
    {
        id: 3, name: '商標マン', sprite: 'onigiri', weapon: '更新10年波', weakTo: 'デザイン盾', dir: [-1, 0], defeated: false, topic: 'ロゴ・10年更新可',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#FDE047"/><text x="180" y="34" fill="#FDE047" font-size="12" text-anchor="middle">商標権：10年ごとに何度でも更新可</text></svg>`,
        qs: [
            { q: '商品やサービスのロゴマーク・名称を守る権利は？', opts: ['商標権', '意匠権', '著作権'], ans: 0, hint: 'ブランド識別を守るよ！' },
            { q: '2025第1回共テ模試型：商標登録された市販装置を普通に買う・使うのは商標権侵害？', opts: ['侵害に当たらない', '必ず侵害になる', '毎回許可がいる'], ans: 0, hint: '無断で同じロゴを商品に付けて売るのが侵害！' },
        ]
    },
    {
        id: 4, name: '著作権マン', sprite: 'penguin', weapon: '無方式光線', weakTo: '更新10年波', dir: [1, 0], defeated: false, topic: '無方式・死後70年',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#22D3EE"/><text x="180" y="34" fill="#86EFAC" font-size="12" text-anchor="middle">著作権：出願不要（創作時に自動発生）</text></svg>`,
        qs: [
            { q: '著作権が発生するタイミングとして正しいものは？', opts: ['創作した瞬間に自動発生', '特許庁へ出願して登録', 'SNSへ投稿した瞬間'], ans: 0, hint: '無方式主義というよ！' },
            { q: '個人の著作物の原則的な保護期間は？', opts: ['死後70年', '出願から20年', '10年更新'], ans: 0, hint: '産業財産権とここが超違う！' },
        ]
    },
    {
        id: 5, name: '引用マン', sprite: 'ham', weapon: '出所明示斬', weakTo: '無方式光線', dir: [-1, 1], defeated: false, topic: '主従・区分・出所',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="10" width="300" height="38" rx="6" fill="#3B0764" stroke="#F472B6"/><text x="180" y="34" fill="#FBCFE8" font-size="12" text-anchor="middle">適法な引用：主従関係＋区分＋出所明示</text></svg>`,
        qs: [
            { q: '他人の文章を適法に引用するときに必須な関係は？', opts: ['自分の文が主・引用が従', '引用が主・自分のが従', '出所は書かなくてよい'], ans: 0, hint: '「」などで明確に区別して出典を書こう！' },
            { q: '非営利の文化祭Webサイトなら、他人の写真を無断転載してよい？', opts: ['ダメ（公衆送信権侵害）', '非営利ならOK', '学生ならOK'], ans: 0, hint: 'Web公開は不特定多数への送信だよ！' },
        ]
    },
    {
        id: 6, name: '色覚UDマン', sprite: 'wolf', weapon: '明度コントラスト', weakTo: '出所明示斬', dir: [0, 1], defeated: false, topic: '色＋形＋明度差',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><circle cx="110" cy="29" r="12" fill="#EF4444"/><rect x="170" y="17" width="24" height="24" fill="#22D3EE"/><polygon points="250,17 264,41 236,41" fill="#FACC15"/></svg>`,
        qs: [
            { q: 'カラーユニバーサルデザイン（CUD）で最も重要な工夫は？', opts: ['色だけでなく形や文字も併用', '赤と緑だけで区別する', '文字のコントラストを下げる'], ans: 0, hint: '色覚特性が違っても全員が読める設計！' },
            { q: '折れ線グラフをUD化するときに有効な工夫は？', opts: ['実線/破線や●▲記号を併用', '全部同じ細い灰色線', '凡例を削除する'], ans: 0, hint: '線種とマーカーで一発判別！' },
        ]
    },
    {
        id: 7, name: '4原則マン', sprite: 'cat', weapon: '整列グリッド', weakTo: '明度コントラスト', dir: [1, 1], defeated: false, topic: '近接・整列・反復・対比',
        svg: `<svg viewBox="0 0 360 58" width="100%" style="max-width:360px;"><rect x="30" y="12" width="68" height="34" rx="4" fill="#EC4899"/><text x="64" y="34" fill="#FFF" font-size="11" text-anchor="middle">近接</text><rect x="108" y="12" width="68" height="34" rx="4" fill="#06B6D4"/><text x="142" y="34" fill="#000" font-size="11" text-anchor="middle">整列</text><rect x="186" y="12" width="68" height="34" rx="4" fill="#FACC15"/><text x="220" y="34" fill="#000" font-size="11" text-anchor="middle">反復</text><rect x="264" y="12" width="68" height="34" rx="4" fill="#A855F7"/><text x="298" y="34" fill="#FFF" font-size="11" text-anchor="middle">対比</text></svg>`,
        qs: [
            { q: '関連する情報を近くにグループ化する原則は？', opts: ['近接', '対比', '反復'], ans: 0, hint: '情報のまとまりがひと目で分かる！' },
            { q: '見出しと本文でサイズや太さに差をつけて視線を誘導する原則は？', opts: ['対比（コントラスト）', '整列', '非対称'], ans: 0, hint: 'メリハリで重要度が伝わる！' },
        ]
    },
];

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function restartApp() { sound.playClick(); showScreen('screen-title'); renderSelectGrid(); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (sound && btn) sound.toggleMute(btn, 'main'); }
function showTab(tab) {
    sound.playClick(); showScreen('screen-play');
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`pane-${tab}`)?.classList.add('active');
    if (tab === 'password') renderPassword();
}
function updateHud() {
    const defCnt = BOSSES.filter(b => b.defeated).length;
    document.getElementById('rm-life') && (document.getElementById('rm-life').textContent = `${playerLife}/14`);
    document.getElementById('rm-ecan') && (document.getElementById('rm-ecan').textContent = String(ecans));
    document.getElementById('rm-boss-cnt') && (document.getElementById('rm-boss-cnt').textContent = `${defCnt}/8`);
    document.getElementById('rm-weapon') && (document.getElementById('rm-weapon').textContent = activeWeapon === 'buster' ? '柴バスター' : activeWeapon);
    document.getElementById('btn-ecan') && (document.getElementById('btn-ecan').textContent = `🥫 E缶を使う（残${ecans}）`);
    document.getElementById('clear-boss') && (document.getElementById('clear-boss').textContent = `${defCnt}/8`);
    document.getElementById('clear-ecan') && (document.getElementById('clear-ecan').textContent = String(ecans));
}
function drawRmCenter() {
    const cv = document.getElementById('rm-center-cv'); if (!cv) return;
    const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
    if (window.LegoPixelWorld) window.LegoPixelWorld.drawSprite(ctx, 'shiba', 10, 10, 3.8, 0, { mood: 'doya' });
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(28, 30, 8, 8); ctx.fillRect(46, 30, 8, 8);
    ctx.fillStyle = '#000000'; ctx.fillRect(30 + eyeDx * 2, 32 + eyeDy * 2, 4, 4); ctx.fillRect(48 + eyeDx * 2, 32 + eyeDy * 2, 4, 4);
}
function renderSelectGrid() {
    const wrap = document.getElementById('boss-select-grid'); if (!wrap) return;
    const order = [0, 1, 2, 3, -1, 4, 5, 6, 7];
    wrap.innerHTML = order.map(idx => {
        if (idx === -1) return `<div class="rm-center"><canvas id="rm-center-cv" width="80" height="80"></canvas><span>ロック柴</span></div>`;
        const b = BOSSES[idx];
        return `<button type="button" class="rm-slot ${b.defeated ? 'defeated' : ''}" data-bidx="${idx}" onclick="openBoss(${idx})">
            <canvas width="32" height="32" data-sp="${b.sprite}"></canvas><span>${b.name}${b.defeated ? ' ★' : ''}</span><small>${b.defeated ? '撃破済' : b.topic}</small>
        </button>`;
    }).join('');
    if (window.LegoPixelWorld) wrap.querySelectorAll('canvas[data-sp]').forEach(cv => window.LegoPixelWorld.drawSprite(cv.getContext('2d'), cv.dataset.sp, 0, 0, 2, 0, { mood: 'kyomu' }));
    wrap.querySelectorAll('.rm-slot').forEach(btn => {
        const b = BOSSES[Number(btn.dataset.bidx)];
        btn.addEventListener('mouseenter', () => {
            eyeDx = b.dir[0]; eyeDy = b.dir[1]; drawRmCenter();
            document.getElementById('select-mutter') && (document.getElementById('select-mutter').innerHTML = `<strong>${b.name}：</strong>弱点は「<code>${b.weakTo}</code>」！撃破で武器「<code>${b.weapon}</code>」GETワン！`);
        });
    });
    drawRmCenter();
}
function renderVBar(id, val) {
    const el = document.getElementById(id); if (!el) return;
    el.innerHTML = Array.from({ length: 14 }, (_, i) => `<div class="vg-seg ${i < val ? '' : 'off'}"></div>`).join('');
}
function openBoss(idx) {
    clearInterval(gaugeTimer); clearTimeout(readyTimer); isAttacking = false;
    currentBossIdx = idx; bossHp = 14; bossQIdx = 0;
    showTab('battle'); renderBattle();
    const readyEl = document.getElementById('bat-ready');
    if (readyEl) {
        readyEl.classList.remove('show');
        void readyEl.offsetWidth;
        readyEl.classList.add('show');
        readyTimer = setTimeout(() => readyEl.classList.remove('show'), 460);
    }
    let cur = 0;
    renderVBar('vg-boss', 0);
    gaugeTimer = setInterval(() => {
        cur++;
        renderVBar('vg-boss', cur);
        if (sound && sound.playTone) sound.playTone(580 + cur * 32, 0.035, 'square', 0.05);
        if (cur >= 14) { clearInterval(gaugeTimer); gaugeTimer = null; }
    }, 25);
}
function equipWeapon(w) { activeWeapon = w; sound.playClick(); updateHud(); renderBattle(); }
function renderWeaponBar() {
    const b = BOSSES[currentBossIdx], bar = document.getElementById('weapon-bar'); if (!bar) return;
    const owned = ['buster', ...BOSSES.filter(x => x.defeated).map(x => x.weapon)];
    bar.innerHTML = owned.map(w => {
        const label = w === 'buster' ? '柴バスター' : w, isWeak = w === b.weakTo;
        return `<button type="button" class="wpn-btn ${activeWeapon === w ? 'active' : ''} ${isWeak ? 'weak' : ''}" onclick="equipWeapon('${w}')">${label}${isWeak ? ' ★弱点!' : ''}</button>`;
    }).join('');
}
function renderBattle() {
    const b = BOSSES[currentBossIdx];
    document.getElementById('bat-boss-name') && (document.getElementById('bat-boss-name').textContent = `VS ${b.name}`);
    document.getElementById('bat-weak-info') && (document.getElementById('bat-weak-info').textContent = activeWeapon === b.weakTo ? '★弱点命中(2倍!)' : `弱点: ${b.weakTo}`);
    renderWeaponBar(); renderVBar('vg-player', playerLife); renderVBar('vg-boss', bossHp);
    if (window.LegoPixelWorld) {
        const pc = document.getElementById('bat-p-cv'), bc = document.getElementById('bat-b-cv');
        if (pc) { pc.getContext('2d').clearRect(0, 0, 56, 56); window.LegoPixelWorld.drawSprite(pc.getContext('2d'), 'shiba', 4, 4, 3, 0, { mood: 'doya' }); }
        if (bc) { bc.getContext('2d').clearRect(0, 0, 56, 56); window.LegoPixelWorld.drawSprite(bc.getContext('2d'), b.sprite, 4, 4, 3, 0, { mood: bossHp <= 0 ? 'sleep' : 'kyomu' }); }
    }
    document.getElementById('bat-svg') && (document.getElementById('bat-svg').innerHTML = b.svg);
    const qBox = document.getElementById('bat-q-box'); if (!qBox) return;
    if (bossHp <= 0) { qBox.innerHTML = `<strong style="color:#86EFAC;">🎉 ${b.name} 撃破！！武器「${b.weapon}」獲得！</strong>`; return; }
    const qObj = b.qs[bossQIdx % b.qs.length];
    qBox.innerHTML = `<div><strong>${qObj.q}</strong></div><div class="bat-opts">${qObj.opts.map((o, i) => `<button type="button" class="opt-btn" onclick="attackBoss(${i}, ${qObj.ans}, this)">${o}</button>`).join('')}</div>`;
    updateHud();
}
function attackBoss(pick, ans, btn) {
    const b = BOSSES[currentBossIdx], msg = document.getElementById('bat-msg');
    if (pick === ans) {
        if (isAttacking || bossHp <= 0) return;
        isAttacking = true;
        clearInterval(gaugeTimer); gaugeTimer = null;
        const prevHp = bossHp;
        const dmg = activeWeapon === b.weakTo ? 14 : 7;
        bossHp = Math.max(0, bossHp - dmg);
        const beamEl = document.getElementById('bat-beam'), bossCv = document.getElementById('bat-b-cv');
        if (beamEl) { beamEl.classList.remove('fire'); void beamEl.offsetWidth; beamEl.classList.add('fire'); }
        if (bossCv) { bossCv.classList.remove('boss-hit'); void bossCv.offsetWidth; bossCv.classList.add('boss-hit'); }
        sound.playSuccess();
        let shownHp = prevHp, step = 0;
        renderVBar('vg-boss', shownHp);
        gaugeTimer = setInterval(() => {
            shownHp--; step++;
            renderVBar('vg-boss', Math.max(0, shownHp));
            if (sound && sound.playTone) sound.playTone(420 - step * 16, 0.035, 'square', 0.05);
            if (shownHp <= bossHp) {
                clearInterval(gaugeTimer); gaugeTimer = null;
                isAttacking = false;
                if (bossHp <= 0) {
                    const first = !b.defeated; b.defeated = true;
                    updateHud(); renderBattle(); refreshCastleGuideBtns();
                    if (first) {
                        document.getElementById('wg-text') && (document.getElementById('wg-text').innerHTML = `武器 <strong>「${b.weapon}」</strong> を手に入れたワン！<br>Dr.パクリ城の弱点スキャンも解放ワン！`);
                        document.getElementById('wg-banner') && (document.getElementById('wg-banner').style.display = 'flex');
                    }
                } else {
                    bossQIdx++; if (msg) msg.textContent = `💥 命中！${dmg}ダメージ！あと1発ワン！`; renderBattle();
                }
            }
        }, 36);
    } else {
        playerLife = Math.max(2, playerLife - 2); sound.playAlert(); btn.classList.add('wrong');
        if (msg) msg.textContent = '痛いワン！E缶で回復＆誤答カットできるワン！';
        renderVBar('vg-player', playerLife); updateHud();
    }
}
function useEcan() {
    if (ecans <= 0) { sound.playAlert(); return; }
    ecans--; playerLife = 14;
    const qObj = BOSSES[currentBossIdx].qs[bossQIdx % BOSSES[currentBossIdx].qs.length];
    const wrongBtn = Array.from(document.querySelectorAll('#bat-q-box .opt-btn')).find((el, i) => i !== qObj.ans);
    if (wrongBtn) wrongBtn.classList.add('cut');
    sound.playSuccess();
    document.getElementById('bat-msg') && (document.getElementById('bat-msg').textContent = `🥫 E缶全回復＋ヒント：「${qObj.hint}」`);
    renderVBar('vg-player', playerLife); updateHud();
}
function closeWeaponGet() { document.getElementById('wg-banner').style.display = 'none'; restartApp(); }
function setRowParity(rowIdx, bits4) {
    const base = rowIdx * 5;
    let ones = 0;
    for (let c = 0; c < 4; c++) { pwGrid[base + c] = Boolean(bits4[c]); if (pwGrid[base + c]) ones++; }
    pwGrid[base + 4] = (ones % 2) === 1;
}
function syncPwFromState() {
    const defCnt = BOSSES.filter(b => b.defeated).length;
    setRowParity(0, [BOSSES[0].defeated, BOSSES[1].defeated, BOSSES[2].defeated, BOSSES[3].defeated]);
    setRowParity(1, [BOSSES[4].defeated, BOSSES[5].defeated, BOSSES[6].defeated, BOSSES[7].defeated]);
    setRowParity(2, [Boolean(defCnt & 8), Boolean(defCnt & 4), Boolean(defCnt & 2), Boolean(defCnt & 1)]);
    setRowParity(3, [Boolean(ecans & 8), Boolean(ecans & 4), Boolean(ecans & 2), Boolean(ecans & 1)]);
    setRowParity(4, [false, false, false, false]);
}
function renderPassword(fromCurrent = true) {
    const wrap = document.getElementById('pw-grid'); if (!wrap) return;
    if (fromCurrent) syncPwFromState();
    const bits = BOSSES.map((_, i) => pwGrid[i < 4 ? i : i + 1] ? '1' : '0').join('');
    wrap.innerHTML = Array.from({ length: 25 }, (_, i) => {
        const row = String.fromCharCode(65 + Math.floor(i / 5)), col = (i % 5) + 1;
        return `<button type="button" class="pw-cell ${pwGrid[i] ? 'on' : ''} ${col === 5 ? 'parity' : ''}" data-pidx="${i}" onclick="togglePwCell(${i})">${row}${col}${col === 5 ? '(P)' : ''}<div class="pw-dot"></div></button>`;
    }).join('');
    document.getElementById('pw-summary') && (document.getElementById('pw-summary').textContent = `現在撃破 ${BOSSES.filter(b => b.defeated).length}/8 体（入力8bit: ${bits}）`);
    document.getElementById('weak-chart') && (document.getElementById('weak-chart').innerHTML = '<strong>弱点ループ：</strong>' + BOSSES.map(b => `${b.name} ← ${b.weakTo}`).join(' ／ '));
}
function togglePwCell(i) {
    pwGrid[i] = !pwGrid[i]; sound.playClick(); renderPassword(false);
    const st = document.getElementById('pw-status');
    if (st) { st.className = 'pw-status'; st.textContent = '編集中…「🔑 パスワード復元」で偶数パリティ検算するワン！'; }
}
function clearPwGrid() {
    pwGrid.fill(false); sound.playClick(); renderPassword(false);
    const st = document.getElementById('pw-status');
    if (st) { st.className = 'pw-status'; st.textContent = '全セルをクリアしたワン！赤丸を入れて復元できるワン！'; }
}
function applyPassword() {
    const st = document.getElementById('pw-status');
    for (let r = 0; r < 5; r++) {
        let cnt = 0;
        for (let c = 0; c < 5; c++) if (pwGrid[r * 5 + c]) cnt++;
        if (cnt % 2 !== 0) {
            sound.playAlert();
            if (st) { st.className = 'pw-status err'; st.textContent = `❌ PASSWORD ERROR：行${String.fromCharCode(65 + r)}の赤丸が${cnt}個（奇数）！偶数パリティ違反ワン！`; }
            return;
        }
    }
    for (let i = 0; i < 4; i++) BOSSES[i].defeated = Boolean(pwGrid[i]);
    for (let i = 0; i < 4; i++) BOSSES[4 + i].defeated = Boolean(pwGrid[5 + i]);
    const defCnt = BOSSES.filter(b => b.defeated).length;
    updateHud(); renderSelectGrid(); refreshCastleGuideBtns();
    sound.playSuccess();
    if (st) { st.className = 'pw-status ok'; st.textContent = `✅ PASSWORD OK！全5行パリティ正常・撃破 ${defCnt}/8 体を復元したワン！`; }
    renderPassword(false);
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：知財＆デザイン', soundEngine: sound,
    tabs: [
        { label: '1. 産業財産権4種', html: '<p>特許(発明/20年) ・実用新案(形状/10年・無審査) ・意匠(外観/25年) ・商標(ロゴ/10年更新可)。すべて出願登録制！</p>' },
        { label: '2. 著作権＆引用＆CC', html: '<p>著作権=無方式主義・死後70年。引用=主従・区分・出所明示。CC：BY(表示)/NC(非営利)/ND(改変禁)/SA(継承)。</p>' },
        { label: '3. UD＆4原則', html: '<p>色覚UD=色＋形＋線種＋明度差。4原則=近接・整列・反復・対比。</p>' },
    ]
});

const quizDataRaw = [
    {
        title: 'Q1. 産業財産権の保護対象（2025第1回共テ模試型）',
        conceptCard: {"img": "./card_ip_4rights.jpg", "title": "🐧 1コマ図解：出願で並ぶ産業財産権 vs コタツ自動発生の著作権", "caption": "特許・意匠・商標は窓口で登録が必要！著作権はコタツで描いた瞬間に自動発生する無方式主義だよ。"},
        text: '図の4分類のうち、「これまでになかった高度なシステム・技術の発明」を保護する権利はどれか。',
        guideHint: '表1の「これまでにない高度な仕組み・発明」の行を見て、登録が必要な産業財産権から選ぼう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表1：知的財産権4分類の比較（産業財産権 × 著作権）</div>
        <table class="mock-tbl">
            <thead><tr><th>分類</th><th>守る対象の例</th><th>登録の要否</th><th>主な名称</th></tr></thead>
            <tbody>
                <tr><td><strong>技術</strong></td><td>これまでにない高度な仕組み・発明</td><td>出願・登録が必要</td><td class="q-blank" data-reveal="特許権">［ ？ ］</td></tr>
                <tr><td><strong>外観</strong></td><td>物品の形・模様・画面デザイン</td><td>出願・登録が必要</td><td>意匠権</td></tr>
                <tr><td><strong>識別</strong></td><td>商品名・企業のロゴマーク</td><td>出願・登録が必要</td><td>商標権</td></tr>
                <tr><td><strong>表現</strong></td><td>小説・イラスト・音楽・プログラム</td><td>無方式（自動発生）</td><td>著作権</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['特許権（新規高度な発明）', '意匠権（物品や画面外観）', '商標権（商品ロゴマーク）', '著作権（創作時自動発生）'],
        ans: 0, exp: '高度な技術的発明は特許権です（外観=意匠、ロゴ=商標、表現=著作権）。',
        elimReasons: {
            '意匠権（物品や画面外観）': '図の「外観」デザインを守る権利であり、技術的な発明は対象外です。',
            '商標権（商品ロゴマーク）': '商品やサービスを識別する「ロゴ・名称」が保護対象です。',
            '著作権（創作時自動発生）': '文芸・絵画などの「表現」を守り、アイデアそのものは対象外です。'
        }
    },
    {
        title: 'Q2. 権利の発生方式と存続期間',
        text: '図の比較表において、権利の性質として正しい記述はどれか。',
        guideHint: '表2で「発生方式」と「存続期間」「更新の可否」を4つの選択肢と1つずつ突き合わせてみよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表2：権利の発生方式と存続期間の比較</div>
        <table class="mock-tbl">
            <thead><tr><th>権利</th><th>発生方式</th><th>存続期間（原則）</th><th>更新</th></tr></thead>
            <tbody>
                <tr><td><strong>特許権</strong></td><td>出願・審査・登録</td><td>出願から20年</td><td>不可</td></tr>
                <tr><td><strong>意匠権</strong></td><td>出願・審査・登録</td><td>出願から25年</td><td>不可</td></tr>
                <tr><td><strong>商標権</strong></td><td>出願・審査・登録</td><td>登録から10年</td><td class="q-blank" data-reveal="更新可（半永久）">［ ？ ］</td></tr>
                <tr><td><strong>著作権</strong></td><td>無方式（創作時）</td><td>著作者の死後70年</td><td>不要</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['著作権は登録制で死後50年', '商標権は10年更新で継続可', '商標権は無方式で自動発生', '特許権は何度でも更新可能'],
        ans: 1, exp: '商標権は10年ごとの更新手続きで半永久的に継続できます。著作権は原則死後70年です。',
        elimReasons: {
            '著作権は登録制で死後50年': '図のとおり無方式主義であり、原則の保護期間も50年ではありません。',
            '商標権は無方式で自動発生': '産業財産権に分類されるため、出願と登録が必要です。',
            '特許権は何度でも更新可能': '特許権には原則の存続期間上限があり、更新で延ばせません。'
        }
    },
    {
        title: 'Q3. 適法な引用の要件チェック',
        text: '図のチェック項目を踏まえ、他人の文章を適法に引用する条件として正しいものはどれか。',
        guideHint: '「①主従」「②明確区分」「③出所明示」のどれか1つでも欠けていたり逆転している選択肢を外そう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図3：適法な「引用」成立チェックリスト</div>
        <div class="mock-vis-dual">
            <div class="mock-tbl-box">
                <div class="mock-tbl-head">必須要件チェック</div>
                <table class="mock-tbl">
                    <thead><tr><th>項目</th><th>内容</th></tr></thead>
                    <tbody>
                        <tr><td>① <strong>主従関係</strong></td><td>自分の表現＝主 ／ 引用＝従</td></tr>
                        <tr><td>② <strong>明確区分</strong></td><td>カギ括弧や枠線で明確に区別</td></tr>
                        <tr><td>③ <strong>出所明示</strong></td><td>著者名・書名・URL等を明記</td></tr>
                    </tbody>
                </table>
            </div>
            <div class="mock-vis-svg-box">
                <svg viewBox="0 0 320 120" role="img" aria-label="引用の主従バランス図">
                    <rect x="0" y="0" width="320" height="120" rx="6" fill="#0B152B"/>
                    <rect x="20" y="24" width="190" height="58" rx="6" fill="#064E3B" stroke="#34D399" stroke-width="2"/>
                    <text x="115" y="50" fill="#DCFCE7" font-size="12" font-weight="bold" text-anchor="middle">自分の考察（主）</text>
                    <text x="115" y="68" fill="#86EFAC" font-size="10" text-anchor="middle">全体の大部分を占める</text>
                    <rect x="220" y="34" width="80" height="48" rx="6" fill="#1E3A8A" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 2"/>
                    <text x="260" y="56" fill="#E0F2FE" font-size="10.5" font-weight="bold" text-anchor="middle">「引用」</text>
                    <text x="260" y="72" fill="#93C5FD" font-size="9.5" text-anchor="middle">従・出典明記</text>
                    <text x="160" y="106" fill="#FEF08A" font-size="10" font-weight="bold" text-anchor="middle">※ 営利・非営利に関わらず要件を満たす必要あり</text>
                </svg>
            </div>
        </div>
    </div>`,
        opts: ['出所を省略しても適法になる', '引用が主で自分のが従でよい', '主従・区分・出所明示が必要', '非営利なら無断丸写しも適法'],
        ans: 2, exp: '自分の表現が主・引用が従の関係、明確な区別、出所明示などが適法な引用の必須要件です。',
        elimReasons: {
            '出所を省略しても適法になる': '図の③と正面から矛盾しており、出典の明記は必須です。',
            '引用が主で自分のが従でよい': '主従関係が逆転しており、適法な引用とは認められません。',
            '非営利なら無断丸写しも適法': '営利・非営利にかかわらず、引用の要件を満たさない転載はNGです。'
        }
    },
    {
        title: 'Q4. CCライセンス記号の読み取り',
        text: '図のアイコン組合せ <code>BY - NC - ND</code> が示す利用条件として正しいものはどれか。',
        guideHint: '表4で今回付いている「BY・NC・ND」と、付いていない「SA（継承）」の区別を確認しよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表4：CCライセンス 4記号の意味一覧</div>
        <div class="mock-vis-svg-box" style="margin-bottom:8px;">
            <svg viewBox="0 0 560 76" role="img" aria-label="CCライセンスBY-NC-ND表示">
                <rect x="0" y="0" width="560" height="76" rx="6" fill="#0B152B"/>
                <rect x="34" y="14" width="136" height="48" rx="24" fill="#1E293B" stroke="#22D3EE" stroke-width="2.5"/>
                <text x="102" y="44" fill="#22D3EE" font-size="19" font-weight="bold" text-anchor="middle">BY</text>
                <rect x="212" y="14" width="136" height="48" rx="24" fill="#1E293B" stroke="#F472B6" stroke-width="2.5"/>
                <text x="280" y="44" fill="#F472B6" font-size="19" font-weight="bold" text-anchor="middle">NC</text>
                <rect x="390" y="14" width="136" height="48" rx="24" fill="#1E293B" stroke="#FDE047" stroke-width="2.5"/>
                <text x="458" y="44" fill="#FDE047" font-size="19" font-weight="bold" text-anchor="middle">ND</text>
            </svg>
        </div>
        <table class="mock-tbl">
            <thead><tr><th>記号</th><th>英語由来</th><th>意味のヒント</th><th>今回あり？</th></tr></thead>
            <tbody>
                <tr><td><strong>BY</strong></td><td>Attribution</td><td>著作者クレジットの扱い</td><td class="ok-mark">あり ○</td></tr>
                <tr><td><strong>NC</strong></td><td>NonCommercial</td><td>営利目的の利用の扱い</td><td class="ok-mark">あり ○</td></tr>
                <tr><td><strong>ND</strong></td><td>NoDerivatives</td><td>作品の加工・改変の扱い</td><td class="ok-mark">あり ○</td></tr>
                <tr><td><strong>SA</strong></td><td>ShareAlike</td><td>同一条件での継承</td><td class="ng-mark">なし ×</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['商用利用OKで改変も自由', '表示・非営利・改変禁止のみ', '表示不要で継承だけが必要', '改変OKだが同じ条件で継承'],
        ans: 1, exp: 'BY=クレジット表示、NC=非営利、ND=改変禁止です（SAが継承）。',
        elimReasons: {
            '商用利用OKで改変も自由': 'NCは非営利、NDは改変禁止を表すため両方に反します。',
            '表示不要で継承だけが必要': '図にはBYがあり表示が必須、かつSA（継承）は含まれません。',
            '改変OKだが同じ条件で継承': '図にND（改変禁止）があり、継承を表すSAはありません。'
        }
    },
    {
        title: 'Q5. カラーユニバーサルデザイン（CUD）',
        text: '図のように多様な色覚特性の利用者にも見やすいグラフ設計として最も適切なものはどれか。',
        guideHint: '図5の改善後のように「色＋何」を併用すると白黒印刷や多様な色覚でも区別しやすくなるかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図5：色だけに頼らないグラフ設計（改善前 vs 改善後）</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 128" role="img" aria-label="カラーUD折れ線グラフ改善比較">
                <rect x="0" y="0" width="560" height="128" rx="6" fill="#0B152B"/>
                <rect x="18" y="16" width="246" height="96" rx="7" fill="#1E1B24" stroke="#EF4444" stroke-dasharray="4 3"/>
                <text x="141" y="34" fill="#FCA5A5" font-size="11" font-weight="bold" text-anchor="middle">✕ 改善前（赤・緑の実線のみ）</text>
                <line x1="40" y1="60" x2="242" y2="54" stroke="#DC2626" stroke-width="3"/>
                <line x1="40" y1="84" x2="242" y2="74" stroke="#16A34A" stroke-width="3"/>
                <text x="141" y="102" fill="#94A3B8" font-size="9.5" text-anchor="middle">色覚特性によっては同じ色に見え判別困難</text>
                <rect x="296" y="16" width="246" height="96" rx="7" fill="#0C1F20" stroke="#34D399" stroke-width="1.8"/>
                <text x="419" y="34" fill="#86EFAC" font-size="11" font-weight="bold" text-anchor="middle">○ 改善後（線種・形・ラベル併用）</text>
                <line x1="318" y1="60" x2="478" y2="52" stroke="#38BDF8" stroke-width="3"/>
                <circle cx="398" cy="56" r="5" fill="#38BDF8"/>
                <text x="490" y="56" fill="#E0F2FE" font-size="10" font-weight="bold">系列A</text>
                <line x1="318" y1="84" x2="478" y2="76" stroke="#F472B6" stroke-width="3" stroke-dasharray="7 4"/>
                <rect x="393" y="75" width="10" height="10" fill="#F472B6"/>
                <text x="490" y="80" fill="#FCE7F3" font-size="10" font-weight="bold">系列B</text>
                <text x="419" y="102" fill="#A7F3D0" font-size="9.5" text-anchor="middle">白黒印刷でも誰でも確実に識別可能！</text>
            </svg>
        </div>
    </div>`,
        opts: ['赤と緑の色差だけで区別', 'グラフの凡例をすべて省く', '色と形や線種も使い分ける', '背景と文字の明度差を弱く'],
        ans: 2, exp: '色だけでなく形・線種・ラベル・明度差を併用することで誰でも確実に識別できます。',
        elimReasons: {
            '赤と緑の色差だけで区別': '赤緑の色覚特性を持つ人が判別できなくなる代表的不適切例です。',
            'グラフの凡例をすべて省く': '何の系列か分からなくなり、情報伝達のUDに反します。',
            '背景と文字の明度差を弱く': '明度差が小さいとコントラスト不足で全体的に読みにくくなります。'
        }
    },
    {
        title: 'Q6. デザインの4原則（情報整理）',
        text: '図のレイアウトのように、同じグループの要素をまとめて端を揃える工夫として適切なものはどれか。',
        guideHint: '「同じ仲間は近づけ、見えない基準線で端を揃える」原則に当てはまる選択肢を選ぼう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図6：デザインの4原則（近接・整列・反復・対比）と配置例</div>
        <div class="mock-vis-dual">
            <div class="mock-vis-svg-box">
                <svg viewBox="0 0 320 124" role="img" aria-label="近接と整列による情報整理図">
                    <rect x="0" y="0" width="320" height="124" rx="6" fill="#0B152B"/>
                    <line x1="28" y1="16" x2="28" y2="108" stroke="#F472B6" stroke-width="2" stroke-dasharray="4 3"/>
                    <rect x="34" y="18" width="118" height="36" rx="5" fill="#1E293B" stroke="#22D3EE" stroke-width="1.6"/>
                    <rect x="44" y="25" width="76" height="8" rx="2" fill="#FDE047"/>
                    <rect x="44" y="38" width="96" height="7" rx="2" fill="#CBD5E1"/>
                    <rect x="34" y="68" width="118" height="36" rx="5" fill="#1E293B" stroke="#22D3EE" stroke-width="1.6"/>
                    <rect x="44" y="75" width="76" height="8" rx="2" fill="#FDE047"/>
                    <rect x="44" y="88" width="96" height="7" rx="2" fill="#CBD5E1"/>
                    <text x="166" y="40" fill="#7DD3FC" font-size="10.5" font-weight="bold">← グループA</text>
                    <text x="166" y="90" fill="#7DD3FC" font-size="10.5" font-weight="bold">← グループB</text>
                    <text x="234" y="62" fill="#F9A8D4" font-size="9.5" text-anchor="middle">左端ラインを</text>
                    <text x="234" y="75" fill="#F9A8D4" font-size="9.5" text-anchor="middle">一直線に統一</text>
                </svg>
            </div>
            <div class="mock-tbl-box">
                <div class="mock-tbl-head">デザイン4原則まとめ</div>
                <table class="mock-tbl">
                    <tbody>
                        <tr><th>近接</th><td>関連項目をまとめて離す</td></tr>
                        <tr><th>整列</th><td>見えない軸で端を揃える</td></tr>
                        <tr><th>反復</th><td>見出しや書式を統一する</td></tr>
                        <tr><th>対比</th><td>重要度で強弱をつける</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>`,
        opts: ['全要素をバラバラに離す', '見出しも本文も同じ大きさ', '文字の開始位置をずらす', '関連項目は近づけ整列する'],
        ans: 3, exp: '関連する情報を近づける（近接）＋端を揃える（整列）ことで視認性が劇的に上がります。',
        elimReasons: {
            '全要素をバラバラに離す': '情報のまとまりが消え、近接の原則と逆の配置になります。',
            '見出しも本文も同じ大きさ': '重要度のメリハリがなくなり、対比の原則に反します。',
            '文字の開始位置をずらす': '視線の流れが乱れるため、整列の原則と逆の設計です。'
        }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    const slots = LegoUI.buildBalancedSlots(quizDataRaw.length, 4);
    quizData = quizDataRaw.map((q, idx) => {
        const ansText = q.opts[q.ans], dist = q.opts.filter((_, i) => i !== q.ans);
        const slot = slots[idx] % 4, newOpts = []; let di = 0;
        for (let s = 0; s < 4; s++) newOpts.push(s === slot ? ansText : dist[di++]);
        return { ...q, opts: newOpts, ans: slot };
    });
}
function getGuideBtnLabel() {
    const defCnt = BOSSES.filter(b => b.defeated).length;
    return defCnt > 0 ? `🔫 弱点スキャン（武器${defCnt}種で2択カット＆絞込理由）` : '💡 絞込ガイド（1択カット＆絞込理由）';
}
function refreshCastleGuideBtns() {
    const defCnt = BOSSES.filter(b => b.defeated).length;
    const label = getGuideBtnLabel();
    document.querySelectorAll('.quiz-guide-btn').forEach(btn => {
        btn.textContent = label;
        btn.classList.toggle('weapon-ready', defCnt > 0);
    });
}
function runQuizGuide(qi) {
    const q = quizData[qi]; if (!q) return;
    const defCnt = BOSSES.filter(b => b.defeated).length;
    const wrongs = q.opts.map((_, idx) => idx).filter(idx => idx !== q.ans).slice(0, defCnt > 0 ? 2 : 1);
    const lines = wrongs.map(oi => {
        const row = document.getElementById(`qrow-${qi}-${oi}`);
        if (row) { row.classList.add('elim'); row.querySelector('.quiz-elim-btn')?.classList.add('active'); }
        const optText = q.opts[oi];
        const reason = (q.elimReasons && q.elimReasons[optText]) || '図や定義と矛盾する選択肢です。';
        return `<div>✂️ <strong>${oi + 1}. ${optText}</strong> を除外：${reason}</div>`;
    });
    const box = document.getElementById(`qguide-${qi}`);
    if (box) {
        box.innerHTML = (defCnt > 0 ? `<strong>🔫 弱点スキャン発動（撃破武器${defCnt}種連動）：</strong>` : '<strong>💡 絞込ガイド：</strong>') + lines.join('');
        box.classList.add('show');
    }
    sound.playClick();
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    const defCnt = BOSSES.filter(b => b.defeated).length, gLabel = getGuideBtnLabel();
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="quiz-qtitle">${q.title}</div><div class="quiz-qtext">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <div class="quiz-guide-row">
            <button type="button" class="quiz-guide-btn ${defCnt > 0 ? 'weapon-ready' : ''}" data-qi="${qi}" onclick="runQuizGuide(${qi})">${gLabel}</button>
            <div class="quiz-guide-box" id="qguide-${qi}"></div>
        </div>
        <div class="quiz-opts">${q.opts.map((opt, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${opt}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    oi === q.ans ? sound.playSuccess() : sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ワン！</strong>' : '❌ <strong>不正解ワン！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
}
function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateHud();
    LegoUI.mountPasscodeBox('passcode-slot', '産業財産権と引用とUDの弱点武器でDrパクリ城を突破ワン', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 }, { icon: '👑', label: 'Dr.パクリ城制覇', earned: qCnt === 6 }]
    });
}

renderSelectGrid();
prepareQuiz();
renderQuiz();
updateHud();
