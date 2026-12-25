# 背書小幫手（Tekisuto）專案結構說明

> 給新開的聊天室（或新的 AI 助手）先讀這份，再動手。**不需要把整個 repo 或整份 `index.html`（約 3700 行）讀進來**：先看下面的「區塊行號對照」找到要改的位置，只讀那一段（Read 帶 offset／limit，或 grep）。
> 內容與 `CLAUDE.md` 同步；兩邊有出入時以 `CLAUDE.md` 為準，改功能後兩份要一起更新。

給高中生背書用的選擇題播放器，把題庫包裝成打 BOSS 的遊戲。網站：GitHub Pages（push 到 main 自動部署）。

- 全部回覆、註解、介面文字用**繁體中文（臺灣用語）**。
- 沒有 build、沒有框架、沒有套件：整個網站就是一個 `index.html`（HTML＋CSS＋JS 全寫在裡面）。
- 外部資源：three.js r128（cdnjs，載入失敗時只用 2D 特效）、Open-Meteo 天氣 API（抓不到就只顯示季節）。

## 檔案結構

```
index.html                 播放器本體（約 3700 行，行數會變動）
favicon.ico／icon-192.png／apple-touch-icon.png  網站 icon，用勇者貓 Lv1（`Hero.url(1)`）整數倍放大做的；favicon 只取頭部
banks/*.json               題庫，一個單元一個檔，檔名＝id
banks/img/*.jpg            附圖題的圖片，檔名 {題庫id}-{英文短名}.jpg
banks/index.json           題庫清單，由 GitHub Actions 自動產生，不要手動建或提交
.github/workflows/pages.yml  產生 banks/index.json 後部署 Pages
gas/beishu-sync.gs         雲端紀錄的 Google Apps Script 備份（網頁不讀；改完要貼到試算表的 Apps Script 並更新部署）
backup/                    退役題庫備份，播放器不讀（根目錄是舊的假名題庫）
backup/exam1/              段考一題庫（2026-10-15 退役）
backup/exam2/              段考二＋地理大洋洲題庫（2026-12-07 退役）
backup/jp/                 日文「其它」題庫（2026-12-07 退役）
jp-kana-*.json（根目錄）    舊版遺留檔，播放器不讀
CLAUDE.md                  給 Claude Code 自動載入的專案說明
STRUCTURE.md               本檔：給新開的聊天室先讀的地圖
```

## 題庫格式

```json
{
  "id": "geo2-exam1-sea",
  "title": "高二地理 段考一｜東南亞（01～04）",
  "subject": "地理",
  "questions": [
    {
      "id": "dafc8e70-9cda-40d1-aa36-ce54ccfaae9e",
      "q": "題目",
      "ref": "穩紮穩打N4 01-01 單元",
      "aka": ["h1q7yv65"],
      "image": "banks/img/geo2-exam1-sea-delta.jpg",
      "lock": true,
      "options": ["A", "B", "C", "D"],
      "answer": 2,
      "explain": "為什麼正解是對的（1～2 句）",
      "why": ["為什麼 A 錯", "為什麼 B 錯", "", "為什麼 D 錯"],
      "point": "要記的重點",
      "mnemonic": "口訣"
    }
  ]
}
```

