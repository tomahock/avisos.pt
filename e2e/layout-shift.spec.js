import { expect, test } from '@playwright/test'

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
