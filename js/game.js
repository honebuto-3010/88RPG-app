function getClearCount() {
    return Number(localStorage.getItem("clearCount")) || 0;
}

let endingMode = false;
let endingStep = 0;

let gameOverMode = false;
let gameOverStep = 0;

let typingInterval;
let isTyping = false;
let isMoving = false;
let clearModalOpen = false;

/* ===================================
   GAME STATE（新ルール：HP30・マス管理）
=================================== */
const gameState = {
    currentStep: 0,      // 0〜261（札所番号 = Math.floor(currentStep / 3) + 1）
    currentTemple: 1,    // 1〜88
    hp: 60,
    maxHp: 60,
    stamps: 1,
    turn: 0,
    lastDice: 0,
    eventLog: "四国遍路の旅が始まりました\n🎲を押して出発しよう！",
    gameClear: false,
    usedQuizIds: [] // ★この1行を追加
};

const temples = [
    { name: "霊山寺", event: "遍路の旅が始まった。" },
    { name: "極楽寺", event: "静かな境内で一息ついた。旅の始まりをしみじみ感じよう。" },
    { name: "金泉寺", event: "納経を済ませた。まだまだ先は長い。" },
    { name: "大日寺", event: "山門をくぐった。おおきな門は壮大さを感じさせる。" },
    { name: "地蔵寺", event: "お地蔵さまに手を合わせた。心とからだの無事を祈る。" },
    { name: "安楽寺", event: "疲れが癒やされた" },
    { name: "十楽寺", event: "穏やかな時間を過ごした" },
    { name: "熊谷寺", event: "大きな山門に驚いた" },
    { name: "法輪寺", event: "巡礼の安全を祈願した" },
    { name: "切幡寺", event: "長い石段を登った" },
    { name: "藤井寺", event: "焼山寺への準備をした" },
    { name: "焼山寺", event: "険しい山道を越えた" },
    { name: "大日寺", event: "読経が響いていた" },
    { name: "常楽寺", event: "庭園を眺めた" },
    { name: "国分寺", event: "歴史を感じた" },
    { name: "観音寺", event: "観音さまに祈った" },
    { name: "井戸寺", event: "井戸の水に見入った" },
    { name: "恩山寺", event: "自然に囲まれた" },
    { name: "立江寺", event: "心を落ち着かせた" },
    { name: "鶴林寺", event: "深い森を歩いた" },
    { name: "太龍寺", event: "山岳霊場の雰囲気を感じた" },
    { name: "平等寺", event: "平穏な時間を過ごした" },
    { name: "薬王寺", event: "健康を祈願した" },
    { name: "最御崎寺", event: "岬から海を眺めた" },
    { name: "津照寺", event: "潮風を感じた" },
    { name: "金剛頂寺", event: "壮大な景色を眺めた" },
    { name: "神峯寺", event: "急な坂を登った" },
    { name: "大日寺", event: "静かに参拝した" },
    { name: "国分寺", event: "心が落ち着いた" },
    { name: "善楽寺", event: "鐘の音を聞いた" },
    { name: "竹林寺", event: "竹林を散策した" },
    { name: "禅師峰寺", event: "高台から景色を眺めた" },
    { name: "雪蹊寺", event: "境内をゆっくり歩いた" },
    { name: "種間寺", event: "旅の無事を願った" },
    { name: "清瀧寺", event: "清らかな空気を感じた" },
    { name: "青龍寺", event: "海を見渡した" },
    { name: "岩本寺", event: "巡礼者と出会った" },
    { name: "金剛福寺", event: "足摺岬に到着した" },
    { name: "延光寺", event: "旅の疲れを癒やした" },
    { name: "観自在寺", event: "愛媛に入った" },
    { name: "龍光寺", event: "境内を散策した" },
    { name: "佛木寺", event: "牛馬の守護に感謝した" },
    { name: "明石寺", event: "歴史ある伽藍を見学した" },
    { name: "大寶寺", event: "山深い寺に到着した" },
    { name: "岩屋寺", event: "断崖の絶景を見た" },
    { name: "浄瑠璃寺", event: "静寂に包まれた" },
    { name: "八坂寺", event: "のんびり過ごした" },
    { name: "西林寺", event: "参道を歩いた" },
    { name: "浄土寺", event: "納経を終えた" },
    { name: "繁多寺", event: "寺の歴史を学んだ" },
    { name: "石手寺", event: "遍路の賑わいを感じた" },
    { name: "太山寺", event: "古い建築を眺めた" },
    { name: "円明寺", event: "次の札所を目指した" },
    { name: "延命寺", event: "長寿を祈願した" },
    { name: "南光坊", event: "旅の無事を感謝した" },
    { name: "泰山寺", event: "境内で休憩した" },
    { name: "栄福寺", event: "巡礼を続けた" },
    { name: "仙遊寺", event: "山の静けさを感じた" },
    { name: "国分寺", event: "ひと息ついた" },
    { name: "横峰寺", event: "険しい山道を越えた" },
    { name: "香園寺", event: "参拝客で賑わっていた" },
    { name: "宝寿寺", event: "心を整えた" },
    { name: "吉祥寺", event: "旅の幸運を願った" },
    { name: "前神寺", event: "石鎚山を仰いだ" },
    { name: "三角寺", event: "四国中央市に入った" },
    { name: "雲辺寺", event: "雲の上の景色を眺めた" },
    { name: "大興寺", event: "境内を散策した" },
    { name: "神恵院", event: "観音寺と並んで参拝した" },
    { name: "観音寺", event: "旅の安全を祈った" },
    { name: "本山寺", event: "五重塔を眺めた" },
    { name: "弥谷寺", event: "長い石段に挑んだ" },
    { name: "曼荼羅寺", event: "静かな時間を過ごした" },
    { name: "出釈迦寺", event: "修行の歴史を感じた" },
    { name: "甲山寺", event: "心を落ち着けた" },
    { name: "善通寺", event: "弘法大師ゆかりの地を訪れた" },
    { name: "金倉寺", event: "参拝を終えた" },
    { name: "道隆寺", event: "鐘を眺めた" },
    { name: "郷照寺", event: "瀬戸内海を感じた" },
    { name: "天皇寺", event: "旅も終盤に入った" },
    { name: "國分寺", event: "落ち着いた境内を歩いた" },
    { name: "白峯寺", event: "山上から景色を眺めた" },
    { name: "根香寺", event: "自然の美しさを感じた" },
    { name: "一宮寺", event: "納経を済ませた" },
    { name: "屋島寺", event: "屋島の歴史に触れた" },
    { name: "八栗寺", event: "ケーブルカーを眺めた" },
    { name: "志度寺", event: "海辺の風を感じた" },
    { name: "長尾寺", event: "最後の力を振り絞った" },
    { name: "大窪寺", event: "結願！八十八ヶ所を巡り終えた" }
];

