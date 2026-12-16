// Agitação Marítima criteria as revised by IPMA on 2026-12-16 (in force
// from 2026-12-17): wave power Hs² × T/2 in kW/m, red split by the height of
// the high tide. Values copied by hand from the news tables (#70):
// https://www.ipma.pt/pt/media/noticias/news.detail.jsp?y=2026&f=Criterios_avisos_agitacao_maritima.html

import { describe, expect, test } from 'vitest'

import { CRITERIA_CONSULTED_AT, CRITERIA_REGIONS } from './criterios.js'

const sea = (key) => CRITERIA_REGIONS.find((r) => r.key === key).types.find((t) => t.type === 'Agitação Marítima')
const values = (row) => [row.yellow, row.orange, row.red.map((r) => [r.value, r.when])]

describe('Agitação Marítima (potência das ondas)', () => {
	test('every region measures wave power in kW/m', () => {
		for (const r of CRITERIA_REGIONS) {
			const t = sea(r.key)
			expect(t.parameter).toMatch(/Potência das ondas/)
			for (const row of t.rows) expect(row.unit).toBe('kW/m')
		}
	})

	test('Continente: costa ocidental and costa sul, tide 3,5 m', () => {
		const [west, south] = sea('continente').rows
		expect(west.note).toBe('Costa ocidental')
		expect(values(west)).toEqual([
			'≥ 80',
			'≥ 150',
			[
				['≥ 300', 'maré cheia ≥\u00a03,5\u00a0m, até 2\u00a0h do pico'],
				['≥ 350', 'nos restantes casos'],
			],
		])
		expect(south.note).toMatch(/^Costa sul .*Cabo Raso – foz do Tejo.*Cabo Espichel – foz do Sado/)
		expect(values(south)).toEqual([
			'≥ 30',
			'≥ 50',
			[
				['≥ 100', 'maré cheia ≥\u00a03,5\u00a0m, até 2\u00a0h do pico'],
				['≥ 120', 'nos restantes casos'],
			],
		])
	})

	test('Madeira: exposed and sheltered coasts, tide 2,3 m', () => {
		const [exposed, sheltered] = sea('madeira').rows
		expect(exposed.note).toBe('Madeira: costa norte e costa sudoeste · Porto Santo: costa norte')
		expect(values(exposed)).toEqual([
			'≥ 80',
			'≥ 150',
			[
				['≥ 300', 'maré cheia ≥\u00a02,3\u00a0m, até 2\u00a0h do pico'],
				['≥ 350', 'nos restantes casos'],
			],
		])
		expect(sheltered.note).toBe('Madeira: costa sueste · Porto Santo: costa sul')
		expect(values(sheltered)).toEqual([
			'≥ 30',
			'≥ 50',
			[
				['≥ 100', 'maré cheia ≥\u00a02,3\u00a0m, até 2\u00a0h do pico'],
				['≥ 120', 'nos restantes casos'],
			],
		])
	})

	test('Açores: one row, tide 1,6 m', () => {
		const rows = sea('acores').rows
		expect(rows).toHaveLength(1)
		expect(values(rows[0])).toEqual([
			'≥ 150',
			'≥ 250',
			[
				['≥ 400', 'maré cheia ≥\u00a01,6\u00a0m, até 2\u00a0h do pico'],
				['≥ 450', 'nos restantes casos'],
			],
		])
	})

	test('the tide condition and the formula are explained', () => {
		for (const r of CRITERIA_REGIONS) {
			const t = sea(r.key)
			expect(t.formula).toMatch(/Hs² × T \/ 2/)
			expect(t.footnotes.join(' ')).toMatch(/entre 2 horas antes e 2 horas depois do pico da maré cheia; fora disso, aplica-se o mais alto/)
		}
	})

	test('consulted date follows the revision', () => {
		expect(CRITERIA_CONSULTED_AT >= '2026-12-16').toBe(true)
	})
})
