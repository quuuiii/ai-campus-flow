// 營業時間：團隊於 2026-11-29 從 Google 地圖截圖抄錄，店家可能調整，以店家公告為準。
// 索引 0＝星期日 … 6＝星期六；[] 代表當天休息。沒有列在這裡的店家＝營業時間未確認（例如萊姆斯在地圖上沒有營業時間）。
const W = (sun, mon, tue, wed, thu, fri, sat) => [sun, mon, tue, wed, thu, fri, sat];
const LUNCH_DINNER = (a, b, c, d) => [[a, b], [c, d]];
export const HOURS_SOURCE = 'Google 地圖（團隊 2026-11-29 抄錄）';
export const FOOD_HOURS = {
  '竹香快餐': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:00', '13:30', '17:00', '18:30')), []) },
  '惟克美而美': { days: W([], ...Array(6).fill([['05:30', '14:00']])) },
  '哈堡堡輕食早午餐': { days: W([['06:45', '14:00']], [['06:15', '13:30']], [['06:15', '13:30']], [], [['06:15', '13:30']], [['06:15', '13:30']], [['06:45', '14:00']]) },
  '達啵廚房 Double 2 Kitchen': { days: W([['11:00', '14:00']], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '17:00', '20:30')), []) },
  '福泉豆花': { days: W([], ...Array(6).fill([['11:30', '19:30']])) },
  '飽咖咖食堂': { days: W([], ...Array(4).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00')), [], []) },
  '新福（紅油抄手）': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '21:00')), []) },
  '街角216': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '16:30', '20:00')), []) },
  '迷路義麵屋': { days: W([], ...Array(6).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00'))) },
  '歐姆萊斯': { days: W(...Array(6).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:30')), []) },
  '白鬍子牛排 中央大學店': { days: W([['11:00', '20:40']], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '16:00', '20:40')), [['11:00', '20:40']]) },
  '馬爾波 Marbo': { days: W([['11:30', '20:00']], [['11:30', '20:00']], [['16:30', '20:00']], ...Array(4).fill([['11:30', '20:00']])) },
  "Daddy's美式餐廳": { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00')), []) },
  'Backdoor Café': { days: W([['12:30', '18:00']], [], ...Array(5).fill([['12:30', '18:00']])) },
  'No.17 White House': { days: W([], ...Array(5).fill([['11:00', '16:00']]), []) },
  '麥克小姐': { days: W([], ...Array(6).fill(LUNCH_DINNER('11:00', '14:30', '17:00', '20:30'))) },
  '八方雲集-中壢中央店': { days: W(...Array(7).fill([['11:00', '20:00']])) },
  '108果汁': { days: W(...Array(7).fill([['09:00', '21:30']])) },
  'Louisa Coffee 路易莎咖啡': { days: W([], ...Array(5).fill([['08:00', '17:30']]), []) },
};
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
// 回傳今天的營業資訊；沒有資料回傳 null
export function hoursToday(name, now = new Date()) {
  const h = FOOD_HOURS[name]; if (!h) return null;
  const tw = new Date(now.getTime() + 8 * 3600e3); // 台灣時間
  const ranges = h.days[tw.getUTCDay()], m = tw.getUTCHours() * 60 + tw.getUTCMinutes();
  const open = ranges.some(([a, b]) => m >= toMin(a) && m < toMin(b));
  return { ranges, open, text: ranges.length ? ranges.map(([a, b]) => `${a}–${b}`).join('、') : '今天休息' };
}