- `answer` 從 0 開始。`image`、`lock`、`ref`、`aka` 選填。
- `lock: true`：選項不打亂，只用在選項本身是圖上代號（甲乙丙丁、(A)～(D)）的題目。
- `why`：和 `options` 一樣長、順序對應，**正解那格放空字串**，其他每格一句話說明為什麼錯。選項會被打亂，所以 `why` 裡不能用 A、B、C 指稱選項，要直接講內容。
- 日文假名題庫（`jp-kana-*`）刻意沒有 `why`，選錯只是讀音不同，不用補。
- 假名（漢字上面的小字）：`q`、`options` 裡寫 `{漢字|かな}`，例如 `{毎朝|まいあさ} {7時|しちじ}に {起|お}きます`，送假名寫在大括號外面。`fmt()` 會轉成 `<ruby>`；`plain()` 拿掉標記，`hash()` 舊 id、`needOpts` 都先過 `plain()`，所以加減假名不會掉紀錄。會洩漏答案的讀音不要標（例如考「来る」怎麼變化時，選項裡的「来」）。目前有標的：`jp-n4-grammar-18-19`（被動・使役）、`jp-n4-grammar-20`（敬語）、`jp-n4-grammar-22`（形式名詞「こと」）、`jp-n4-mix-200`（綜合文法），只標 `q` 和 `options`。
- `subject` 決定科目顏色和 BOSS，可用值見 `index.html` 的「科目：顏色、BOSS」區塊：國文、英文、歷史、地理、公民、生物、化學、物理、地科、數學、其它（「錯題」是復仇戰內部用的，題庫不要用）。不在表裡的會變成預設的米克斯貓。
- 「其它」科目（`NO_COIN`／`bankNoCoin()`，日文題庫用）：經驗照算、錯題也進復仇戰，但這些題目在哪裡答對都不給金幣，挑戰通關金幣不給，復仇戰的通關金幣（打幾題 +幾元）只算非「其它」的題數；升級抽獎、嚴重度降級獎勵照常；每場魔王從正式科目隨機抽。
- id 命名：`{科目}{年級}-exam{段考}-{單元}`，科目代碼 chi／eng／hist／geo／civ／bio／chem／phy／earth／math。同一單元重出題 id 不變（錯題紀錄靠題目文字的 hash 對應，題目文字沒改就會保留）。
- 題目 `id`：**新題庫每題都要帶**，格式是「題庫簡稱＋`-`＋3 位數流水號」，例如 `n4g01-001`。簡稱用英文小寫加數字，同題庫共用同一個簡稱；流水號一次給定、永不更動、不重用已刪除的號碼，新增題目就接著往下編（分批產同一個題庫時要告訴對方從幾號接）。錯題、答對次數、復仇排序都靠 `id` 對應，之後怎麼改題目文字都不會掉紀錄。id 只要求在同一個題庫內不重複（紀錄的 key 是 `題庫id|題目id`）。不要用 `q` 加數字當整個 id（那是舊版順序編號）。`jp-n4-mix-200` 已經用 uuid，播放器把 id 當不透明字串，混用沒問題。沒寫 `id` 的舊題庫（日文 N4 以外）由 `normalize()` 用題目文字 hash 產生（`h` 開頭），改題目文字會丟那題的紀錄。
- `ref`：出處小標籤，自由文字，會在作答、作戰筆記、修練卡的題目下面顯示成「參考 {ref}」，所以要寫完整，例如 `穩紮穩打N4 01-01 單元`。不要再把出處塞進題目文字。
- `aka`：這題曾用過的舊 id 清單，**只在換 id 時用**（例如舊題庫補 uuid，`aka` 放原本的 hash id）。載入題庫（`addBank`）和套用雲端進度（`applyProg`）時，`remapIds()` 會把錯題、`qwin`、`wlast` 裡的舊 id 換成現在的 id；沒寫 `aka` 時，也會試「題目文字 hash」這個舊 id。補 uuid 時 hash 必須用 index.html 的 `hash()` 算（空白先拿掉），不要自己換算法。
- `ref`、`aka` 沒值時 `normalize()` 不會放進題目，這樣沒用到的題庫內容不變，匯入頁不會誤判成「有更新」。

改題庫時：

- 只改說明類欄位時，用程式比對修改前後，確認 `q`、`options`、`answer` 沒被動到。
- 存檔維持 `json.dump(..., ensure_ascii=False, indent=2)`，檔尾一個換行。
- 學生手機裡的題庫是匯入當下的副本，GitHub 更新後要到「匯入題庫」頁按「更新」才會生效（`bankSig` 比對 title、subject、questions）。

## index.html 主要區塊

用 `/* ===== 名稱 ===== */` 分段，找功能時先 grep 這個。

