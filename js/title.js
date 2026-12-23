/* ==========================
   メニュー設定
========================== */

const menuItems = [
    "new-game",
    "continue-game",
    "setting",
    "quit"
];

let selectedIndex = 0;

/* ==========================
   設定メニュー
========================== */

let settingsMode = false;

const settingItems = [
    "toggle-bgm",
    "close-settings"
];

let settingIndex = 0;

/* ==========================
   メニュー更新
========================== */

function updateMenu() {

    document
        .querySelectorAll(".menu-item")
        .forEach(item => {

            item.textContent =
                item.textContent.replace("▶ ", "");
        });

    const selected =
        document.getElementById(
            menuItems[selectedIndex]
        );

    selected.textContent =
        "▶ " +
        selected.textContent.trim();
}

/* ==========================
   設定カーソル
========================== */



updateMenu();

function updateSettingsDisplay() {

    console.log(
        "settingIndex",
        settingIndex
    );

    const enabled =
        localStorage.getItem("bgmEnabled") !== "false";

    document.getElementById("toggle-bgm").textContent =
        (settingIndex === 0 ? "▶ " : "　") +
        "BGM : " +
        (enabled ? "ON" : "OFF");

    document.getElementById("close-settings").textContent =
        (settingIndex === 1 ? "▶ " : "　") +
        "もどる";
}

function moveSettingsCursor(direction) {

    if (direction === "up") {
        settingsCursor--;
        if (settingsCursor < 0) {
            settingsCursor = 1;
        }
    }

    if (direction === "down") {
        settingsCursor++;
        if (settingsCursor > 1) {
            settingsCursor = 0;
        }
    }

    updateSettingsDisplay();
}

/* ==========================
   タイトルBGM
========================== */

let bgmStarted = false;

function startTitleBGM() {

    if (bgmStarted) return;

    bgmStarted = true;

    playBGM("title");
}

/* ==========================
   はじめから
========================== */

function startGame() {

    playSE("start");

    localStorage.removeItem(
        "henroSave"
    );

    stopAllBGM();

    setTimeout(() => {

        location.href = "index.html";

    }, 1000);
}

/* ==========================
   つづきから
========================== */

function continueGame() {

    stopAllBGM();

    location.href = "index.html";
}

/* ==========================
   ボタンイベント
========================== */

document
    .getElementById("new-game")
    .addEventListener("click", startGame);

document
    .getElementById("continue-game")
    .addEventListener("click", continueGame);

document
    .getElementById("setting")
    .addEventListener("click", openSettings);

document
    .getElementById("quit")
    .addEventListener("click", () => {

        console.log("終わるを押した");


        stopAllBGM();

        alert("またのお遍路をお待ちしております");
    });

function openSettings() {

    console.log("openSettings実行");


    playSE("enter");

    settingsMode = true;

    settingIndex = 0;

    document
        .getElementById("main-menu")
        .style.display = "none";

    document
        .getElementById("settings-menu")
        .style.display = "block";
        
        
    updateSettingsDisplay();
}

/* ==========================
   キーボード操作
========================== */

document.addEventListener(
    "keydown",
    (event) => {

        if (settingsMode) {

            console.log("設定モード中");
            console.log("押されたキー" ,event.key);

            if (event.key === "ArrowDown") {

                console.log("設定　↓")

                playSE("cursor");

                settingIndex++;

                if (
                    settingIndex >=
                    settingItems.length
                ) {
                    settingIndex = 0;
                }

                console.log(
                    "index",
                    settingIndex
                );

                updateSettingsDisplay();
                return;
            }

            if (event.key === "ArrowUp") {

                console.log("設定　↑")

                playSE("cursor");

                settingIndex--;

                if (settingIndex < 0) {

                    settingIndex =
                        settingItems.length - 1;
                }

                updateSettingsDisplay();
                return;
            }

            if (event.key === "Enter") {

                 console.log("settingIndex =", settingIndex);
                 console.log(
                      "選択ID =",
                      settingItems[settingIndex]
                );

                playSE("enter");

                document
                    .getElementById(
                        settingItems[
                            settingIndex
                        ]
                    )
                    .click();

                return;
            }
        }

        if (event.key === "ArrowDown") {

            startTitleBGM();

            playSE("cursor");

            selectedIndex++;

            if (
                selectedIndex >=
                menuItems.length
            ) {
                selectedIndex = 0;
            }

            updateMenu();
        }

        if (event.key === "ArrowUp") {

            startTitleBGM();

            playSE("cursor");

            selectedIndex--;

            if (selectedIndex < 0) {

                selectedIndex =
                    menuItems.length - 1;
            }

            updateMenu();
        }

        if (event.key === "Enter") {

            startTitleBGM();

            playSE("enter");

            const selected =
                menuItems[selectedIndex];

            if (selected === "new-game")
                startGame();

            if (selected === "continue-game")
                continueGame();

            if (selected === "setting")
                openSettings();

            if (selected === "quit") {

                alert(
                    "またのお遍路をお待ちしております"
                );
            }
        }
    }
);

