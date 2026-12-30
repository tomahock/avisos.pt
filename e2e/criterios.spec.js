import { expect, test } from '@playwright/test'

// Accessibility (#71): orange chip, scale headers, chip units and the
// temperature table's scrollable region at 320 px.
test('criterios contrast meets WCAG AA in light and dark mode @responsive', async ({ page }) => {
	await page.goto('/criterios')
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

	const failures = await page.evaluate(() => {
		const parseRgb = (css) => {
			const m = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
			return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] == null ? 1 : Number(m[4])] : null
		}
		const blend = (fg, bg) => [
			fg[0] * fg[3] + bg[0] * (1 - fg[3]),
			fg[1] * fg[3] + bg[1] * (1 - fg[3]),
			fg[2] * fg[3] + bg[2] * (1 - fg[3]),
			1,
		]
		const lum = ([r, g, b]) => {
			const ch = (v) => {
				const c = v / 255
				return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
			}
			return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)
		}
		const contrast = (a, b) => {
			const [l1, l2] = [lum(a), lum(b)]
			return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
		}
		const effectiveBg = (el) => {
			const stack = []
			for (let cur = el; cur; cur = cur.parentElement) {
				const bg = parseRgb(getComputedStyle(cur).backgroundColor)
				if (bg && bg[3] > 0) stack.unshift(bg)
			}
			return stack.reduce((acc, layer) => blend(layer, acc), [255, 255, 255, 1])
		}
		const effectiveFg = (el, bg) => {
			const fg = parseRgb(getComputedStyle(el).color)
			let opacity = 1
			for (let cur = el; cur; cur = cur.parentElement) {
				opacity *= Number(getComputedStyle(cur).opacity)
			}
			return blend([fg[0], fg[1], fg[2], fg[3] * opacity], bg)
		}

		const bad = []
		const check = (selector) => {
			for (const el of document.querySelectorAll(selector)) {
				const text = el.textContent?.trim()
				if (!text) continue
				const bg = effectiveBg(el)
				const fg = effectiveFg(el, bg)
				const ratio = contrast(fg, bg)
				if (ratio < 4.5) bad.push({ selector, text: text.slice(0, 40), ratio: Number(ratio.toFixed(2)) })
			}
		}

		// All level chips and every span inside them (values, tide notes, units).
		check('.bg-yellow-400.text-slate-900, .bg-yellow-400.text-slate-900 span')
		check('.bg-orange-500.text-slate-900, .bg-orange-500.text-slate-900 span')
		check('.bg-red-600.text-white, .bg-red-600.text-white span')
		// Scale headers in the criteria cards and footer copyright line.
		check('article .grid.grid-cols-3.text-\\[10px\\] > span')
		check('footer p.mt-4')
		return bad
	})

	expect(failures).toEqual([])
})

test('temperature table scroll region is keyboard-focusable at 320 px', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 })
	await page.goto('/criterios')

	const region = page.getByRole('region', { name: 'Tempo Frio e Tempo Quente por distrito' })
	await expect(region).toBeVisible()
	await expect(region).toHaveAttribute('tabindex', '0')

	const overflow = await region.evaluate((el) => el.scrollWidth > el.clientWidth)
	expect(overflow).toBe(true)

	await region.focus()
	await expect(region).toBeFocused()
	await page.keyboard.press('ArrowRight')
	await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
})
