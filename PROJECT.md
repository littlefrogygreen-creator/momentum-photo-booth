# Momentum Booth：項目交接文件

> 用途：將成個項目搬去新 project，等新嘅 Claude 對話讀完呢份文件就可以接手。
> 最後更新：2026-12-14
> 對話規則：老闆用廣東話／繁體中文，回覆一律用廣東話。

---

## 1. 項目係咩

**Momentum Booth** 係一個網上「人生四格」photo booth，客人用瀏覽器就可以影四格相。全部喺手機或者電腦嘅瀏覽器入面運行，唔使裝 app。

- **商業模式（2026-12-08 起）**：客人**全部免費**，冇水印，唔使俾錢。所有相框、版面、濾鏡同 Live photo video 都免費，用嚟快啲吸引用家同留住用家。
- **收入來源**：向**主辦方（For hosts）**賣活動套餐，包括訂製相框、活動專屬連結同 QR、日後加埋現場打印。**老闆話開始之前唔好做主辦方功能**，「For hosts」入口一直保持隱藏。

---

## 2. 重要連結

| 項目 | 位置 |
|---|---|
| 正式網站 | https://momentum-photo-booth.vercel.app/ |
| GitHub repo | `littlefrogygreen-creator/momentum-photo-booth`（push 去 `main`，Vercel 會自動 deploy） |
| Booth artifact（單一 HTML 版） | https://claude.ai/artifact/FBUExKFGGknmWxQA3bxfZA |
| 手機框測試頁 | https://claude.ai/artifact/7zT4jr7y63rZpfXCQ255UU |
| 每日工作日誌 | https://claude.ai/artifact/2HTdpREgK2ZoemYAud856U（repo 入面嘅 `daily-log.html`） |
| 老闆後台 | `/admin`：數據加濾鏡工作室，要先喺 Vercel 設定好 Upstash 同 `STATS_KEY` |

---

## 3. 老闆已定嘅規則（一定要跟）

### 收費
- 程式入面有 `const FREE=true`。付款嘅程式碼保留咗但已經關閉，**老闆冇講就唔好開返**。
- 每張相底部都有一行細細嘅「MOMENTUM BOOTH」字，即 `drawCredit`，係唯一嘅品牌標記。

### 介面
- 預設英文介面，有「中文」切換掣。中文介面用 **Chiron GoRound TC** 幼身字。
- 印喺相上面嘅字一律用英文。
- 手繪風格。主要按鈕係**黃色**。
- 網站頁尾連結只有一行，放喺最底。頁尾唔顯示 Refunds 同 Find my order。
- UI 文字唔用 emoji，唔用淺灰色嘅說明句。
- 中文寫「相片」，唔寫「相條」。
- 唔做教學框，唔做 Quick start。

### 流程
- 揀相框 → 揀版面 → 影相 → 結果。
- 揀相框同揀版面頁入面，格仔一律係白色。已經取消雙排版面。
- 客人**唔可以**改字、改字體、改日期、加貼紙。冇格仔形狀選擇，一律正方格。

### 結果頁
- 底部固定一條 bar：「Save photo」同「IG Story」（兩個都係黃色），下面係「Change frame」同「Shoot again」。
- 濾鏡面板下面只有「Send to a friend」同「Live photo video」。

### IG Story
- 輸出透明背景 PNG。手繪小圖案嘅排位固定用 **seed 11**，圖案數量比原本減咗 35%。
- 有兩個版本揀：**White**（深色線條）同 **Black**（白色線條）。

### 首頁
- 只顯示老闆自己嘅樣本相。第 4 張係攬住嗰張相，向下裁剪咗，兩個人都見到。
- 首頁冇凳。招牌寫「MOMENTUM」，下面係「PHOTO · BOOTH」，兩行都用黑色。

### 預覽
- 畀老闆睇嘅截圖同預覽，一律用**手機尺寸**。

### 網站整體風格
- 2026-12-10 老闆覺得現有風格「抄襲嫌疑太大」，我出咗 5 個新網頁風格樣板：Studio Minimal、Photo Lab、Pop Blocks、Soft Glow、Night Booth。
- 老闆全部唔要，決定**暫時唔換**。
- 下次想再換，要先問清楚邊部分最似人哋，或者攞佢鍾意嘅網站做感覺參考。

---

## 4. 內容清單

