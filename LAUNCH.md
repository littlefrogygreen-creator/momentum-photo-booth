# Momentum Booth 上線步驟

呢個資料夾已經可以直接放上 GitHub，再用 Vercel 上線。下面每一步註明咗邊個做。

## 1. GitHub（你做，約 5 分鐘）
1. 喺 github.com 開一個新嘅 **Private** repo，名例如 `momentum-booth`，入面唔好加任何檔案。
2. 喺 https://claude.ai/connect-github 連接你嘅 GitHub 帳戶，並將 Claude GitHub App 裝喺呢個 repo。
3. 話我知 repo 名（例如 `你的帳戶/momentum-booth`），我會將所有檔案推上去。之後所有改動都會永久保存喺 repo。

## 2. Vercel（你做開戶，我寫設定）
1. 用 GitHub 帳戶登入 https://vercel.com ，撳 **Add New → Project**，揀 `momentum-booth`。
2. 設定已經寫好喺 `vercel.json`，唔使改，直接 **Deploy**。
3. 上線之後會有一個免費網址（`xxx.vercel.app`），已經有 HTTPS，即時鏡頭可以用。

## 3. 網址（你做）
1. 買域名，例如 `momentumbooth.com`。
2. 喺 Vercel → Project → Settings → Domains 加入域名，跟住指示改 DNS。
3. 話我知最終網址，我會更新分享預覽圖同網站設定入面嘅網址。

## 4. 收款（你申請，我接駁）
1. 申請商戶帳戶，揀一間支援你要嘅付款方式嘅平台。
2. 批咗之後，將 API key 填入 Vercel → Settings → Environment Variables，名稱見 `.env.example`。**唔好將 key 貼喺對話或者放入 repo。**
3. 我會將網頁嘅付款模式由「測試」改為「正式」，並設定 webhook。

## 5. 訂單紀錄（我設定，你開免費帳戶）
- 伺服器只需要儲存訂單編號、金額同付款狀態，用 Upstash Redis（有免費方案）。
- 你開帳戶之後，將 `UPSTASH_REDIS_REST_URL` 同 `UPSTASH_REDIS_REST_TOKEN` 填入 Vercel。

## 6. 政策（你提供資料）
- 公司名稱、商業登記號碼、客服電郵、IG 帳號：我會填入條款、私隱、退款同聯絡頁。上線前建議請律師睇一次。

## 7. 示範相（你提供）
- 門口同濾鏡用嘅示範相要換成你有權使用嘅真人相。

## 已經準備好
- 網站首頁：`public/index.html`，由 `scripts/build.mjs` 產生，包括網站標題、分享預覽圖同 app 圖示。
- 伺服器程式：`api/` 入面包括開單、確認收款、查訂單同匿名統計。
- 付款方式官方 logo：`assets/pay-logos/`
- 安全設定：只容許自己網站用鏡頭，並加入基本嘅安全標頭。

## 後台（只限你自己）

網址：`/admin`（例如 https://momentum-photo-booth.vercel.app/admin）

1. 去 upstash.com 免費開一個 Redis 數據庫，複製 `UPSTASH_REDIS_REST_URL` 同 `UPSTASH_REDIS_REST_TOKEN`。
2. 自己諗一個長密碼（最少 12 個字），做 `STATS_KEY`。
3. Vercel → 你個 project → Settings → Environment Variables，加入以上三個，然後 Redeploy。
4. 打開 `/admin`，輸入 `STATS_KEY` 登入。

記錄嘅全部係匿名總數（冇相片、冇姓名、冇 IP）。訂單同營業額只會喺收款接駁好之後，由付款系統確認先計入。
