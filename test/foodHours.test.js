import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD } from '../src/data/food.js';
import { FOOD_HOURS, hoursToday } from '../src/data/foodHours.js';

test('營業時間只對應清單內的店家，每週 7 天，萊姆斯沒有資料', () => {
  const names = new Set(FOOD.map((f) => f.name));
  for (const [n, h] of Object.entries(FOOD_HOURS)) { assert.ok(names.has(n), n); assert.equal(h.days.length, 7, n); }
  assert.equal(Object.keys(FOOD_HOURS).length, 10);
  assert.equal(FOOD_HOURS['萊姆斯'], undefined);
  assert.equal(hoursToday('萊姆斯'), null);
});
test('依台灣時間判斷今天是否營業', () => {
  // 2026-11-30 週一 12:00 台灣時間＝04:00Z
  const mon = new Date('2026-11-30T04:00:00Z');
  assert.equal(hoursToday('惟克美而美', mon).open, true);
  assert.equal(hoursToday('哈堡堡', new Date('2026-12-02T04:00:00Z')).text, '今天休息'); // 週三
  assert.equal(hoursToday('歐姆萊斯', new Date('2026-12-05T04:00:00Z')).text, '今天休息'); // 週六
  assert.equal(hoursToday('新福（紅油抄手）', new Date('2026-11-30T07:00:00Z')).open, false); // 週一 15:00 午休
  assert.equal(hoursToday('新福（紅油抄手）', mon).text, '11:30–14:00、17:00–21:00');
});
