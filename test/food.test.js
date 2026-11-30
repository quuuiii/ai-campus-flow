// 守門測試：餐廳清單鎖定為使用者修正後的版本（33 間：後門 20、宵夜街 13）。
// 新增、刪除或改名都會讓此測試失敗，需有人明確更新快照。已刪除的店家不得被恢復。
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD } from '../src/data/food.js';
import { PLACES } from '../src/data/places.js';

const BACK = ["竹香快餐","惟克美而美","哈堡堡輕食早午餐中大店","萊姆斯","達啵廚房 Double 2 Kitchen","福泉豆花","飽咖咖食堂","新福（紅油抄手）","街角216","迷路義麵屋","白鬍子牛排 中央大學店","馬爾波 Marbo / 義大利麵 / 手工 Pizza","歐姆萊斯","Daddy's美式餐廳","Sidewalk人行道蔬食","Backdoor Café","No.17 White House","麥克小姐","八方雲集-中壢中央店","108果汁"];
const NIGHT = ["無敵蛋餅","來客","霸王香雞排","小籠包","一億園","麥味登-中壢宵夜街店","粥王","一品鍋","香煎小舖","夠義式","傻師傅湯包","瑞麟美而美","喜樂廚房"];
const names = (a) => FOOD.filter((f) => f.area === a).map((f) => f.name);

test('餐廳清單與使用者修正版一致', () => {
  assert.equal(FOOD.length, 33);
  assert.deepEqual(names('後門'), BACK);
  assert.deepEqual(names('宵夜街'), NIGHT);
  assert.ok(names('後門').includes('108果汁'), '108 果汁屬於後門');
});
test('暫停營業的松苑、第九餐廳不在清單與地點庫', () => {
  const all = JSON.stringify(FOOD) + JSON.stringify(PLACES);
  assert.ok(!/松苑|第九/.test(all));
});
test('每間店都有分類，且不含價格、營業時間或評價欄位', () => {
  for (const f of FOOD) { assert.ok(f.category); assert.deepEqual(Object.keys(f).sort(), ['area', 'category', 'name', 'type']); }
});
test('游藝館不是讀書或討論地點（團隊確認只有練舞空間）', () => {
  assert.ok(!Object.values(PLACES).some((p) => /游藝/.test(p.name)));
  assert.ok(!Object.values(PLACES).some((p) => p.unverified));
});
test('團隊確認已歇業的店家不在清單（2026-11-30）', () => {
  for (const n of ['中央餐車雞排', '早安美芝城', '幸福廚房']) assert.ok(!FOOD.some((f) => f.name === n), n);
});