const ROAD_EVENTS = [
    "海風を感じながらお遍路道を歩いた。",
    "地元の人から「お気をつけて」と声をかけられた。",
    "道端のお地蔵さまに手を合わせた。",
    "山あいの静かな遍路道を進んだ。",
    "遍路マークの道しるべを見つけて安心した。",
    "木漏れ日の中を心地よく歩いた。"
];

function render() {
    const temple = temples[gameState.currentTemple - 1];
    const isOnTemple = (gameState.currentStep % 3 === 0);

    document.getElementById("temple-number").textContent =
        isOnTemple ? `第${gameState.currentTemple}番札所` : `第${gameState.currentTemple}番 → 第${Math.min(gameState.currentTemple + 1, 88)}番の道中`;

    document.getElementById("temple-name").textContent =
        isOnTemple ? temple.name : `遍路道（あと${3 - (gameState.currentStep % 3)}マスで次の札所）`;

    document.getElementById("event-log").textContent = gameState.eventLog;
    document.getElementById("turn").textContent = `${gameState.turn}日目`;
    document.getElementById("stamps").textContent = `御朱印 : ${gameState.stamps} / 88`;
    document.getElementById("hp").textContent = `体力 : ${gameState.hp} / ${gameState.maxHp}`;
    document.getElementById("clear-count").textContent = `結願回数 : ${getClearCount()}回`;

    let area = "";
    if (gameState.currentTemple <= 23) area = "徳島";
    else if (gameState.currentTemple <= 39) area = "高知";
    else if (gameState.currentTemple <= 65) area = "愛媛";
    else area = "香川";

    document.getElementById("area-name").textContent = `現在 : ${area}エリア`;

    const current = gameState.currentTemple;
    const awa = Math.min(current, 23);
    const tosa = current > 23 ? Math.min(current - 23, 16) : 0;
    const iyo = current > 39 ? Math.min(current - 39, 26) : 0;
    const sanuki = current > 65 ? Math.min(current - 65, 23) : 0;

    document.getElementById("awa-progress").textContent = `阿波 ${makeBar(awa, 23)} ${awa}/23`;
    document.getElementById("tosa-progress").textContent = `土佐 ${makeBar(tosa, 16)} ${tosa}/16`;
    document.getElementById("iyo-progress").textContent = `伊予 ${makeBar(iyo, 26)} ${iyo}/26`;
    document.getElementById("sanuki-progress").textContent = `讃岐 ${makeBar(sanuki, 23)} ${sanuki}/23`;

    document.getElementById("current-temple").textContent = `現在：${current}番札所`;
    document.getElementById("remaining-temples").textContent = `残り：${88 - current}札所`;
    document.getElementById("total-progress").textContent = `進捗：${Math.floor((current / 88) * 100)}%`;

    if (typeof renderShikokuMap === "function") {
        renderShikokuMap(gameState.currentStep);
    }
}