| 區塊 | 重點 |
|---|---|
| 科目：顏色、BOSS | `SUBJECTS` 表：顏色、BOSS 名、`kind`（點陣貓種類）、必殺技名 |
| 等級 | `levelOf`、`TITLES`、招式名 `TIER_HIT`／`TIER_ULT` |
| 點陣畫筆 | `RAMP`（每種材質 5 階色票）＋`PixKit(格數)`：魔王貓、勇者貓、外框共用的畫圖函式（`blob` 立體橢圓、`poly`、`outline` 描邊、`shade` 接觸陰影），光源固定左上 |
| 勇者貓 | `Hero` 模組：96×96 點陣，`gear(lv)` 決定裝備、`draw(lv)` 由後往前畫，`Hero.url(lv)` 回傳 dataURL。Lv30 小龍、Lv40 星空徽章、Lv50 白金貓；主色 Lv16 紫、Lv40 藍、Lv50 紅。勇者卡用 `heroCard(lv, {title, right, body, cls, attr})`，首頁、個人資料、圖鑑共用 |
| 題庫格式檢查 | `normalize()`：所有題庫都會經過這裡，**新增題目欄位一定要在這裡保留**，不然會被丟掉。檔案最上面的 `PROMPT` 是匯入頁「複製出題指令」的內容（給 AI 出題用），**題庫格式或科目有變動時要一起改**，並確認範例還能被 `normalize()` 讀進去 |
| 儲存 | `db` 物件存在 localStorage `beishu.v1` |
| 個人資料 | `profile()`：各題庫挑戰 BOSS 的次數、平均、最高、最近 |
| 雲端紀錄 | 進度匯出／匯入到 Google 試算表 |
| 魔王貓繪圖 | `CatArt` 模組（在 `Boss3D` 前面）：88×88 點陣，光源固定左上，`RAMP` 是每種毛色的 5 階色票。品種差異全在 `KIND`：頭身比例、耳朵 `ear`＝[位置, 寬, 高]、毛色花紋 `coat`／`bodyCoat`／`tailCoat`、配件 `acc`（頭上）／`hold`（手上）／`neck`（脖子）。`draw(kind, f, 服裝)` 畫一張；季節服裝在 `dress()`、表情在 `face()`。橘貓是照 JR 家的貓畫的（只剩一顆牙、鈴鐺、爪子長），改圖時要保留 |
| 點陣 BOSS | `Boss3D` 模組（名字沿用舊版，現在是點陣）：three.js 舞台＋一張 `CatArt` 畫的貓貼圖，姿勢有 stand／puff（生氣）／ko，另有 `tired`（打完大招累癱約 2 秒，是疊加狀態不是姿勢）；特效有 `HIT_POOL`（普通攻擊依階級抽招）、`KIND_FX`（各科必殺技專屬特效），小圖示在 `ICONS` |
| 魔王外框動態 | `stageFx(kind, delay)`：答對時給 `.stage` 加 `fx-hit1`／`fx-hit2`／`fx-ult`（CSS 動畫，大招延遲 700ms 對齊 3D 招式落下），ult 會插入 `.rg2`／`.rg3` 兩個衝擊波圈；`prefers-reduced-motion` 時關閉 |
| 稱號外框 | `Frames` 模組：每 5 級一款（`frameOf(lv)`，名稱在 `FRAME_NAMES`），各有主題，用 `PixKit(64)` 畫成九宮格圖，開頁時注入 `<style>`：`--fimg` 外框、`--crest` 上緣徽章、`--fc`／`--fi` 主色（標題列、經驗條）、`--i-coin`／`--i-card` 小圖示。改樣式看 `BAND`（邊條）、`CORNER`（四角）、`CREST`（徽章）。CSS 在 `.me[data-fr]`；外框往外 22px，左右邊界要留。全是靜態圖，不要改回轉動漸層（耗電） |
| 復仇嚴重度 | `SEV`／`sevOf(n)`：復仇區塊依錯題數每 10 題升一級（共 7 級，`data-sev` 0～6），CSS 在 `.bank.revenge[data-sev]`；區塊預設收合（只留嚴重度、HP、今天消滅數、開戰鈕），`revOpen` 展開才看到提示、每場題數、筆記／修練；越高越亮、越會脈動／抖動。復仇戰一場抽 `revSize()` 題（`db.revN` 選 10／20／30，錯題不夠就全打），`pickRevenge` 優先抽最久沒碰的（`db.wlast`）；`db.day` 記今天消滅題數和已領的降級獎勵；復仇戰打贏有通關獎勵 `revBonus(題數)`（打幾題就 +幾元，依實際抽到的題數，走 `result()` 的 `clear`）；開戰前記 `S.sev0`，`result()` 發現嚴重度降級就每級每天發一次刪去卡＋10 元 |
| 稱號圖鑑 | `gallery()`（個人資料頁的「📖 稱號與造型圖鑑」）：11 張外框稱號卡（Lv1、5、10…50）＋`TITLES` 全部稱號格，沒達到的蓋黑影；新增稱號或外框時它會自動帶出來 |
| 外觀（點陣 RPG） | 顏色和框線看檔案最上面 `:root`：`--line` 主要框線、`--soft` 次要框線、`--bg` 頁面底色。外框不用 border，用四個方向的 box-shadow 拼成像素缺角（`.panel` 3px、`.btn`／`.opt` 2px），改 `--line` 就能換框色；`--sh` 是給需要和其他陰影疊在一起時用的同款外框。數字字型 Jersey 10（中文自動用 Noto Sans TC），選像素字型要先確認 C／0、2／8、5／S 分得清楚。首頁題庫卡左邊是魔王 `.foe`（`foeUrl()`，結冰時在睡覺），按鈕集中在 `.acts` 一排。勇者卡背景是 `Sky.land()` 當季風景 |
| 沒有聲音 | 2026-12-24 起音效、音樂、音量鈕和 `audio/` 全部移除，只留震動；要找回來看 git 歷史 |
| 離線 | `sw.js`（規則寫在檔案開頭）：網頁和題庫先抓網路、2.5 秒沒回應或沒網路才用存檔；字型和 three.js 存過就直接用；Google 同步和天氣不經過它。`index.html` 啟動後會把題庫附圖等清單送過去補存。第一次要連網開過才能離線。新增外部網域時記得加進 `LIBS` |
| 弱點報告 | `report()`：個人資料頁進入，`reportData(進度)` 算近 7 天、該複習題庫、常錯題；可切換看雲端上某個人的（只讀）。每題錯過幾次在 `db.miss['題庫id\|題目id'] = [次數, 時間]`，2026-12-25 開始記，有進雲端（`PROG`、`mergeProg`、`remapIds` 都有處理） |
| 省電 | `Calm`：8 秒沒碰畫面就給 `<html>` 加 `calm`，CSS 把一直循環的裝飾動畫（`.sky`、稱號外框、復仇卡、場景雲、小魔王 zZz）暫停，一碰就恢復；新的循環動畫要記得加進那條 `html.calm :is(...)`。`Boss3D` 的 `loop()` 節流：有招式／特效約 30 格、平常約 20 格、calm 約 10 格，pixelRatio 上限 1.5。天氣飄落用 `translate`＋`cqh`（`.sky` 是 size container），不要再用 `top` 做動畫。小魔王站著／睡覺時每 0.1 秒更新一次，不用 rAF。會整塊重畫的循環動畫（外框 `frsweep`／`crglint`、復仇 `sevpulse`／`sevstripe`）一律用 `steps()`，一秒只變幾次，不要改回 linear／ease |
| 自動更新 | 主程式 IIFE 最後面（要在裡面才讀得到 `S`）。index.html 換版提示（`#upd`）已拿掉，常常沒換版也亂跳（疑似 GitHub Pages 各節點 ETag 不一致）；網頁更新靠重新整理。題庫：`checkBanks()` 每 5 分鐘（省電）讀 `banks/index.json`，`updated` 變了就用 `ghFetch()` 重抓整份線上題庫，有新題庫或有更新就跳 `#updb` 提示條（「去看看」→ 匯入頁、「稍後」→ 同一批內容不再跳（記在 localStorage `beishu.updDis`，重新整理也不會再跳，有新內容才會再跳；8 秒沒按會自己收起來，也算稍後）；匯入完自動收起；本機沒有任何題庫時不跳） |
| 假名 | `FURI`／`plain()`／`fmt()`（在「工具」區塊）：`{漢字|かな}` → `<ruby>`。戰鬥頂列（✏️ 旁）和修練頂列的「あ」按鈕（`furiBtn`，只有題目帶假名時才出現）切換 `db.noFuri`，靠 `body.nofuri rt{display:none}` 藏起來，不用重畫；`rt` 字級 .4em。只存這台裝置，不進雲端 |
| 草稿紙 | `Pad` 模組：全螢幕空白畫布（canvas＋指標事件），作答時在上方顯示題目、附圖、選項。入口是戰鬥頂列的 ✏️（首頁的按鈕已拿掉，`ACT.padOpen` 還在）。筆畫只存在記憶體，換題或換場戰鬥就清空；用過 Apple Pencil 後手指觸碰不畫（防手掌誤觸）；草稿紙內文字一律不可選取，並擋掉 selectstart／contextmenu、有選取就清掉（iPad 長按會跳出全選並吃掉下一次點擊） |
| 季節與天氣 | `Sky` 模組（在 `Scene` 前面）：季節依月份（3–5 春、6–8 夏、9–11 秋、12–2 冬），天氣向 Open-Meteo（免金鑰、台北座標、快取 30 分鐘 `beishu.wx`）抓，抓不到就只有季節；頁面底色由 `<html data-sea>` 決定，**首頁不蓋整頁色罩**（以前冬天、陰天、晚上會讓整頁變暗）；`Sky.html('home'｜'stage')` 放在首頁（卡片後面，只有飄落物）和魔王背景（`Scene.html` 裡）上：色調＋飄落特效（春櫻花瓣（clip-path 缺口）、秋楓葉、冬雪、雨、雷雨閃光、雲、霧、夏天陽光＋熱浪（`.heat`，往上飄的晃動亮帶）、夜晚變暗），不吃點擊，減少動態時只留色調；首頁最上面一列左邊 `.wxchip` 顯示季節與天氣（右邊是 💾、🔊）；`Sky.outfit()` 決定魔王服裝（`CatArt` 的 `dress()`：春別花、夏墨鏡（大太陽＝晴天白天且夏天或 ≥28°C → 戴在眼睛上；陰天或生氣時推到額頭；下雨不戴）、秋橘圍巾、冬藍白圍巾＋耳罩、下雨撐傘；倒下不穿），`Boss3D.sprite` 快取 key 含 `Sky.outfitKey()`。預覽：網址加 `?season=sp\|su\|au\|wi`、`?wx=clear\|cloud\|rain\|storm\|snow\|fog`、`?night=1` |
| 魔王背景 | `SceneArt`：288×112 點陣，每科一張寫在 `SCENES[kind]`（12 張，抓不到用 `mix`），第一次用到才畫、畫完存成圖重複用。手機看得到中間 x 46～242，iPad 看得到全寬但最上面約 20 列會切掉；中間 x 105～183 會被貓擋住，重點物件放兩側。`Scene.html(kind)` 組成舞台 HTML（圖＋最多 10 個閃爍點＋季節天氣）。新增科目要補一個 kind |
| 戰鬥 | `startQuiz` → `renderQ` → `pick` → `next` → `result`；一場最多 `MAX_Q`（10）題，超過就抽，重新挑戰時從整份重抽：挑戰 BOSS（有 `recordBid`）依題目等級抽（`pickByLevel`，見 db 欄位 `qlv`），錯題再戰、復仇戰維持隨機／最久沒碰優先 |
| 事件 | `ACT` 物件：`data-act="xxx"` 的按鈕點下去會呼叫 `ACT.xxx(dataset, el)` |