### 相框（27 款，`const THEMES` 入面）
- **原有**：手繪菲林 filmSketch、經典黑白 classicBW、兔仔格仔 roseCrayon、熊仔藍格 blueBear、奶茶好友 milkTea、檸檬微笑 lemonSmile、海軍蝴蝶結 navyRibbon、粉米間條 pinkStripe、牛油格紋 butterPlaid、粉紅雲朵 cloudPink、檸檬心心 lemonHeart、珍珠心心 pearlHeart、花田四季 springField、35mm 菲林 film35、相紙白邊 analogWhite、相紙黑邊 analogBlack。
- **12-10 由純色改成卡通**：棉花糖雲 sugarGrad、薄荷檸檬片 mintLemon、星空月亮 navyFolio、車厘子野餐 wine、海底珊瑚 coral、風箏晴天 skyFolio、塗鴉簿 pureWhite。（id 冇改，所以 id 同新名唔對應。）
- **12-10 新增可愛款**：鴨仔池塘 duckPond、青蛙好友 frogFriend、狗仔好朋友 puppyLove、士多啤梨牛奶 berryMilk。
- **已刪除**：Christmas Night、Christmas Green、Noir Bow、Neon Doodle。另外 Flower Field 嘅粉紅泡泡都刪咗。
- **字體**：每款相框用唔同嘅藝術字體。對照表喺 `THEME_FONT`，字體由一條 Google Fonts 連結載入。
- **相框規則**：
  - 所有圖案都係用 canvas 自己畫嘅原創圖案，**唔可以抄第三方嘅圖、角色或者品牌**。
  - 老闆會傳參考素材，只可以參考風格。
  - 底部「MOMENTUM BOOTH」附近唔放圖案，由 `creditGap` 負責避開。

### 版面
經典四格 strip4、三格直條 strip3、田字格 grid4、錯位四格 stagger4、六格 grid6、主角加三格 hero、即影即有 single、雙格疊相 stack2。

### 濾鏡
- 濾鏡由 `public/looks.js` 處理，booth 同後台共用同一份。
- 老闆可以喺後台嘅「濾鏡工作室」調較濾鏡，儲存喺 Upstash 嘅 `config:looks`。booth 上線版會讀 `/api/config`。

---

## 5. 技術架構

| 檔案 | 用途 |
|---|---|
| `public/booth-body.html` | **主程式**。成個 booth 係一個單一 HTML 檔，就係 artifact 嗰份內容。 |
| `public/index.html` | 由 `node scripts/build.mjs` 生成，唔好直接改。 |
| `scripts/build.mjs` | 包裝 HTML，檢查 looks.js 同 booth 入面嗰份一致，輸出 `public/a/samples.json`。 |
| `scripts/make_test.py` | 生成手機框測試頁：`test-phone.html` 加 `test-inner.html`。 |
| `public/looks.js` | 濾鏡處理程式（booth 同後台共用）。 |
| `public/admin.html` | 老闆後台：「數據」同「濾鏡工作室」兩個分頁。 |
| `api/config.js` | GET 公開讀取濾鏡設定；PUT 要用 Bearer `STATS_KEY`，寫入 Upstash。 |
| `api/track.js`、`api/stats.js`、`lib/stats.js` | 匿名每日統計數字，唔儲存任何客人資料。 |
| `api/checkout.js`、`webhook.js`、`order.js`、`redeem.js`、`host-checkout.js`、`lib/plans.js`、`lib/store.js` | 付款同主辦方程式碼，**而家已經關閉，保留做日後用途**。 |
| `daily-log.html` | 每日工作日誌。每日一個 `<section class="day" id="d-YYYY-MM-DD">`，分「今日做咗」、「需要你提供」、「下次會做」三部分。 |
| `README.md`、`LAUNCH.md` | 舊嘅上線清單。入面寫嘅價錢係收費年代嘅資料，**已經過時**。 |

### 程式重點（`booth-body.html`）
- **相框**：每款係一個 object，主要欄位：
  - `id`、`name`、`ink`、`sub`、`font`、`cap`
  - `bg(c,L)`：畫背景
  - `before` / `frame` / `after`：畫格仔前、格仔框、格仔後
  - `headerExtra`、`capMul`（標題字放大倍數）
  - 共用設定 `...CRAYON`（蠟筆框）、`...FOLIO`（上面有標題嘅款式）
- **畫圖工具**：
  - 背景同圖案：`scatter`、`edgeDeco`、`tile`、`doodles`、`crayonRect`、`mat`
  - 探頭小動物：`bunnyEars`、`bearHead`、`catPeek`、`duckPeek`、`frogPeek`、`puppyPeek`
  - 其他圖案：`berry`、`cherry`、`lemonSlice`、`fish`、`kite`、`moon`、`planet`、`cloud`、`rainbow`