function makeBar(current, max) {
    const filled = Math.floor((current / max) * 10);
    return "█".repeat(filled) + "□".repeat(10 - filled);
}

function showEventModal(title = "巡礼の記録", message = "") {
    const modal = document.getElementById("event-modal");
    const titleEl = document.getElementById("event-modal-title");
    const logEl = document.getElementById("event-log");
    if (!modal || !logEl) return;

    if (titleEl) titleEl.textContent = title;
    logEl.textContent = message || gameState.eventLog;
    modal.style.display = "flex";
}

function closeEventModal() {
    const modal = document.getElementById("event-modal");
    if (modal && modal.style.display !== "none") {
        if (typeof playSE === "function") playSE("enter");
        modal.style.display = "none";
    }
}

document.getElementById("event-modal")?.addEventListener("click", closeEventModal);

function showDiceCutin(dice, callback) {
    const mapWindow = document.getElementById("main-map-window");
    if (!mapWindow) {
        callback();
        return;
    }

    const popup = document.createElement("div");
    popup.className = "dice-popup";
    popup.textContent = `🎲 ${dice}`;
    mapWindow.style.position = "relative";
    mapWindow.appendChild(popup);

    // 0.8秒間（800ms）出目を見せてから移動開始
    setTimeout(() => {
        popup.remove();
        callback();
    }, 800);
}

function rollDice() {
    if (gameState.gameClear || isMoving) return;

    closeEventModal();

    if (!window.gameBgmStarted) {
        playBGM("game");
        window.gameBgmStarted = true;
    }

    playSE("dice");

    const dice = Math.floor(Math.random() * 5) + 1;
    gameState.lastDice = dice;
    gameState.turn++;

    const previousTemple = gameState.currentTemple;
    isMoving = true;

    document.getElementById("roll-button").disabled = true;
    document.getElementById("omikuji-button").disabled = true;

    render();

    // 先にサイコロの出目を画面に表示してから、1歩ずつ移動を開始する
    showDiceCutin(dice, () => {
        let stepsRemaining = dice;

        const stepTimer = setInterval(() => {
            if (stepsRemaining > 0 && gameState.currentStep < TOTAL_MAP_STEPS - 1 && gameState.hp > 0) {
                gameState.currentStep++;
                gameState.currentTemple = Math.floor(gameState.currentStep / 3) + 1;
                gameState.stamps = gameState.currentTemple;
                gameState.hp = Math.max(0, gameState.hp - 1);

                if (typeof playSE === "function") {
                    playSE("message");
                }
                render();
                stepsRemaining--;
            } else {
                clearInterval(stepTimer);
                isMoving = false;
                finishMove(dice, previousTemple);
            }
        }, 240);
    });
}