### db 欄位

`banks, order, wrong, last, best, exp, kills, coins, qwin, qlv, cards, revives, stats, wd, seen`，另有 `subHome`、`subGh` 是篩選狀態。

- `qlv['題庫id|題目id'] = [等級, 時間]`：題目等級，每次作答（任何模式）在 `pick()` 用 `setQLevel()` 更新。1 級沒答過（沒紀錄）、2 級最近一次答錯、3 級答對但慢、4 級答對且快（看過提示算慢）。「快」＝作答秒數 ≥ 1 且 ≤ 題幹字數（`plain()` 後）× 0.2 + 2；計時從 `renderQ()` 開始、只算頁面在前景的時間（`S.tAcc`／`S.tStart`，visibilitychange 暫停），單題封頂 `LV_MAXSEC`（30 秒）。沒有 `qlv` 紀錄的舊資料由 `qLevel()` 推：在錯題裡算 2 級、`qwin` > 0 算 3 級、其餘 1 級。挑戰 BOSS 抽題比例 `LV_RATIO`＝1 級 65%／2 級 20%／3 級 10%／4 級 5%（`pickByLevel(all, n)`，名額小數用餘數大的先拿、餘數相同隨機，所以 10 題時 1 級平均 6.5 題、4 級平均 0.5 題），某級不夠依 1→2→3→4 補。冷卻：剛答錯的題（`db.cool[key]`＝答錯當下的 `db.bseq`，挑戰場次序號，每開一場挑戰 +1）下一場挑戰先不抽，隔一場再出現，不夠 10 題才補回來；`cool`／`bseq` 只存這台裝置，不進 `PROG`。`qlv` 在 `PROG`、`mergeProg`（同 key 取時間新的）、`remapIds`（換 id）都有處理。

