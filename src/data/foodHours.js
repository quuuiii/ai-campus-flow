// 營業時間：團隊於 2026-11-29 從 Google 地圖截圖抄錄，店家可能調整，以店家公告為準。
// 索引 0＝星期日 … 6＝星期六；[] 代表當天休息。沒有列在這裡的店家＝營業時間未確認（例如萊姆斯在地圖上沒有營業時間）。
const W = (sun, mon, tue, wed, thu, fri, sat) => [sun, mon, tue, wed, thu, fri, sat];
const LUNCH_DINNER = (a, b, c, d) => [[a, b], [c, d]];
export const HOURS_SOURCE = 'Google 地圖（團隊 2026-11 抄錄）';
export const FOOD_HOURS = {
  '竹香快餐': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:00', '13:30', '17:00', '18:30')), []) },
  '惟克美而美': { days: W([], ...Array(6).fill([['05:30', '14:00']])) },
  '哈堡堡輕食早午餐中大店': { days: W([['06:45', '14:00']], [['06:15', '13:30']], [['06:15', '13:30']], [], [['06:15', '13:30']], [['06:15', '13:30']], [['06:45', '14:00']]) },
  // 萊姆斯在 Google 地圖上沒有營業時間，由團隊提供（未區分星期）
  '萊姆斯': { source: '團隊提供（2026-11）', days: W(...Array(7).fill([['07:00', '14:00']])) },
  '達啵廚房 Double 2 Kitchen': { days: W([['11:00', '14:00']], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '17:00', '20:30')), []) },
  '福泉豆花': { days: W([], ...Array(6).fill([['11:30', '19:30']])) },
  '飽咖咖食堂': { days: W([], ...Array(4).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00')), [], []) },
  '新福（紅油抄手）': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '21:00')), []) },
  '街角216': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '16:30', '20:00')), []) },
  '迷路義麵屋': { days: W([], ...Array(6).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00'))) },
  '歐姆萊斯': { days: W(...Array(6).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:30')), []) },
  '白鬍子牛排 中央大學店': { days: W([['11:00', '20:40']], ...Array(5).fill(LUNCH_DINNER('11:00', '14:00', '16:00', '20:40')), [['11:00', '20:40']]) },
  '馬爾波 Marbo / 義大利麵 / 手工 Pizza': { days: W([['11:30', '20:00']], [['11:30', '20:00']], [['16:30', '20:00']], ...Array(4).fill([['11:30', '20:00']])) },
  "Daddy's美式餐廳": { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00')), []) },
  'Backdoor Café': { days: W([['12:30', '18:00']], [], ...Array(5).fill([['12:30', '18:00']])) },
  'No.17 White House': { days: W([], ...Array(5).fill([['11:00', '16:00']]), []) },
  '麥克小姐': { days: W([], ...Array(6).fill(LUNCH_DINNER('11:00', '14:30', '17:00', '20:30'))) },
  '八方雲集-中壢中央店': { days: W(...Array(7).fill([['11:00', '20:00']])) },
  '108果汁': { days: W(...Array(7).fill([['09:00', '21:30']])) },
  'Sidewalk人行道蔬食': { days: W(LUNCH_DINNER('11:00', '14:30', '16:30', '20:00'), [], ...Array(5).fill(LUNCH_DINNER('11:00', '14:30', '16:30', '20:00'))) },
  'Louisa Coffee 路易莎咖啡(中央大學門市)': { days: W([], ...Array(5).fill([['08:00', '17:30']]), []) },
  // 宵夜街（團隊 2026-11-30 抄錄）；結束時間早於開始時間＝營業到隔天凌晨
  '無敵蛋餅': { days: W([['19:00', '01:30']], ...Array(5).fill([['19:00', '01:30']]), []) },
  '來客': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:00')), []) },
  '霸王香雞排': { days: W(...Array(7).fill([['17:00', '01:00']])) },
  '小籠包': { days: W([], ...Array(5).fill([['17:30', '20:30']]), []) },
  '一億園': { days: W([], ...Array(5).fill([['11:50', '19:30']]), []) },
  '麥味登-中壢宵夜街店': { days: W([], ...Array(5).fill([['08:00', '14:00']]), []) },
  '一品鍋': { days: W(LUNCH_DINNER('12:00', '14:00', '17:00', '21:00'), ...Array(5).fill([['17:00', '21:00']]), LUNCH_DINNER('12:00', '14:00', '17:00', '21:00')) },
  '粥王': { days: W([['11:00', '20:00']], ...Array(5).fill([['11:00', '20:00']]), []) },
  '香煎小舖': { days: W([], ...Array(4).fill(LUNCH_DINNER('11:30', '14:00', '17:00', '20:30')), [], []) },
  '夠義式': { days: W([], ...Array(5).fill(LUNCH_DINNER('11:30', '13:30', '16:30', '19:30')), []) },
  '傻師傅湯包': { days: W(...Array(7).fill([['17:00', '00:00']])) },
  '喜樂廚房': { days: W(...Array(7).fill([['06:00', '14:00']])) },
  '瑞麟美而美': { days: W([['06:15', '14:00']], ...Array(6).fill([['06:00', '14:00']])) },
};
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
// 回傳今天的營業資訊；沒有資料回傳 null。跨午夜的時段（例如 19:00–01:30）會延續到隔天凌晨
export function hoursToday(name, now = new Date()) {
  const h = FOOD_HOURS[name]; if (!h) return null;
  const tw = new Date(now.getTime() + 8 * 3600e3); // 台灣時間
  const d = tw.getUTCDay(), ranges = h.days[d], prev = h.days[(d + 6) % 7], m = tw.getUTCHours() * 60 + tw.getUTCMinutes();
  const over = ([a, b]) => toMin(b) <= toMin(a);
  const open = ranges.some(([a, b]) => m >= toMin(a) && (over([a, b]) || m < toMin(b))) || prev.some(([a, b]) => over([a, b]) && m < toMin(b));
  return { ranges, open, text: ranges.length ? ranges.map(([a, b]) => `${a}–${over([a, b]) ? '隔天 ' : ''}${b}`).join('、') : '今天休息' };
}

// 純函式版本：某店在 (星期 day, 分鐘 minute) 是否營業；沒有營業時間資料回傳 null（數字版時段預先算好，排程時大量呼叫）
const NUM = Object.fromEntries(Object.entries(FOOD_HOURS).map(([n, h]) => [n, h.days.map((r) => r.map(([a, b]) => [toMin(a), toMin(b)]))]));
export function openAt(name, day, minute) {
  const d = NUM[name]; if (!d) return null;
  return d[day].some(([a, b]) => minute >= a && (b <= a || minute < b)) || d[(day + 6) % 7].some(([a, b]) => b <= a && minute < b);
}
