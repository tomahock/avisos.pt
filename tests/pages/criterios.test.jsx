// /criterios — the Agitação Marítima card with IPMA's wave-power criteria
// (#70): two red thresholds depending on the tide, the formula and footnotes.

import { screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { mockApi } from '../helpers/api.js'
import { renderRoute } from '../helpers/render.jsx'

async function seaCard() {
	const heading = await screen.findByRole('heading', { level: 3, name: 'Agitação Marítima' })
	return heading.closest('article')
}

test('Continente: power thresholds, both red values with the tide condition', async () => {
	mockApi()
	renderRoute('/criterios')
	const card = await seaCard()
	expect(within(card).getByText(/Potência das ondas/)).toBeInTheDocument()
	expect(within(card).getByText('Costa ocidental')).toBeInTheDocument()
	expect(within(card).getAllByText('≥ 80')).toHaveLength(1)
	expect(within(card).getAllByText('≥ 350')).toHaveLength(1)
	expect(within(card).getAllByText('maré cheia ≥ 3,5 m, até 2 h do pico')).toHaveLength(2)
	expect(within(card).getAllByText('nos restantes casos')).toHaveLength(2)
	expect(within(card).getByText(/Hs² × T \/ 2/)).toBeInTheDocument()
	expect(within(card).getByText(/entre 2 horas antes e 2 horas depois do pico da maré cheia; fora disso, aplica-se o mais alto/)).toBeInTheDocument()
	expect(within(card).queryByText(/Altura significativa/)).not.toBeInTheDocument()
	// The red cell names both values for screen readers / tooltips.
	expect(within(card).getAllByTitle('Vermelho: ≥ 300 kW/m (maré cheia ≥ 3,5 m, até 2 h do pico) ou ≥ 350 kW/m (nos restantes casos)')).toHaveLength(1)
})

test('Açores: 150 / 250 / 400–450 kW/m, tide 1,6 m', async () => {
	mockApi()
	renderRoute('/criterios?regiao=acores')
	const card = await seaCard()
	expect(within(card).getByText('≥ 150')).toBeInTheDocument()
	expect(within(card).getByText('≥ 250')).toBeInTheDocument()
	expect(within(card).getByText('≥ 450')).toBeInTheDocument()
	expect(within(card).getByText('nos restantes casos')).toBeInTheDocument()
	expect(within(card).getByText('maré cheia ≥ 1,6 m, até 2 h do pico')).toBeInTheDocument()
})

// Region picker (#73): a visible, labelled set of links — not the old small
// tablist nobody noticed. Links keep `?regiao=` shareable.
describe('region picker', () => {
	const picker = () => screen.getByRole('navigation', { name: 'Região dos critérios' })
	const option = (name) => within(picker()).getByRole('link', { name: new RegExp(`^${name}`) })

	test('three labelled links, Continente current by default', async () => {
		mockApi()
		renderRoute('/criterios')
		await seaCard()
		expect(screen.queryByRole('tablist')).toBeNull()
		expect(within(picker()).getAllByRole('link')).toHaveLength(3)
		expect(option('Continente')).toHaveAttribute('href', '/criterios')
		expect(option('Madeira')).toHaveAttribute('href', '/criterios?regiao=madeira')
		expect(option('Açores')).toHaveAttribute('href', '/criterios?regiao=acores')
		expect(option('Continente')).toHaveAttribute('aria-current', 'true')
		expect(option('Madeira')).not.toHaveAttribute('aria-current')
		// What each option covers is part of its name, not only colour.
		expect(option('Madeira')).toHaveAccessibleName(/4 regiões/)
		expect(screen.getByRole('status')).toHaveTextContent('A mostrar os critérios de Portugal Continental')
	})

	test('choosing Madeira moves the current option, the URL and the cards', async () => {
		mockApi()
		const { user, currentUrl } = renderRoute('/criterios')
		await seaCard()
		await user.click(option('Madeira'))
		expect(currentUrl()).toBe('/criterios?regiao=madeira')
		expect(option('Madeira')).toHaveAttribute('aria-current', 'true')
		expect(option('Continente')).not.toHaveAttribute('aria-current')
		expect(screen.getByRole('status')).toHaveTextContent('A mostrar os critérios do Arquipélago da Madeira')
		expect(within(await seaCard()).getByText('Madeira: costa sueste · Porto Santo: costa sul')).toBeInTheDocument()
	})

	test('?regiao=continente (used by the station pages) marks Continente', async () => {
		mockApi()
		renderRoute('/criterios?regiao=continente')
		await seaCard()
		expect(option('Continente')).toHaveAttribute('aria-current', 'true')
	})
})

describe('accessibility (#71)', () => {
	test('temperature table scroll container is a keyboard-focusable named region', async () => {
		mockApi()
		renderRoute('/criterios')
		await seaCard()
		const region = screen.getByRole('region', { name: 'Tempo Frio e Tempo Quente por distrito' })
		expect(region).toHaveAttribute('tabindex', '0')
		expect(within(region).getByRole('table')).toBeInTheDocument()
	})

	test('scale headers and threshold units avoid low-contrast classes', async () => {
		mockApi()
		renderRoute('/criterios')
		const card = await seaCard()
		const scaleHeader = within(card).getByText('Amarelo').closest('div')
		expect(scaleHeader).not.toHaveClass('text-gray-400')
		for (const unit of within(card).getAllByText('kW/m')) {
			expect(unit).not.toHaveClass('opacity-80')
		}
	})
})