- `cards`：刪去卡張數；`revives`：已停用，欄位保留只為了舊雲端紀錄相容（不顯示、不再發放）。升級時每級抽一次：30% 刪去卡、30% 金幣 +10、40% 沒有（復活卡已移除）。
- 不會倒下：答錯只斷連擊、不扣命（`S.hp` 固定 1，愛心 UI 已拿掉）；每 3 連擊放大招額外給 EXP（3 連 +10、6 連 +20…最多 +50，`Math.min(combo/3,5)*10`），同時每連對 3 題 +3 元（`COMBO_COIN`，不給金幣的題庫、看過提示的題不算，之後從 1 重新數）。打完一律算過關（敗北不再發生）。戰果頁最下面直接接「錯題詳解」（`rvItems()`，和作戰筆記共用）。
- `wd`：金幣提領紀錄 `[{ at, n }]`。點首頁／個人資料的金幣 → `withdrawOpen()` 彈窗 → `withdrawDo()` 金幣歸零並記錄；雲端合併時 `coins` 的增量可以是負的（提領），`wd` 兩邊聯集（`at|n` 去重）。
- `seen[題庫id]`：這個題庫最後一次「進去」的日期（`dayKey()`）。`markSeen(題庫id)` 只在 `ACT.quiz`／`ACT.cards`／`ACT.review`（題庫卡片上的挑戰、錯題再戰、修練、筆記，透過 `enter(id, refs)`，有題目才算）呼叫；復仇戰、全部錯題筆記／修練這類跨題庫的入口**不算**，不然抽到哪個題庫的錯題就會被順便解冰。首頁題庫卡 `seen` 不是今天就加 `.frozen`（結冰）；今天第一次進去後回首頁，該卡播一次 `.thaw` 融冰動畫（`thawed` Set）。冰柱是 CSS 裡內嵌的 SVG（200×30 一格橫向重複，`.bank.frozen::after`／`.icefall` 共用）。直接點結冰卡上的挑戰／錯題再戰／修練／筆記時，`Ice` 模組在捕捉階段攔下點擊，播破冰動畫（裂痕 → 碎冰噴開＋冰柱掉落，碎片放在 body 上的 `.icebreak` 固定層），約 600ms 後再 `el.click()` 真正進去；這種題庫記在 `iceBroke`，回首頁不再播融冰。減少動態時不攔，直接進去。只存這台裝置，**不進** `PROG`／雲端紀錄。
- `stats[題庫id]`：`{ n, sum, best, last, at, win, title, dd, dn, h }`，`h` 是逐場紀錄（最近 30 場，`stPush()`）：`{ at, c 答對, n 總題數, r: 'w'贏／'l'被打趴／'q'撤退, a 撤退時已答題數 }`，個人資料頁點題庫名稱展開成明細（`stToggle`、`stOpen`）；雲端合併時兩邊聯集（`at|r` 去重）、留最近 30 場。只記「挑戰 BOSS」整份打完的場次（`S.recordBid` 有值才記），輸贏都算，中途撤退不算。`dd`／`dn` 是「今日完成」：`dd` 日期（`dayKey()`）、`dn` 當天打贏次數（只算贏），換日歸零；首頁題庫卡顯示「今日完成 N 次」。雲端合併時同一天相加、不同天取日期新的（`dayKey` 沒補零，要轉數字比）。
- 接續（`beishu.run`，在「戰鬥」區塊 `launch()` 後面）：打到一半的場次存在 localStorage（只存這台，**不進** `PROG`／雲端），同時只留一場。`saveRun()` 在開戰、每次作答（`pick`）、用刪去卡／提示、切到背景／`pagehide` 時存；`result()` 開頭 `clearRun()`。撤退（✕）不再跳確認，直接保留進度回基地（一題都沒碰就丟掉）。基地最上面有「上一場…答到 x/n 題，要接續嗎？」提示條（`resumeRun`／`dropRun`），題庫卡的挑戰 BOSS 變「⏸ 接續（x/n）」＋「重新開始」（`data-fresh`），錯題再戰、復仇開戰鈕也會變接續。開新的一場會先 confirm 再放棄舊的；挑戰 BOSS 的場次真的被放棄（`dropRun`）時才 `recordQuit(bid, correct, done, n)` 記一次撤退。題庫更新後題目或選項數對不上就作廢。最後一題答完、還沒看戰果就被關掉的，接續時直接 `result()`。`startQuiz` 抽題、建好 `S` 後交給 `launch()`（和 `resumeRun` 共用）。
- 題庫卡排序（`sortRecent()`）：最近打過的排最上面。`db.played[題庫id]` 記單一題庫場次（挑戰 BOSS、錯題再戰）打完（`result()`）或撤退（`quitQuiz`）的時間（`markPlayed()`），只存這台、不進 `PROG`；沒有的用 `stats` 的 `lat`／`at` 補；都沒有的照 `db.order` 排後面。
- 基地分類鈕（`homeChips()`，匯入頁仍用 `subChips()`）：題庫數是右上角紅色角標 `.badge`；只有一個科目時也會顯示那一顆。點了除了篩選，`subMenu` 打開 `.subdd` 題庫清單（名稱、累積打贏次數、🧊 結冰、⏸ 有接續），點題庫 `jumpBank` 捲到那張卡並閃一下（卡片帶 `data-bid`）；再點同一顆或點外面收起來。
- 新增「進度」類欄位時，要一起加進雲端紀錄的 `PROG` 陣列，不然換裝置會不見。

