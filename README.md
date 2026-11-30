# AI Campus Flow

給中央大學學生的校園行程助手：讀取課表找出空堂，依步行時間、人潮與截止時間安排吃飯、讀書、作業與討論，並說明每個推薦的理由。另外可以讓團隊回報真實人潮，資料累積後再評估預測模型。

正式網站：<https://ai-campus-flow-qtg2.vercel.app/>（Vercel，`main` 分支自動部署）

## 功能（現況）

狀態說明：**已完成**＝程式完成且有自動化測試；**未在正式環境驗證**＝只在模擬環境測過；**規劃中**＝尚未實作。

| 功能 | 狀態 |
|---|---|
| 課表：中大節次格子（1–9、Z、A–F）、新增／編輯／刪除、連堂、衝突檢查、清除 | 已完成 |
| 示範課表與「評審快速體驗」：另外保存，不影響自己的課表與觀察紀錄 | 已完成 |
| 空堂判斷、自然語言解析（地點、時段、時長、截止；晚餐的「九點」視為晚上並提示） | 已完成（規則式，非大型語言模型） |
| 智慧行程：依步行、人潮、排隊、營業時間排程；換地點、調整順序、一鍵重新調配；每項附理由 | 已完成 |
| 營業時間：後門、宵夜街以各店營業時間判斷，抵達時沒有正餐店營業就不推薦 | 已完成（營業時間為團隊 2026-11 從 Google 地圖抄錄，萊姆斯為團隊提供） |
| 排隊時間：同時段有 ≥3 筆實際回報時用回報中位數（≥8 筆完全採用），否則用團隊經驗公式 | 已完成 |
| 原始 vs 最佳化比較：步行、排隊、合計、用餐擁擠度 | 已完成（皆為預估，不是實測的節省時間） |
| 人潮：五種來源（模擬／真實觀察／混合估計／模型預測／無資料），以擁擠度 1–5 顯示 | 已完成；模擬值來自團隊經驗，非實測 |
| 人潮回報、CSV 匯出入、資料儀表板、組員蒐集進度、模型狀態 | 已完成 |
| 預測模型（殘差核平滑回歸＋留一日驗證） | 已完成；用團隊提供的 149 筆紀錄，4/7 個地點通過驗證（見 `docs/final-acceptance-2026-11.md`） |
| 團隊同步（Supabase）：匿名回報、Email 登入、組員直接核可、管理員審核、跨裝置同步 | 已完成；以模擬伺服器與本機 PostgreSQL 測試，**正式環境登入、審核、跨裝置同步尚未驗證** |
| 校園地點、後門與宵夜街餐廳目錄（33 間，皆有營業時間） | 已完成 |
| 手機、平板、電腦版版面 | 已完成（Playwright 5 種尺寸自動檢查） |
| PWA（可加入主畫面、離線開啟） | 已完成 |
| 6 位數驗證碼登入、對外版隱藏內部功能（`VITE_APP_MODE=public`） | 規劃中 |

## 開發與測試

```bash
npm install
npm run dev          # 本機開發
npm run build        # 建置
npm test             # 單元、不變條件、一致性、隨機排程（fuzz）、模型、資料守門測試
```

端對端（需 Playwright + Chromium）：

```bash
npm run build && npx vite preview --port 4173 &
python3 -I e2e/mobile.py                     # 手機版完整流程
python3 -I e2e/devices.py                    # 手機／平板／電腦 5 種尺寸、評審示範、比較卡
# 團隊同步／登入（假的 Supabase 端點）
VITE_SUPABASE_URL=https://e2etest.supabase.co VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx npx vite build --outDir dist-sync
npx vite preview --outDir dist-sync --port 4174 &
python3 -I e2e/sync.py && python3 -I e2e/auth.py
```

資料庫權限（本機 PostgreSQL，不需 Supabase）：`PGHOST=... bash supabase/test/run.sh`

模型驗證（用網站匯出的觀察紀錄 CSV，與網站同一套程式）：`node scripts/eval-model.mjs 紀錄.csv`

## 文件

- `docs/architecture.md`：系統架構、資料流、儲存與隔離
- `docs/ai-architecture.md`：人潮資料來源、模型與評估方式、限制
- `docs/supabase-plan.md`：Supabase 建立、SQL、環境變數、管理員初始化、驗證清單
- `docs/audit-2026-11.md`：審查報告
- `docs/final-acceptance-2026-11.md`：競賽前最終驗收（測試結果、模型評估、剩餘問題、正式環境驗收清單）

## 資料誠實原則

排程是規則式演算法，不是大型語言模型。人潮「模擬」值來自團隊成員經驗；擁擠度是主觀等級，不是空位率或人流量。示範資料一律標示「示範」且不上傳。模型只有在真實資料通過驗證後才會被標為「模型預測」。