function finishMove(dice, previousTemple) {
    // 1. 結願（88番到着）判定
    if (gameState.currentStep >= TOTAL_MAP_STEPS - 1) {
        gameState.currentStep = TOTAL_MAP_STEPS - 1;
        gameState.currentTemple = 88;
        gameState.stamps = 88;
        gameState.gameClear = true;

        playEndingEvent();
        showEndingModal();

        const clearCount = getClearCount() + 1;
        localStorage.setItem("clearCount", clearCount);

        gameState.eventLog = `🏆 結願！\n${gameState.turn}日で四国八十八ヶ所巡礼達成！`;
        document.getElementById("roll-button").disabled = true;
        document.getElementById("omikuji-button").disabled = true;
        render();
        return;
    }

    // 2. 体力0（力尽きた）判定
    if (gameState.hp <= 0 && !gameOverMode) {
        gameState.hp = 0;
        gameState.eventLog = "力尽きてしまった.....。";
        document.getElementById("roll-button").disabled = true;
        document.getElementById("omikuji-button").disabled = true;
        render();
        showGameOverModal();
        return;
    }

    // 3. 県踏破イベント判定
    const special = checkSpecialEvent(previousTemple);
    const isOnTemple = (gameState.currentStep % 3 === 0);
    const temple = temples[gameState.currentTemple - 1];

    if (isOnTemple) {
        // 札所到着：自動回復はなし（おみくじ or クイズで回復）
        gameState.eventLog =
            `🎲 ${dice}の目が出た！\n\n` +
            `${temple.event}\n\n` +
            `⛩ おみくじかご当地クイズを選んでください。`;

        document.getElementById("omikuji-button").disabled = false;
        document.getElementById("roll-button").disabled = true;
        render();

        if (!special && !gameOverMode) {
            showEventModal(`第${gameState.currentTemple}番 ${temple.name}`, gameState.eventLog);
        }

    } else {
        // 道マス到着：風景・巡礼の記録のみ（回復なし）
        const roadMsg = ROAD_EVENTS[Math.floor(Math.random() * ROAD_EVENTS.length)];

        gameState.eventLog =
            `🎲 ${dice}の目が出た！\n\n` +
            `${roadMsg}\n\n` +
            `（次の札所まであと${3 - (gameState.currentStep % 3)}マス）`;

        document.getElementById("omikuji-button").disabled = true;
        document.getElementById("roll-button").disabled = false;
        render();

        if (!special && !gameOverMode) {
            showEventModal("遍路道の出来事", gameState.eventLog);
        }
    }

}


document.getElementById("roll-button").addEventListener("click", rollDice);

function drawOmikuji() {
    if (gameState.gameClear || isMoving) return;

    // ★追加：選択画面の select.mp3 を止めて、おみくじ画面用の drawomikuji.mp3 に切り替える
    if (typeof playBGM === "function") playBGM("drawomikuji");

    const modal = document.getElementById("omikuji-modal");
    const cardsEl = document.getElementById("omikuji-cards");
    const resultArea = document.getElementById("omikuji-result-area");
    const resultMsg = document.getElementById("omikuji-result-msg");
    const guideEl = document.getElementById("omikuji-guide");

    // 4枚のお札の中身（大吉1・中吉1・吉1・凶1）を用意してランダムにシャッフル
    const fortunes = [
        { label: "大吉", hp: 10, cls: "card-daikichi", msg: "😁 大吉！！特大のお接待を受けて体力が10回復した！" },
        { label: "中吉", hp: 4, cls: "card-chukichi", msg: "😊 中吉！心が晴れやかになり体力が4回復した！" },
        { label: "吉", hp: 2, cls: "card-kichi", msg: "🙂 吉！穏やかな気持ちで参拝し体力が2回復した。" },
        { label: "凶", hp: -3, cls: "card-kyo", msg: "😱 凶……！足が重くなり体力が3減ってしまった……。" }
    ];
    for (let i = fortunes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fortunes[i], fortunes[j]] = [fortunes[j], fortunes[i]];
    }

    cardsEl.innerHTML = "";
    resultArea.style.display = "none";
    guideEl.textContent = "4枚のお札から1枚を選んでください";
    document.getElementById("omikuji-button").disabled = true;

    let isPicked = false;

    fortunes.forEach((item, index) => {
        const btn = document.createElement("button");
        btn.className = "omikuji-card";
        btn.textContent = "おみくじ";

        btn.onclick = () => {
            if (isPicked) return;
            isPicked = true;

            // ★修正：大吉でもその他でも、まず後ろの drawomikuji.mp3 を完全に止める
            if (typeof stopAllBGM === "function") stopAllBGM();

            // ★修正：大吉のときだけ clear.mp3 を鳴らし、その他（中吉・吉・凶）は無音にする
            if (item.label === "大吉") {
                if (typeof playSE === "function") playSE("clear");
            }

            // 4枚すべてを表にめくってネタばらし！
            Array.from(cardsEl.children).forEach((cardBtn, idx) => {
                const f = fortunes[idx];
                cardBtn.textContent = f.label;
                cardBtn.classList.add("revealed", f.cls);
                if (idx === index) {
                    cardBtn.classList.add("selected");
                } else {
                    cardBtn.classList.add("unselected");
                }
            });

            // 選んだお札の回復とログ反映
            gameState.hp = Math.min(gameState.maxHp, gameState.hp + item.hp);
            gameState.eventLog = item.msg;
            guideEl.textContent = "結果が出ました！";
            resultMsg.textContent = item.msg;
            resultArea.style.display = "block";

            document.getElementById("roll-button").disabled = false;
            render();
            // 凶を引いてHPが0になった場合はゲームオーバーへ
            if (gameState.hp <= 0 && !gameOverMode) {
                document.getElementById("omikuji-modal").style.display = "none";
                document.getElementById("roll-button").disabled = true;
                showGameOverModal();
            }
        };

        cardsEl.appendChild(btn);
    });

    modal.style.display = "flex";
}