### 雲端紀錄

- `SYNC_URL` 是 Google Apps Script 網頁應用程式（寫死在 index.html，repo 公開）。
- 只存進度（`PROG` 列的欄位＋題庫 id 清單），不存題庫本身。匯入時缺的題庫會從 GitHub 的 banks/ 自動抓回來。
- 試算表「紀錄」分頁一人一列：A 名字、B 時間、C 摘要、D 之後是資料（每格最多 45000 字、開頭加 `~` 避免被當公式）。同名覆蓋。
- 匯入前會把目前進度備份到 localStorage `beishu.v1.bak`，可還原一次。
- 「歷史」分頁：同名紀錄每次要被蓋掉前，Apps Script 先把舊的那列搬過去（A 名字、B 原本時間、C 搬入時間、D 摘要、E 之後資料），只留最近 10 天（`KEEP_DAYS`）。網頁不讀歷史，要還原時手動把那列複製回「紀錄」。
- Apps Script 原始碼在 `gas/beishu-sync.gs`。改完要請使用者貼到試算表的 Apps Script，從「部署 → 管理部署作業 → 編輯 → 新版本」更新，`SYNC_URL` 才會維持不變（不要「新增部署作業」，那會換網址）。我們沒辦法登入 Google 實測，改 Apps Script 後用 Node 假 SpreadsheetApp 測邏輯。
- 自動同步 `autoSync()`：開啟網頁、打完一場（`result()`）、修練完成（`cnext()`）、撤退（`quitQuiz`）、提領金幣後、切到背景／切回來（visibilitychange）都會觸發；戰鬥中不動；30 秒內最多一次，被擋掉的會排一個計時器等時間到再補。沒設定過名字（localStorage `beishu.syncName`）就完全不同步，首頁和戰果頁會顯示 `syncTip()` 提醒條，點了進 💾 頁。

