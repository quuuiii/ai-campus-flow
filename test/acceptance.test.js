// 競賽前驗收：營業時間、實際排隊、原始 vs 最佳化比較、模擬資料隔離
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan, baselinePlan, comparePlans, openShops, explain } from '../src/engine/scheduler.js';
import { defaultCrowdFn, estimateQueue, predictCrowd, observedQueue, modelReport, samplesFor } from '../src/engine/crowd.js';
import { dashboardStats } from '../src/engine/stats.js';
import { openAt } from '../src/data/foodHours.js';
import { PLACES } from '../src/data/places.js';
import { run, mk, assertValid } from './helpers.js';

const obsAt = (id, placeId, date, hm, crowd, queue) => ({ id, placeId, place: PLACES[placeId].name, timestamp: `${date}T${hm}:00+08:00`, crowd, queue, method: 'manual', note: '' });

test('營業時間：推薦的後門／宵夜街在抵達時至少有一間正餐店營業', () => {
  for (const day of [0, 1, 2, 3, 4, 5, 6]) for (const text of ['吃午餐', '晚上吃晚餐', '吃午餐、晚上吃晚餐']) {
    const { ctx, plan } = run(text, { day, courses: [], win: { start: 600, end: 1320 } });
    assertValid(assert, plan, ctx);
    for (const it of plan.items.filter((i) => i.shops)) {
      assert.ok(it.shops.length > 0, `${day} ${it.place.id}`);
      for (const n of it.shops) assert.ok(openAt(n, day, it.arrive), `${n} 週${day} ${it.arrive} 未營業`);
    }
  }
});
test('營業時間：週六 21:00 後門沒有營業中的店，指定後門會說明原因、不會硬排', () => {
  assert.deepEqual(openShops('backdoor', 6, 21 * 60), []);
  const { plan } = run('21:00-22:00在後門吃晚餐', { day: 6, courses: [], win: { start: 1260, end: 1320 } });
  assert.equal(plan.items.length, 0);
  assert.match(plan.unscheduled[0].reason, /沒有營業中的店家/);
  // 不指定地點時改推其他有營業的地方
  const { plan: p2 } = run('21:00-22:00吃晚餐', { day: 6, courses: [], win: { start: 1260, end: 1320 } });
  assert.notEqual(p2.items[0]?.place.id, 'backdoor');
});
test('營業時間：理由列出抵達時營業中的店', () => {
  const { plan } = run('吃午餐', { day: 2, courses: [], win: { start: 720, end: 840 }, mode: 'walk', origin: 'mgmt2' });
  const it = plan.items[0];
  if (it.shops) assert.ok(explain(it).some((r) => r.includes('營業中的店')));
});
test('排隊：有 ≥8 筆實際回報時用回報中位數，3–7 筆時與經驗公式加權，不足時用公式', () => {
  const p = PLACES.male9_711, mins = [18, 20, 21, 22, 23, 19, 20, 22];
  const obs = mins.map((q, i) => obsAt('q' + i, 'male9_711', `2026-11-${16 + (i % 5)}`, '12:10', 4, q));
  const full = estimateQueue(p, predictCrowd(p, 730, obs, 2));
  assert.equal(full.source, 'observed'); assert.equal(full.min, 21); // 中位數 20.5 → 四捨五入為 21
  const few = estimateQueue(p, predictCrowd(p, 730, obs.slice(0, 3), 2));
  assert.equal(few.source, 'blended'); assert.equal(few.n, 3);
  assert.equal(estimateQueue(p, predictCrowd(p, 730, [], 2)).source, 'formula');
  // 週末的回報不拿來估平日
  assert.equal(observedQueue(p, 730, obs, 6), null);
});
test('排隊：Planner 的排隊分鐘跟著實際回報走', () => {
  const obs = [25, 24, 26, 25, 23, 25, 24, 26].map((q, i) => obsAt('r' + i, 'male9_711', `2026-11-${16 + (i % 5)}`, '12:05', 4, q));
  const { plan } = run('在男九 7-11 吃午餐', { day: 2, courses: [], win: { start: 720, end: 780 }, crowd: defaultCrowdFn(obs, 2) });
  const it = plan.items[0];
  assert.equal(it.place.id, 'male9_711'); assert.equal(it.qsrc.source, 'observed'); assert.equal(it.queue, 25);
  assert.equal(it.start - it.arrive, 25);
});
test('原始 vs 最佳化：基準照輸入順序、選最近地點；差異 = 基準 − 目前', () => {
  const ctx = mk('我想吃午餐、去圖書館讀書一小時，還要在五點前完成一份作業。');
  const opt = buildPlan(ctx), base = baselinePlan(ctx), c = comparePlans(opt, base);
  assert.deepEqual(base.items.map((i) => i.task.id).sort(), ctx.order.slice().sort());
  assert.equal(c.saveWalk, base.totalWalk - opt.totalWalk);
  assert.equal(c.saveTotal, c.saveWalk + c.saveQueue);
  assert.equal(c.opt.queue, opt.items.reduce((a, i) => a + i.queue, 0));
});
test('隔離：模擬值不會出現在觀察資料、儀表板與模型評估中', () => {
  // 沒有任何觀察時：儀表板 0 筆、所有地點模型「資料不足」、預測來源都是模擬
  const d = dashboardStats([]); assert.equal(d.total, 0);
  const r = modelReport([]); assert.equal(r.ready, 0);
  for (const row of r.rows) assert.equal(row.status, 'insufficient');
  assert.equal(predictCrowd(PLACES.backdoor, 720, [], 2).source, 'simulated');
  // 模型樣本只來自觀察紀錄本身（筆數相等）
  const obs = [1, 2, 3].map((i) => obsAt('s' + i, 'backdoor', '2026-11-2' + i, '12:00', 3, 5));
  assert.equal(samplesFor('backdoor', obs).length, 3);
});
test('解析：晚餐沒寫上午時，「九點到十點」視為晚上並提示', async () => {
  const { parseRequest } = await import('../src/engine/scheduler.js');
  const r = parseRequest('九點到十點吃晚餐');
  assert.deepEqual(r.tasks[0].window, [1260, 1320]); assert.equal(r.notes.length, 1);
  assert.equal(parseRequest('八點吃晚餐').tasks[0].at, 20 * 60);
});
test('評審示範：午餐後趕下一堂課至少留 8 分鐘（避免遲到），比較表附最少緩衝', async () => {
  const { demoCourses, JUDGE_TEXT } = await import('../src/data/demo.js');
  const { parseTasks } = await import('../src/engine/scheduler.js');
  const tasks = parseTasks(JUDGE_TEXT);
  for (const mode of ['crowd', 'walk', 'focus']) {
    const c = { courses: demoCourses(), day: 2, win: { start: 540, end: 1260 }, tasks, order: tasks.map((t) => t.id), overrides: {}, scale: {}, deferred: [], buffer: 5, mode };
    const p = buildPlan(c);
    assert.equal(p.items.length, 4, mode);
    const lunch = p.items.find((i) => i.task.kind === 'meal' && i.slot.hasNext);
    assert.ok(lunch.slack >= 8, `${mode} 緩衝 ${lunch.slack}`);
    assert.ok(comparePlans(p, baselinePlan(c)).opt.minSlack >= 8);
  }
});
