import { expect, test } from '@playwright/test'

import { RAIN_STATION_ID } from '../tests/fixtures/data.js'

// CLS (#62): while a page waits for /api/*, the footer must already sit below
// the fold — otherwise it is painted at the bottom of the screen and the data
// push it out, a ~0.45 layout shift on phones on every data page.
for (const path of ['/', '/cronologia', '/historico', '/estacoes', '/distrito/lisboa', '/mapa']) {
	test(`${path}: footer below the fold while loading @responsive`, async ({ page }) => {
		await page.route('**/api/**', () => {}) // never answers
		await page.goto(path)
		await expect(page.getByRole('main')).toBeVisible()
		const footer = await page.getByRole('contentinfo').boundingBox()
		expect(footer.y).toBeGreaterThanOrEqual(page.viewportSize().height)
	})
}

// Fira Sans arriving late re-wrapped every text block (~0.2 CLS on /,
// /cronologia and the district pages on a slow phone, #62): display=optional,
// so it never swaps in mid-visit. A first slow visit stays on a fallback with
// Fira's metrics (on Linux: Liberation Sans, not the wide DejaVu that
// overflowed the stations table). Offline — only og.spec.js may reach the
// internet: pins the stylesheet, the fallback faces and their place in the stack.
test('a metric-matched fallback sits right after Fira Sans', async ({ page }) => {
	await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())
	await page.goto('/criterios', { waitUntil: 'domcontentloaded' })
	expect(await page.locator('link[href^="https://fonts.googleapis.com/css"]').getAttribute('href')).toContain('display=optional')
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
	expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"Fira Sans", "Fira Sans Fallback",/)
	const faces = await page.evaluate(() =>
		[...document.fonts]
			.filter((x) => x.family.replace(/"/g, '') === 'Fira Sans Fallback')
			.map((f) => ({ weight: f.weight, sizeAdjust: f.sizeAdjust, ascentOverride: f.ascentOverride, descentOverride: f.descentOverride, lineGapOverride: f.lineGapOverride }))
	)
	expect(faces).toEqual([
		{ weight: '100 599', sizeAdjust: '98.75%', ascentOverride: '94.68%', descentOverride: '26.84%', lineGapOverride: '0%' },
		{ weight: '600 900', sizeAdjust: '93.23%', ascentOverride: '100.29%', descentOverride: '28.42%', lineGapOverride: '0%' },
	])
})

// Station page (#64): while its series load, «Hora a hora», «Chuva acumulada»
// and «Últimos 30 dias» already take (about) the height they end up with, so
// the sections below don't jump; never taller, or what follows would be pulled up.
test('station: chart sections reserve their height while loading @responsive', async ({ page }) => {
	const gates = []
	let open = false
	await page.route(/\/api\/stations\/\d+\/(observations|daily)/, async (route) => {
		if (!open) await new Promise((r) => gates.push(r))
		await route.continue()
	})
	await page.goto(`/estacao/${RAIN_STATION_ID}-lisboa-chuva-forte-teste`)
	const names = ['Hora a hora', 'Chuva acumulada', 'Últimos 30 dias']
	const section = (name) => page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) })
	const heights = async () => Promise.all(names.map(async (n) => (await section(n).boundingBox()).height))
	await expect(section('Últimos 30 dias')).toBeVisible()
	const loading = await heights()
	open = true
	for (const release of gates) release()
	await expect(page.locator('main svg').first()).toBeVisible()
	await expect(section('Últimos 30 dias').locator('svg').first()).toBeVisible()
	const loaded = await heights()
	names.forEach((n, i) => {
		expect(loading[i], `${n}: loading ${loading[i]} vs loaded ${loaded[i]}`).toBeLessThanOrEqual(loaded[i] + 1)
		expect(loading[i], `${n}: loading ${loading[i]} vs loaded ${loaded[i]}`).toBeGreaterThanOrEqual(loaded[i] * 0.85)
	})
})