## 測試

沒有測試框架，用 Playwright 開頁面實測：

```bash
python3 -m http.server 8765        # 在 repo 根目錄
```

- Chromium 在 `/opt/pw-browsers/chromium-*/chrome-linux/chrome`，不要跑 `playwright install`。
- three.js 從 CDN 載入，沙箱連不到時用 `page.route('**/three.min.js', ...)` 換成本機檔（`npm i three@0.128.0`），或回 404 讓它走 2D 模式。
- 要測升級、刪去卡等狀態，直接改 localStorage `beishu.v1` 再重新整理。
- 改完 JS 至少跑一次語法檢查：把 `<script>` 內容丟進 `new Function()`。
- 點陣圖的修改要截圖自己看過，並用整數倍放大（`Image.NEAREST`）檢查細節。

## 部署

- push 到 main 就會觸發 Actions：產生 `banks/index.json` → 部署 Pages，約 1 分鐘生效。
- 上版前要先跟使用者確認，需要時會提供 GitHub token。
- 推之前先 `git fetch` 看遠端有沒有新的提交（使用者也會直接在 GitHub 上改題庫），有的話先 rebase。

## 區塊行號對照（index.html）

行號會隨修改位移，只當大概位置用；實際用 `grep -n "/\* =====" index.html` 重新查。