document.getElementById("omikuji-close-btn")?.addEventListener("click", () => {
    if (typeof playSE === "function") playSE("enter");
    if (typeof playBGM === "function") playBGM("game");
    document.getElementById("omikuji-modal").style.display = "none";
});

// ⛩ボタンを押したときは選択モーダルを開く
document.getElementById("omikuji-button").addEventListener("click", () => {
    if (gameState.gameClear || isMoving) return;
    if (typeof playSE === "function") playSE("enter");

    // ★変更：選択画面用の select.mp3 を流す
    if (typeof playBGM === "function") {
        playBGM("select");
    }

    document.getElementById("temple-action-modal").style.display = "flex";
});

// 選択モーダルで「おみくじ」を選んだとき
document.getElementById("choose-omikuji-btn").addEventListener("click", () => {
    if (typeof playSE === "function") playSE("enter");
    document.getElementById("temple-action-modal").style.display = "none";
    drawOmikuji();
});

// 選択モーダルで「ご当地クイズ」を選んだとき
document.getElementById("choose-quiz-btn").addEventListener("click", () => {
    if (typeof playSE === "function") playSE("enter");
    document.getElementById("temple-action-modal").style.display = "none";
    startLocalQuiz();
});

// ご当地クイズの処理（選択肢シャッフル対応版）
function startLocalQuiz() {
    // ★追加：クイズBGMを再生
    if (typeof playBGM === "function") playBGM("quiz");
    let area = "徳島";
    if (gameState.currentTemple <= 23) area = "徳島";
    else if (gameState.currentTemple <= 39) area = "高知";
    else if (gameState.currentTemple <= 65) area = "愛媛";
    else area = "香川";

    if (!gameState.usedQuizIds) gameState.usedQuizIds = [];

    // まだ出題していないその県の問題を抽出
    let candidates = SHIKOKU_QUIZZES.filter(q => q.area === area && !gameState.usedQuizIds.includes(q.id));
    if (candidates.length === 0) {
        const prefix = area === "徳島" ? "tk" : area === "高知" ? "kc" : area === "愛媛" ? "eh" : "kg";
        gameState.usedQuizIds = gameState.usedQuizIds.filter(id => !id.startsWith(prefix));
        candidates = SHIKOKU_QUIZZES.filter(q => q.area === area);
    }

    const quiz = candidates[Math.floor(Math.random() * candidates.length)];
    gameState.usedQuizIds.push(quiz.id);

    document.getElementById("quiz-title").textContent = `📜 ${area}のご当地クイズ`;
    document.getElementById("quiz-category").textContent = `【${quiz.cat}】`;
    document.getElementById("quiz-question").textContent = quiz.q;

    const choicesEl = document.getElementById("quiz-choices");
    const resultEl = document.getElementById("quiz-result");
    choicesEl.innerHTML = "";
    resultEl.style.display = "none";

    // ★選択肢を「テキスト」と「正解フラグ」のペアにしてランダムにシャッフル
    const shuffledChoices = quiz.choices.map((text, idx) => ({
        text: text,
        isCorrect: idx === quiz.ans
    }));
    for (let i = shuffledChoices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledChoices[i], shuffledChoices[j]] = [shuffledChoices[j], shuffledChoices[i]];
    }

    const correctText = quiz.choices[quiz.ans];

    shuffledChoices.forEach((choiceObj) => {
        const btn = document.createElement("button");
        btn.className = "quiz-choice-btn";
        btn.textContent = choiceObj.text;
        btn.onclick = () => {
            Array.from(choicesEl.children).forEach(b => b.disabled = true);

            if (choiceObj.isCorrect) {
                stopAllBGM();  //← 正解時にクイズBGMをピタッと止めたい場合はこの行の「//」を消す
                if (typeof playSE === "function") playSE("truth"); // ★サウンド設定連動版に変更
                gameState.hp = Math.min(gameState.maxHp, gameState.hp + 8);
                document.getElementById("quiz-judge").textContent = "⭕ 大正解！体力が6回復した！";
                document.getElementById("quiz-judge").style.color = "#4ade80";
                gameState.eventLog = `📜 ${area}クイズ正解！\n「${correctText}」\n✨ 体力が6回復した！`;
            } else {
                stopAllBGM(); // ← 不正解時にクイズBGMをピタッと止めたい場合はこの行の「//」を消す
                if (typeof playSE === "function") playSE("false"); // ★サウンド設定連動版に変更
                document.getElementById("quiz-judge").textContent = `❌ 残念！正解は「${correctText}」`;
                document.getElementById("quiz-judge").style.color = "#f87171";
                gameState.eventLog = `📜 ${area}クイズに挑戦したが不正解…。\n正解は「${correctText}」。`;
            }

            document.getElementById("quiz-explanation").textContent = quiz.exp;
            resultEl.style.display = "block";

            document.getElementById("omikuji-button").disabled = true;
            document.getElementById("roll-button").disabled = false;
            render();
        };
        choicesEl.appendChild(btn);
    });
    // ★「旅をつづける」ボタンを押したときにモーダルを閉じる処理を確実に登録
    document.getElementById("quiz-close-btn").onclick = () => {
        if (typeof playSE === "function") playSE("enter");
        if (typeof playBGM === "function") playBGM("game"); // ★追加
        document.getElementById("quiz-modal").style.display = "none";
    };
    document.getElementById("quiz-modal").style.display = "flex";
}

