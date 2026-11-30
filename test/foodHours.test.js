import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD } from '../src/data/food.js';
import { CAMPUS_LOCATIONS } from '../src/data/locations.js';
import { FOOD_HOURS, hoursToday } from '../src/data/foodHours.js';

test('營業時間只對應清單內的店家，每週 7 天，萊姆斯的時間由團隊提供', () => {
  const names = new Set([...FOOD.map((f) => f.name), ...CAMPUS_LOCATIONS.map((l) => l.name)]);
  for (const [n, h] of Object.entries(FOOD_HOURS)) { assert.ok(names.has(n), n); assert.equal(h.days.length, 7, n); }
  assert.equal(Object.keys(FOOD_HOURS).length, 34);
  assert.equal(FOOD_HOURS['萊姆斯'].source, '團隊提供（2026-11）');
  assert.equal(hoursToday('不存在的店'), null);
});
test('依台灣時間判斷今天是否營業', () => {
  // 2026-11-30 週一 12:00 台灣時間＝04:00Z
  const mon = new Date('2026-11-30T04:00:00Z');
  assert.equal(hoursToday('惟克美而美', mon).open, true);
  assert.equal(hoursToday('哈堡堡輕食早午餐中大店', new Date('2026-12-02T04:00:00Z')).text, '今天休息'); // 週三
  assert.equal(hoursToday('歐姆萊斯', new Date('2026-12-05T04:00:00Z')).text, '今天休息'); // 週六
  assert.equal(hoursToday('新福（紅油抄手）', new Date('2026-11-30T07:00:00Z')).open, false); // 週一 15:00 午休
  assert.equal(hoursToday('新福（紅油抄手）', mon).text, '11:30–14:00、17:00–21:00');
});
test('第二批營業時間', () => {
  assert.equal(hoursToday('馬爾波 Marbo / 義大利麵 / 手工 Pizza', new Date('2026-12-01T04:00:00Z')).open, false); // 週二中午沒開
  assert.equal(hoursToday('Backdoor Café', new Date('2026-11-30T05:00:00Z')).text, '今天休息'); // 週一
  assert.equal(hoursToday('Louisa Coffee 路易莎咖啡(中央大學門市)', new Date('2026-11-30T01:00:00Z')).open, true); // 週一 09:00
  assert.ok(!FOOD.some((f) => /路易莎|Louisa/.test(f.name)));
});
test('宵夜街跨午夜營業', () => {
  const d = (iso) => new Date(iso);
  assert.equal(hoursToday('無敵蛋餅', d('2026-11-30T12:00:00Z')).open, true); // 週一 20:00
  assert.equal(hoursToday('無敵蛋餅', d('2026-11-30T17:00:00Z')).open, true); // 週二 01:00（週一延續）
  assert.equal(hoursToday('無敵蛋餅', d('2026-11-30T18:00:00Z')).open, false); // 週二 02:00
  assert.equal(hoursToday('無敵蛋餅', d('2026-12-05T16:30:00Z')).open, false); // 週日 00:30：週六休息，沒有延續
  assert.equal(hoursToday('無敵蛋餅', d('2026-11-30T12:00:00Z')).text, '19:00–隔天 01:30');
  assert.equal(hoursToday('霸王香雞排', d('2026-11-30T16:30:00Z')).open, true); // 週二 00:30
});
test('Sidewalk 週一休息、傻師傅開到午夜', () => {
  assert.equal(hoursToday('Sidewalk人行道蔬食', new Date('2026-11-30T04:00:00Z')).text, '今天休息');
  assert.equal(hoursToday('傻師傅湯包', new Date('2026-11-30T15:30:00Z')).open, true); // 週一 23:30
  assert.equal(hoursToday('傻師傅湯包', new Date('2026-11-30T16:30:00Z')).open, false); // 週二 00:30
});