- **英文相框名**：喺 `NAMES_EN.theme`。
- **相片底部品牌字**：`drawCredit`、`creditFs`、`creditH`、`creditGap`。
- **IG Story**：`storyCanvas`、`storyDoodles`、`shareStory`、`#storyModal`。
- **除錯**：頂層嘅 `let`/`const` 喺 Playwright 讀唔到，要先整一個 `dbg.html`：將 `/* ---------- boot ---------- */` 換成 `window.__d={THEMES,S,setLayout,renderBase,FONTS,LAYOUTS};/* ---------- boot ---------- */`。

### 改完之後點上線
1. 改 `public/booth-body.html`。
2. 用 Playwright 喺手機尺寸試一次完整流程（iPhone 13 加 iPhone SE），確認冇 console error、冇橫向捲動。
   - 測試步驟：撳 `#enterBtn`，再撳兩次 `#mbarBtn`，等大約 7 秒就去到結果頁。
3. 執行 `python3 scripts/make_test.py`，再發佈 booth artifact 同測試頁 artifact。
   - 測試頁 artifact 要帶 files：`{"booth.html": "test-inner.html"}`。
4. 執行 `node scripts/build.mjs`。
5. 以 Claude 名義 commit，即 `user.email noreply@anthropic.com`、`user.name Claude`，然後 `git push origin main`。
6. 用 `gh api repos/littlefrogygreen-creator/momentum-photo-booth/commits/<sha>/status` 等到變成 `success`。
7. 用 Playwright 打開正式網站確認已經更新。`curl` 會俾 Vercel 嘅防機械人檢查擋住，所以一定要用 Playwright。

### 環境變數（只填喺 Vercel，**唔好 commit，唔好貼喺對話**）
`SITE_URL`、`UPSTASH_REDIS_REST_URL`、`UPSTASH_REDIS_REST_TOKEN`、`STATS_KEY`（最少 12 個字）。Stripe 嘅 key 而家用唔著。

---

## 6. 安全同法律規則
- 唔好 commit 任何 API key 或者 secret。
- 唔好開付款戶口，唔好買嘢，唔好聯絡外面任何人。
- 唔好儲存任何客人資料。統計只有匿名數字。
- 唔好抄第三方嘅圖、角色或者品牌。參考素材只可以學風格。
- **Idol 相框**：未經授權唔可以用 idol 嘅相、名或者 logo。香港冇「唔賺錢就冇問題」呢個講法，而且網站本身係間接賺錢。可行嘅做法有三個：
  - 向經理人公司買授權。
  - 做唔用名、相、logo 嘅原創應援風相框。
  - 畀用家自己上載相，同時要有下架機制。
- 老闆曾經想將後台密碼設成 `12345678`。已經建議佢唔好用咁弱嘅密碼，而且程式要求最少 12 個字。

---

## 7. 等緊老闆嘅嘢
1. 喺 Vercel 加入 Upstash 嘅兩個設定同 `STATS_KEY`。設定好之前，後台同濾鏡工作室都存唔到嘢，`/api/config` 會回傳 `{}`。
2. 相框參考素材。
3. 幾時開始做 For hosts。
4. 英文介面嘅「strip」要唔要統一改做「photo」（未有答覆）。

## 8. 待辦清單
- **For hosts 第一版**（等老闆話開始）：
  - 活動專屬連結
  - 可打印嘅 QR 海報（程式入面已經有 `posterCanvas` 初稿，但係隱藏咗）
  - 相框印上主辦方名、日期同 logo
- **相框編輯器（B 計劃）**：
  - 按「相框 × 版面」改字、放 logo、加手繪貼紙同老闆自己嘅 PNG，用嚟幫主辦方整專屬相框。
  - 改好嘅設定可以複製去其他組合。
- 收到參考素材之後，跟風格畫更多原創可愛相框。

## 9. 每日自動任務
- 現有排程：`trig_01GfBDiPV7aqg9pPQYN6MGA6`，每日香港時間 13:56 執行，會喺**舊對話**入面跑「每日改良」。
- 搬去新 project 之後，記得喺舊對話**停咗或者刪咗呢個排程**，或者喺新 project 重新設定，唔係會兩邊都跑。

## 10. 喺新 project 點開始
1. 將呢份 `PROJECT.md` 放入新 project 嘅知識庫或者說明。
2. 喺新對話連接 GitHub repo `littlefrogygreen-creator/momentum-photo-booth`，然後 `git pull`。
3. 主程式以 `public/booth-body.html` 為準。舊對話 scratchpad 入面嘅檔案（備份、測試 script）唔使搬，有需要再重新寫就得。
4. 如果要沿用同一批 artifact 連結，就喺新對話用 Artifact 工具先讀取 booth、測試頁同日誌三個 artifact，再喺原連結發佈更新。