/* ==========================
   仮想十字キー
========================== */

document
    .getElementById("up-btn")
    .addEventListener("click", () => {

        if (settingsMode) {

            playSE("cursor");

            settingIndex--;

            if (
                settingIndex < 0
            ) {
                settingIndex =
                    settingItems.length - 1;
            }

            updateSettingsDisplay();
            return;
        }

        startTitleBGM();

        playSE("cursor");

        selectedIndex--;

        if (
            selectedIndex < 0
        ) {
            selectedIndex =
                menuItems.length - 1;
        }

        updateMenu();
    });

document
    .getElementById("down-btn")
    .addEventListener("click", () => {

        if (settingsMode) {

            playSE("cursor");

            settingIndex++;

            if (
                settingIndex >=
                settingItems.length
            ) {
                settingIndex = 0;
            }

            updateSettingsDisplay();
            return;
        }

        startTitleBGM();

        playSE("cursor");

        selectedIndex++;

        if (
            selectedIndex >=
            menuItems.length
        ) {
            selectedIndex = 0;
        }

        updateMenu();
    });

document
    .getElementById("enter-btn")
    .addEventListener("click", () => {

        if (settingsMode) {

            document
                .getElementById(
                    settingItems[
                        settingIndex
                    ]
                )
                .click();

            return;
        }

        const selected =
            menuItems[selectedIndex];


if (selected === "new-game") {
    startGame();
}

if (selected === "continue-game") {
    continueGame();
}

if (selected === "setting") {
    openSettings();
}

if (selected === "quit") {

    stopAllBGM();

    alert(
        "またのお遍路をお待ちしております"
    );

    location.reload();
}

});

/* ==========================
   BGM設定
========================== */

let bgmEnabled =
    localStorage.getItem(
        "bgmEnabled"
    ) !== "false";


document
    .getElementById("toggle-bgm")
    .addEventListener("click", () => {

        bgmEnabled = !bgmEnabled;

        localStorage.setItem(
            "bgmEnabled",
            bgmEnabled
        );

        if (bgmEnabled) {

            playBGM("title");

        } else {

            stopAllBGM();
        }

        console.log("BGM", bgmEnabled);

        updateSettingsDisplay();
    });

/* ==========================
   SE設定
========================== */

let seEnabled =
    localStorage.getItem(
        "seEnabled"
    ) !== "false";



/* ==========================
   設定を閉じる
========================== */
console.log("close登録前");

document
    .getElementById("close-settings")
    .addEventListener("click", () => {

        console.log("戻る実行");

        settingsMode = false;

        document
            .getElementById("settings-menu")
            .style.display = "none";

        document
            .getElementById("main-menu")
            .style.display = "block";

        selectedIndex = 2;

        updateMenu();

    });
console.log("登録完了")

/* ==========================
   初期化
========================== */

function updateBgmStatus() {
    const enabled = localStorage.getItem("bgmEnabled") !== "false";
    const el = document.getElementById("toggle-bgm"); // ★実際のID "toggle-bgm" に修正
    if (el) {
        el.textContent = enabled ? "BGM : ON" : "BGM : OFF";
    }
}
updateBgmStatus();
