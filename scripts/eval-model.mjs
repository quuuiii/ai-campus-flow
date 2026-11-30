// 用網站匯出的觀察紀錄 CSV 重跑模型驗證（與網站「模型狀態」卡片同一套程式）
// 用法：node scripts/eval-model.mjs 紀錄1.csv [紀錄2.csv …]
import fs from 'node:fs';
import { importObservationsCSV } from '../src/store.js';
import { modelReport } from '../src/engine/crowd.js';

const files = process.argv.slice(2);
if (!files.length) { console.error('請給至少一個 CSV 檔'); process.exit(1); }
let list = [];
for (const f of files) list = importObservationsCSV(list, fs.readFileSync(f, 'utf8')).list;
const r = modelReport(list);
const lv = (x) => (x == null ? '—' : (x / 20).toFixed(2)); // 內部以 1→10%…5→90% 計算，÷20 換回擁擠度級數
console.log(`觀察紀錄 ${list.length} 筆；通過驗證 ${r.ready}/${r.rows.length} 個地點`);
console.log('地點\t筆數\t天數\t狀態\t模型MAE\t模擬MAE\t平均MAE（單位：擁擠度級數）');
for (const x of r.rows) console.log([x.place.short, x.n, x.dates, x.status, lv(x.maeModel), lv(x.maeSim), lv(x.maeMean)].join('\t'));