| 約第幾行 | 區塊 |
|---|---|
| 42 | 共用元件 |
| 92 | 首頁 |
| 337 | 戰鬥 |
| 493 | 戰果 |
| 531 | 作戰筆記 |
| 544 | 修練 |
| 562 | 附圖 |
| 596 | 匯入 |
| 613 | 浮層 |
| 623 | 小魔王 |
| 685 | 出題指令 |
| 719 | 示範題庫 |
| 741 | 科目 |
| 786 | 等級 |
| 813 | 點陣畫筆 |
| 871 | 勇者貓 |
| 1063 | 稱號外框 |
| 1140 | 工具 |
| 1191 | 題庫格式檢查 |
| 1234 | 儲存 |
| 1374 | 金幣 |
| 1421 | 題目清單 |
| 1453 | 復仇戰嚴重度 |
| 1466 | 基地 |
| 1568 | 匯入 |
| 1609 | 從 GitHub 匯入 |
| 1677 | 個人資料 |
| 1736 | 雲端紀錄 |
| 2066 | 魔王背景 |
| 2398 | 魔王貓繪圖 |
| 2607 | 點陣 BOSS |
| 3159 | 戰鬥 |
| 3520 | 金幣提領 |
| 3547 | 弱點報告 |
| 3623 | 稱號與造型圖鑑 |
| 3648 | 作戰筆記 |
| 3679 | 修練 |
| 3740 | 草稿紙 |
| 3831 | 事件 |
| 3938 | 破冰 |
| 4017 | 小魔王 |
| 4195 | 啟動 |
| 4226 | 離線 |
| 4236 | 自動更新 |

## 新聊天室的建議流程

1. 先讀本檔，不要整個 repo 或整份 `index.html` 都載入。
2. 要改功能：用上面的行號對照（或 grep）找到區塊，只讀相關那一段。
3. 要改題庫：只開 `banks/` 底下對應的那一個 JSON。
4. 改完照「測試」章節驗證，再跟使用者確認後才 push。
