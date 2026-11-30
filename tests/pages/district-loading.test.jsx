// Layout shift on district pages (#64): nothing may be inserted above content
// that is already on screen when a later request lands.

import { act, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { mockApi } from '../helpers/api.js'
import { renderRoute } from '../helpers/render.jsx'

const NOW = new Date('2026-11-11T14:00:00Z')
beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'] })
	vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

// mockApi() with the requests whose path starts with `prefix` held until release().
function holding(prefix, opts) {
	let release
	const gate = new Promise((r) => (release = r))
	const api = mockApi({ now: NOW, ...opts })
	const real = api.fetchMock.getMockImplementation()
	api.fetchMock.mockImplementation(async (input, init) => {
		if (String(input).startsWith(prefix)) await gate
		return real(input, init)
	})
	return { ...api, release: () => act(async () => release()) }
}
const settle = () => act(() => new Promise((r) => setTimeout(r, 50)))

test('observations pending → still the loading state (the strip and the stations would push the page)', async () => {
	const { release } = holding('/api/observations')
	renderRoute('/distrito/lisboa')
	await screen.findByText('A procurar avisos ativos…')
	await settle() // warnings and the catalog have answered
	expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
	await release()
	expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Lisboa')
})

test('ANEPC incidents pending → the section is already there, with a loading line', async () => {
	const { release } = holding('/api/incidents/fma')
	renderRoute('/distrito/lisboa')
	const heading = await screen.findByRole('heading', { level: 2, name: 'Ocorrências por fenómenos meteorológicos' })
	const section = heading.closest('section')
	expect(within(section).getByText('A carregar as ocorrências…')).toBeInTheDocument()
	await release()
	expect(await within(section).findByText(/ocorrência|Sem ocorrências/)).toBeInTheDocument()
	expect(within(section).queryByText('A carregar as ocorrências…')).not.toBeInTheDocument()
})

test('station cards keep the 24 h line while the series loads', async () => {
	const { release } = holding('/api/observations/recent')
	renderRoute('/distrito/lisboa')
	const heading = await screen.findByRole('heading', { level: 2, name: /^Estações meteorológicas em/ })
	const cards = within(heading.closest('section')).getAllByRole('listitem')
	for (const c of cards) expect(c.querySelector('[data-extremes]')).not.toBeNull()
	await release()
})

test('AEMET pending → the border section already has the shape of its usual result', async () => {
	const { release } = holding('/api/aemet/warnings')
	renderRoute('/distrito/braganca')
	const heading = await screen.findByRole('heading', { level: 2, name: /Do outro lado da fronteira/ })
	const section = heading.closest('section')
	expect(within(section).getByText('A carregar os avisos de Espanha…')).toBeInTheDocument()
	expect(within(section).getByText(/^Zonas vigiadas: .*Sanabria/)).toBeInTheDocument()
	await release()
	expect(await within(section).findAllByRole('group')).not.toHaveLength(0)
})

// Madeira (#64, measured in production): the occurrences list growing out of
// a loading line, then the event panel (a separate request) landing above it,
// pushed the page twice (0.25 on desktop). The page waits for both parts.
for (const part of ['/api/madeira/event', '/api/madeira/occurrences']) {
	test(`${part} pending → a Madeira area page is still the loading state`, async () => {
		const { release } = holding(part)
		renderRoute('/distrito/madeira-costa-sul')
		await screen.findByText('A procurar avisos ativos…')
		await settle()
		expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
		await release()
		expect(await screen.findByRole('heading', { level: 2, name: 'Ocorrências SRPC-RAM' })).toBeInTheDocument()
	})
}

test('SRPC down → the Madeira page still shows, without the section', async () => {
	mockApi({ now: NOW, overrides: { '/api/madeira/event': 502, '/api/madeira/occurrences': 502 } })
	renderRoute('/distrito/madeira-costa-sul')
	expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
	expect(screen.queryByRole('heading', { level: 2, name: 'Ocorrências SRPC-RAM' })).not.toBeInTheDocument()
})