document.getElementById("omikuji-button").disabled = true;

function restartGame() {
    closeEventModal();
    gameState.currentStep = 0;
    gameState.currentTemple = 1;
    gameState.hp = 60;
    gameState.maxHp = 60;
    gameState.stamps = 1;
    gameState.turn = 0;
    gameState.lastDice = 0;
    gameState.gameClear = false;
    gameState.eventLog = "四国遍路の旅が始まりました\n🎲を押して出発しよう！";

    document.getElementById("roll-button").disabled = false;
    document.getElementById("omikuji-button").disabled = true;
    showGameScreen();
    render();
    showEventModal("旅の始まり", gameState.eventLog);
}

document.getElementById("restart-button").addEventListener("click", restartGame);

function saveGame() {
    try {
        localStorage.setItem("henroSave", JSON.stringify(gameState));
    } catch (e) {
        alert("セーブに失敗しました（ブラウザの設定を確認してください）：" + e.message);
        return;
    }

    gameState.eventLog = "巡礼の記録をセーブしました。";
    showGameScreen();
    render();
    showEventModal("セーブ完了", gameState.eventLog);
}

document.getElementById("save-button")?.addEventListener("click", () => {
    if (typeof playSE === "function") playSE("enter");
    saveGame();
});

function loadGame(isAutoLoad = false) {
    let savedData = null;
    try {
        savedData = localStorage.getItem("henroSave");
    } catch (e) {
        return false;
    }

    if (!savedData) {
        if (!isAutoLoad) {
            showGameScreen();
            showEventModal("ロード失敗", "セーブデータが見つかりませんでした。");
        }
        return false;
    }

    const data = JSON.parse(savedData);
    gameState.currentTemple = data.currentTemple || 1;
    gameState.currentStep = data.currentStep !== undefined ? data.currentStep : (gameState.currentTemple - 1) * 3;
    gameState.hp = data.hp ?? 60;
    gameState.maxHp = data.maxHp || 60;
    gameState.stamps = data.stamps || gameState.currentTemple;
    gameState.turn = data.turn || 0;
    gameState.lastDice = data.lastDice || 0;
    gameState.gameClear = data.gameClear || false;
    gameState.eventLog = "前回の続きから再開します。";

    const isOnTemple = (gameState.currentStep % 3 === 0);
    document.getElementById("roll-button").disabled = isOnTemple && gameState.currentStep > 0;
    document.getElementById("omikuji-button").disabled = !(isOnTemple && gameState.currentStep > 0);

    showGameScreen();
    render();
    if (!isAutoLoad) {
        showEventModal("ロード完了", gameState.eventLog);
    }
    return true;
}

