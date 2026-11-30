# 平板與電腦版端對端測試（Playwright）。需先 npm run build && npx vite preview --port 4173
# 檢查：各頁無橫向溢位、無 JS 錯誤、評審示範流程、原始 vs 最佳化比較卡；截圖存到 SHOTS（預設 /tmp/shots）
import asyncio, sys, os
from playwright.async_api import async_playwright
URL = os.environ.get('URL', 'http://localhost:4173/')
SHOTS = os.environ.get('SHOTS', '/tmp/shots'); os.makedirs(SHOTS, exist_ok=True)
R = []
def ok(name, cond, extra=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + (f'  [{extra}]' if extra and not cond else ''))
VPS = [('iphone', 390, 844, True), ('ipad-直', 820, 1180, True), ('ipad-橫', 1180, 820, True), ('筆電', 1280, 800, False), ('桌機', 1920, 1080, False)]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, w, h, touch in VPS:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, locale='zh-TW', timezone_id='Asia/Taipei')
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text else None)
            await pg.goto(URL); await pg.wait_for_selector('.tabbar')
            async def overflow(tag):
                ov = await pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
                ok(f'[{name}] {tag} 無橫向溢位', ov <= 0, ov)
            await overflow('首頁'); await pg.screenshot(path=f'{SHOTS}/{name}-home.png', full_page=True)
            ok(f'[{name}] 首頁有評審示範', await pg.locator('#judgeDemo').count() == 1)
            await pg.click('#judgeDemo'); await pg.wait_for_selector('.tcard')
            n = await pg.locator('.tcard:not(.bad):not(.defer)').count()
            ok(f'[{name}] 示範行程排入 4 項', n == 4, n)
            ok(f'[{name}] 有原始 vs 最佳化比較', await pg.locator('#compare').count() == 1)
            await pg.click('#compare summary'); await pg.wait_for_timeout(100)
            txt = await pg.locator('#compare').inner_text()
            ok(f'[{name}] 比較卡說明估算依據', '估算依據' in txt and '未最佳化' in txt)
            await overflow('規劃'); await pg.screenshot(path=f'{SHOTS}/{name}-plan.png', full_page=True)
            await pg.click('#realloc'); await pg.wait_for_timeout(200)
            ok(f'[{name}] 重新最佳化後仍有比較', await pg.locator('#compare').count() == 1)
            for t in ['schedule', 'settings']:
                await pg.click(f'[data-tab={t}]'); await pg.wait_for_timeout(150); await overflow(t)
                await pg.screenshot(path=f'{SHOTS}/{name}-{t}.png', full_page=True)
            await pg.click('[data-tab=explore]'); await pg.wait_for_timeout(150)
            for sub in ['places', 'back', 'night', 'crowd']:
                await pg.click(f'#tab-{sub}'); await pg.wait_for_timeout(200); await overflow('探索-' + sub)
                await pg.screenshot(path=f'{SHOTS}/{name}-explore-{sub}.png', full_page=True)
            ok(f'[{name}] 無 JS 錯誤', not errs, errs)
            await ctx.close()
        await b.close()
    bad = [n for n, c in R if not c]; print(f'\n{len(R)-len(bad)}/{len(R)} 通過'); sys.exit(1 if bad else 0)
asyncio.run(main())
