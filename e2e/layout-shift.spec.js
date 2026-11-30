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

// Fira Sans with display=swap re-wrapped every text block when it arrived
// (~0.2 CLS on /, /cronologia and the district pages on a slow phone, #62).
// optional: a late font is skipped for this visit and used from cache next time.
test('web font never swaps in late', async ({ request }) => {
	const html = await (await request.get('/')).text()
	const href = html.match(/href="(https:\/\/fonts\.googleapis\.com\/css[^"]+)"/)[1]
	expect(href).toContain('display=optional')
})
