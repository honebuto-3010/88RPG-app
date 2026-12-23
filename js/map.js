// 四国の地形マップ（50列 × 35行：全ルートが陸地内に綺麗に収まる調整版）
const SHIKOKU_TERRAIN = [
    "00000000000000000000000000000111111111111111111100",
    "00000000000000000000000000111111111111111111111110",
    "00000000000000000000000011111111111111111111111110",
    "00000000000000011111111111111111111111111111111110",
    "00000000000011111111111111111111111111111111111110",
    "00000000011111111111111111111111111111111111111110",
    "00000001111111111111111111111111111111111111111110",
    "00001111111111111111111111111111111111111111111110",
    "00111111111111111111111111111111111111111111111110",
    "01111111111111111111111111111111111111111111111110",
    "01111111111111111111111111111111111111111111111100",
    "01111111111111111111111111111111111111111111111100",
    "00111111111111111111111111111111111111111111111000",
    "00011111111111111111111111111111111111111111111000",
    "00011111111111111111111111111111111111111111110000",
    "00011111111111111111111111111111111111111111110000",
    "00011111111111111111111111111111111111111111100000",
    "00011111111111111111111111111111111111111111100000",
    "00011111111111111111111111111111111111111111000000",
    "00011111111111111111111111111111111111111111000000",
    "00011111111111111111111111111111111111111110000000",
    "00011111111111111111111111111111111111111110000000",
    "00011111111111111111111111111111111111111100000000",
    "00001111111111111111111111111111111111111100000000",
    "00001111111111111111111111111111111111111000000000",
    "00000111111111111111111111111111111111111000000000",
    "00000011111111111111111111111111111111110000000000",
    "00000011111111111111111111111111111111110000000000",
    "00000001111111111111111111111111111111100000000000",
    "00000001111111111111100000000000111111100000000000",
    "00000000111111111111000000000000011111000000000000",
    "00000000011111111110000000000000001110000000000000",
    "00000000001111111000000000000000000100000000000000",
    "00000000000111100000000000000000000000000000000000",
    "00000000000000000000000000000000000000000000000000"
];


// 1番〜88番の札所座標 [x, y]（各札所の間隔を3マス＝間に2マスの道が必ず入る完全設計）
const TEMPLE_COORDS = [
    // 徳島県（1〜23）
    [43,6],[46,6],[46,9],[43,9],[40,9],[40,12],[43,12],[46,12],[46,15],[43,15],
    [40,15],[37,15],[37,18],[40,18],[43,18],[43,21],[40,21],[37,21],[34,21],[34,24],
    [37,24],[40,24],[40,27],
    // 高知県（24〜39）
    [37,27],[37,30],[34,30],[34,27],[31,27],[31,24],[28,24],[25,24],[22,24],[22,27],
    [19,27],[19,30],[16,30],[16,27],[13,27],[13,30],
    // 愛媛県（40〜65）
    [10,30],[10,27],[10,24],[7,24],[7,21],[4,21],[4,18],[4,15],[7,15],[7,18],
    [10,18],[10,15],[13,15],[13,18],[16,18],[16,15],[13,12],[10,12],[10,9],[13,9],
    [16,9],[16,12],[19,12],[19,9],[22,9],[22,12],
    // 香川県（66〜88）
    [25,12],[25,9],[25,6],[25,3],[28,3],[28,6],[31,6],[31,3],[34,3],[34,6],
    [37,6],[37,3],[40,3],[43,3],[46,3],[46,0],[43,0],[40,0],[37,0],[34,0],
    [31,0],[31,9],[34,9]
];

const MAP_ROWS = SHIKOKU_TERRAIN.length;
const MAP_COLS = SHIKOKU_TERRAIN[0].length;

// 全262マス（札所88 + 道174）の1本道リストを事前構築
const FULL_PATH_STEPS = (() => {
    const steps = [];
    for (let i = 0; i < TEMPLE_COORDS.length; i++) {
        const [x, y] = TEMPLE_COORDS[i];
        steps.push({ x, y, templeNum: i + 1, roadType: null });

        if (i < TEMPLE_COORDS.length - 1) {
            const [nx, ny] = TEMPLE_COORDS[i + 1];
            const dx = Math.sign(nx - x);
            const dy = Math.sign(ny - y);
            const roadType = dx !== 0 ? "road-h" : "road-v";
            // 間の2マスを追加
            steps.push({ x: x + dx, y: y + dy, templeNum: null, roadType });
            steps.push({ x: x + dx * 2, y: y + dy * 2, templeNum: null, roadType });
        }
    }
    return steps;
})();

const TOTAL_MAP_STEPS = FULL_PATH_STEPS.length; // 262マス（0 〜 261）

// currentStep: 0（第1番）〜 261（第88番）
function renderShikokuMap(currentStep = 0) {
    const gridEl = document.getElementById("shikokuGrid");
    const viewport = document.getElementById("mapViewport");

    if (!gridEl) return;

    gridEl.style.gridTemplateColumns = `repeat(${MAP_COLS}, 22px)`;
    gridEl.innerHTML = "";

    const cellData = Array.from({ length: MAP_ROWS }, (_, r) =>
        Array.from({ length: MAP_COLS }, (_, c) => ({
            isLand: SHIKOKU_TERRAIN[r][c] === "1",
            templeNum: null,
            roadType: null,
            isCleared: false,
            isCurrent: false
        }))
    );

    FULL_PATH_STEPS.forEach((step, idx) => {
        const { x, y, templeNum, roadType } = step;
        if (cellData[y] && cellData[y][x]) {
            cellData[y][x].isLand = true;
            if (templeNum) cellData[y][x].templeNum = templeNum;
            if (roadType) cellData[y][x].roadType = roadType;

            if (idx < currentStep) {
                cellData[y][x].isCleared = true;
            } else if (idx === currentStep) {
                cellData[y][x].isCurrent = true;
            }
        }
    });

    // DocumentFragmentで一括描画（描画遅延をゼロにする）
    const fragment = document.createDocumentFragment();
    let currentCellEl = null;

    for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
            const data = cellData[r][c];
            const div = document.createElement("div");
            div.className = "cell " + (data.isLand ? "land" : "sea");

            if (data.templeNum) {
                div.classList.add("temple");
                div.textContent = data.templeNum;
            } else if (data.roadType) {
                div.classList.add("road", data.roadType);
            }

            if (data.isCleared) {
                div.classList.add("cleared");
            }
            if (data.isCurrent) {
                div.classList.add("current");
                currentCellEl = div;
            }

            fragment.appendChild(div);
        }
    }

    gridEl.appendChild(fragment);

    // 描画完了直後のフレームで確実に現在地を中央へ配置
    if (currentCellEl && viewport) {
        requestAnimationFrame(() => {
            const scrollLeft = currentCellEl.offsetLeft - viewport.clientWidth / 2 + 11;
            const scrollTop = currentCellEl.offsetTop - viewport.clientHeight / 2 + 11;
            viewport.scrollTo({
                left: Math.max(0, scrollLeft),
                top: Math.max(0, scrollTop),
                behavior: isMoving ? "smooth" : "auto"
            });
        });
    }
}
