// /estacoes waits for the observations before drawing (#62): drawing the list
// first and inserting the highlight tiles above it when the readings arrived
// pushed the whole list down (~0.3 CLS on phones).

import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { mockApi } from '../helpers/api.js'
import { renderRoute } from '../helpers/render.jsx'

const NOW = new Date('2026-11-11T14:00:00Z')
beforeEach(() => {
	vi.useFakeTimers({ toFake: ['Date'] })
	vi.setSystemTime(NOW)
})
afterEach(() => vi.useRealTimers())

const held = () => {
	let release
	const gate = new Promise((r) => (release = r))
	return { gate, release: () => act(async () => release()) }
}

test('stations loaded, observations pending → still the loading state', async () => {
	const { gate, release } = held()
	const { fetchMock } = mockApi({ now: NOW })
	const real = fetchMock.getMockImplementation()
	fetchMock.mockImplementation(async (input, init) => {
		if (String(input).startsWith('/api/observations')) await gate
		return real(input, init)
	})
	renderRoute('/estacoes')
	await screen.findByText('A procurar avisos ativos…')
	await act(() => new Promise((r) => setTimeout(r, 50))) // the catalog has answered
	expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
	await release()
	expect(await screen.findByText('Mais quente agora')).toBeInTheDocument()
})

test('observations failing → the list still shows', async () => {
	mockApi({ now: NOW, overrides: { '/api/observations': 502 } })
	renderRoute('/estacoes')
	expect(await screen.findByRole('heading', { level: 1, name: 'Estações meteorológicas IPMA' })).toBeInTheDocument()
	expect(screen.queryByText('Mais quente agora')).not.toBeInTheDocument()
})