document.getElementById("load-button")?.addEventListener("click", () => {
    if (typeof playSE === "function") playSE("enter");
    loadGame(false);
});


function backToTitle() {
    location.href = "title.html";
}

document.getElementById("title-button").addEventListener("click", backToTitle);

function checkSpecialEvent(previousTemple) {
    if (previousTemple < 23 && gameState.currentTemple >= 23) {
        playClearEvent();
        gameState.hp = Math.min(gameState.maxHp, gameState.hp + 30);
        gameState.eventLog = "💃 徳島踏破！\nまずは徳島を無事踏破した！\n阿波の巡礼を終えた！";
        showClearModal(
            "💃 徳島踏破！",
            "阿波踊りを楽しんだ！\n\n鳴門の鯛も食べた！\n\n✨ HPが30回復した！"
        );
        return true;
    }

    if (previousTemple < 39 && gameState.currentTemple >= 39) {
        playClearEvent();
        gameState.hp = Math.min(gameState.maxHp, gameState.hp + 30);
        gameState.eventLog = "🐟 高知踏破！\n長い土佐路を踏破した！\n土佐の巡礼を終えた！";
        showClearModal(
            "🐟 高知踏破",
            "よさこい祭りを楽しんだ！\n\nカツオのたたきを堪能した！\n\n✨ HPが30回復した！"
        );
        return true;
    }

    if (previousTemple < 65 && gameState.currentTemple >= 65) {
        playClearEvent();
        gameState.hp = Math.min(gameState.maxHp, gameState.hp + 30);
        gameState.eventLog = "🍊 愛媛踏破！\n伊予の巡礼を終えた！\n結願への道が見えてきた！";
        showClearModal(
            "🍊 愛媛踏破",
            "道後温泉で疲れを癒やした！\n\nしまなみ海道を眺め、みかんを堪能した！\n\n✨ HPが30回復した！"
        );
        return true;
    }

    if (previousTemple < 87 && gameState.currentTemple >= 87 && gameState.currentTemple < 88) {
        playClearEvent();
        gameState.hp = Math.min(gameState.maxHp, gameState.hp + 10);
        gameState.eventLog = "🍜 香川踏破目前！\n讃岐の巡礼はもうすぐそこだ！\n結願は目前だ！";
        showClearModal(
            "🍜 香川踏破！",
            "讃岐うどんを堪能した！\n\nオリーブ牛で英気を養った！\n\n✨ HPが10回復した！\n\n結願まであと少しだ！！"
        );
        return true;
    }

    return false;
}

function showEndingModal() {
    endingMode = true;
    endingStep = 1;
    document.getElementById("clear-title").textContent = "🎉 結願達成 🎉";
    document.getElementById("clear-message").textContent =
        "四国八十八ヶ所の\n巡礼を終えました。\n\n巡礼日数：" + gameState.turn + "日";
    document.getElementById("clear-modal").style.display = "flex";
}

function nextEndingStep() {
    endingStep++;
    if (endingStep === 2) {
        document.getElementById("clear-title").textContent = "おめでとう！";
        document.getElementById("clear-message").textContent =
            "あなたは\n四国遍路を結願しました。\n\n長い旅路の中で\n多くの札所を巡礼しました。\n\n" +
            "💃 阿波踊りと鳴門の鯛。\n🐟 よさこい祭りとカツオ。\n🍊 道後温泉と伊予みかん。\n🍜 讃岐うどんとオリーブ牛。\n\n四国四県を巡り終えました。";
        return;
    }
    if (endingStep === 3) {
        document.getElementById("clear-title").textContent = "巡礼の記録";
        document.getElementById("clear-message").textContent =
            "残りHP：" + gameState.hp + "\n\n結願回数：" + getClearCount() + "回\n\nお疲れさまでした！";
        return;
    }
    if (endingStep >= 4) {
        location.href = "title.html";
    }
}

