// /criterios — the Agitação Marítima card with IPMA's wave-power criteria
// (#70): two red thresholds depending on the tide, the formula and footnotes.

import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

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