function showGameOverModal() {
    stopAllBGM();
    playBGM("gameover");
    gameOverMode = true;
    gameOverStep = 1;
    document.getElementById("clear-title").textContent = "巡礼中断";
    document.getElementById("clear-message").textContent =
        "あなたは力尽きた。\n\n第" + gameState.currentTemple + "番札所付近で\n巡礼を終えることになった。";
    clearModalOpen = false;
    document.getElementById("clear-modal").style.display = "flex";

    const modalWindow = document.querySelector(".modal-window");
    modalWindow.style.background = "yellow";
    modalWindow.style.color = "black";
    modalWindow.style.width = "300px";
    modalWindow.style.height = "300px";
    modalWindow.style.border = "10px solid red";
}

function nextGameOverStep() {
    gameOverStep++;
    if (gameOverStep === 2) {
        document.getElementById("clear-title").textContent = "巡礼の記録";
        document.getElementById("clear-message").textContent =
            "巡礼日数：" + gameState.turn + "日\n\n納経札所数：" + gameState.stamps + "ヶ所\n\nまたいつの日か\nお遍路の旅へ...";
        return;
    }
    if (gameOverStep >= 3) {
        stopAllBGM();
        location.href = "title.html";
    }
}

const gameScreen = document.getElementById("game-screen");
const mapScreen = document.getElementById("map-screen");
const menuScreen = document.getElementById("menu-screen");

const mapButton = document.getElementById("map-tab");
const menuButton = document.getElementById("menu-button");

function showGameScreen() {
    gameScreen.style.display = "block";
    mapScreen.style.display = "none";
    menuScreen.style.display = "none";
}

function showMapScreen() {
    gameScreen.style.display = "none";
    mapScreen.style.display = "block";
    menuScreen.style.display = "none";
}

function showMenuScreen() {
    gameScreen.style.display = "none";
    mapScreen.style.display = "none";
    menuScreen.style.display = "block";
}

mapButton.addEventListener("click", () => {
    playSE("map");
    if (mapScreen.style.display === "block") {
        showGameScreen();
    } else {
        showMapScreen();
    }
});

menuButton.addEventListener("click", () => {
    playSE("setting");
    if (menuScreen.style.display === "block") {
        showGameScreen();
    } else {
        showMenuScreen();
    }
});

function showClearModal(title, message) {
    clearModalOpen = true;
    document.getElementById("clear-title").textContent = title;
    const messageElement = document.getElementById("clear-message");
    messageElement.textContent = "";
    document.getElementById("clear-modal").style.display = "flex";

    let index = 0;
    isTyping = true;
    clearInterval(typingInterval);

    typingInterval = setInterval(() => {
        const ch = message.charAt(index);
        messageElement.textContent += ch;
        if (ch !== "\n" && ch !== " " && index % 2 === 0) {
            playSE("message");
        }
        index++;
        if (index >= message.length) {
            clearInterval(typingInterval);
            isTyping = false;
            playSE("enter");
        }
    }, 100);
}

function closeClearModal() {
    clearModalOpen = false;
    document.getElementById("clear-modal").style.display = "none";
    playBGM("game");
}

document.getElementById("clear-modal").addEventListener("click", () => {
    playSE("enter");
    if (endingMode) {
        nextEndingStep();
        return;
    }
    if (gameOverMode) {
        nextGameOverStep();
        return;
    }
    closeClearModal();
});

// セーブデータ（「つづきから」の場合など）があれば自動で読み込む
if (!loadGame(true)) {
    showGameScreen();
    render();
}


window.addEventListener("load", () => {
    playBGM("game");
});

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopAllBGM();
    }
});

window.addEventListener("pagehide", () => {
    stopAllBGM();
});

function showEventModal(title = "巡礼の記録", message = "") {
    const modal = document.getElementById("event-modal");
    const titleEl = document.getElementById("event-modal-title");
    const logEl = document.getElementById("event-log");
    if (!modal || !logEl) return;

    if (titleEl) titleEl.textContent = title;
    logEl.textContent = message || gameState.eventLog;
    modal.style.display = "flex";
}

function closeEventModal() {
    const modal = document.getElementById("event-modal");
    if (modal && modal.style.display !== "none") {
        if (typeof playSE === "function") playSE("enter");
        modal.style.display = "none";
    }
}

document.getElementById("event-modal")?.addEventListener("click", closeEventModal);
