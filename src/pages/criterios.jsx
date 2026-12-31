import { Link, useSearchParams } from 'react-router-dom'

import Layout from '../layouts/index.jsx'
import TypeIcon from '../components/warnings/TypeIcon.jsx'
import {
	CRITERIA_CONSULTED_AT,
	CRITERIA_GUIDE_URL,
	CRITERIA_REGIONS,
	CRITERIA_SOURCE_URL,
	LEVEL_MEANING,
	SEA_CRITERIA_NEWS_URL,
	SNOW_IMPACTS,
	THUNDER_PHENOMENA,
} from '../data/criterios.js'
import { LEVELS } from '../data/levels.js'
import { warningTypeMeta } from '../data/warningTypes.js'
import { usePageTitle } from '../utils/pageTitle.js'
import { PAGE_META } from '../utils/share.js'

const LEVEL_IDS = ['yellow', 'orange', 'red']

function LevelMeaning() {
	return (
		<section className="mt-8">
			<h2 className="text-lg font-bold text-gray-900">O que significa cada cor</h2>
			<div className="mt-3 grid gap-3 md:grid-cols-3">
				{LEVEL_IDS.map((id) => (
					<article
						key={id}
						className="bg-surface border border-gray-200 rounded-lg shadow-sm overflow-hidden"
					>
						<div className={`px-4 py-2 text-sm font-bold uppercase tracking-wide ${LEVELS[id].chip}`}>
							{LEVELS[id].label}
						</div>
						<div className="p-4">
							<p className="text-sm text-gray-900 font-medium leading-snug">
								{LEVEL_MEANING[id].meaning}
							</p>
							<p className="mt-2 text-sm text-gray-600 leading-snug">
								<i className="fas fa-arrow-right mr-1.5 text-gray-400" aria-hidden />
								{LEVEL_MEANING[id].action}
							</p>
						</div>
					</article>
				))}
			</div>
			<p className="mt-3 text-xs text-gray-500">
				<span className="inline-block w-2.5 h-2.5 rounded-sm bg-green-500 mr-1.5 align-middle" aria-hidden />
				<strong className="font-semibold text-gray-700">Verde</strong> — {LEVEL_MEANING.green.meaning}
			</p>
		</section>
	)
}

// Big labelled links rather than a small segmented control: the islands'
// criteria were easy to miss (#73). Links keep `?regiao=` shareable; the
// current one is marked by a check and `aria-current`, not only by colour.
function RegionPicker({ selected }) {
	return (
		<nav aria-label="Região dos critérios" className="mt-3">
			<ul className="list-none m-0 p-0 grid grid-cols-3 gap-2 max-w-2xl">
				{CRITERIA_REGIONS.map((r, i) => {
					const active = r.key === selected
					return (
						<li key={r.key}>
							<Link
								to={i === 0 ? '/criterios' : `/criterios?regiao=${r.key}`}
								replace
								aria-current={active ? 'true' : undefined}
								className={`flex h-full min-h-[3.5rem] flex-col justify-center rounded-lg border-2 px-3 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
									active
										? 'border-gray-900 bg-gray-900 text-gray-50 shadow-sm'
										: 'border-gray-300 bg-surface text-gray-900 hover:border-gray-500 hover:bg-gray-50'
								}`}
							>
								<span className="flex items-center gap-1.5 text-sm sm:text-base font-bold leading-tight">
									{active && <i className="fas fa-check text-xs" aria-hidden />}
									{r.short}
								</span>
								<span className="sr-only">, </span>
								<span className={`text-xs leading-tight mt-0.5 ${active ? 'text-gray-200' : 'text-gray-600'}`}>
									{r.scope}
								</span>
							</Link>
						</li>
					)
				})}
			</ul>
		</nav>
	)
}

function ScaleHeader() {
	return (
		<div className="grid grid-cols-3 gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
			{LEVEL_IDS.map((id) => (
				<span key={id} className="flex items-center gap-1">
					<span className={`w-2 h-2 rounded-full ${LEVELS[id].bar}`} aria-hidden />
					{LEVELS[id].label}
				</span>
			))}
		</div>
	)
}

// A level is a string, or a list of { value, when } (Agitação Marítima's red
// depends on the tide) — stacked in the same cell.
function cellTitle(label, cell, unit) {
	return Array.isArray(cell)
		? `${label}: ${cell.map((c) => `${c.value} ${unit} (${c.when})`).join(' ou ')}`
		: `${label}: ${cell} ${unit}`
}

function ThresholdRow({ row }) {
	return (
		<div>
			{row.note && <p className="text-xs font-medium text-gray-600 mb-1">{row.note}</p>}
			<div className="grid grid-cols-3 gap-1.5">
				{LEVEL_IDS.map((id) => (
					<div
						key={id}
						className={`rounded-md px-2 py-2 text-center ${LEVELS[id].chip}`}
						title={cellTitle(LEVELS[id].label, row[id], row.unit)}
					>
						{Array.isArray(row[id]) ? (
							row[id].map((c, i) => (
								<span key={i} className={`block ${i ? 'mt-1' : ''}`}>
									<span className="block text-base font-bold tabular-nums leading-tight whitespace-nowrap">
										{c.value}
									</span>
									<span className="block text-[11px] leading-tight">{c.when}</span>
								</span>
							))
						) : (
							<span className="block text-base font-bold tabular-nums leading-tight whitespace-nowrap">
								{row[id]}
							</span>
						)}
						<span className="block text-[11px]">{row.unit}</span>
					</div>
				))}
			</div>
		</div>
	)
}

function LevelTexts({ texts }) {
	return (
		<ul className="list-none m-0 p-0 space-y-2">
			{LEVEL_IDS.map((id) => (
				<li key={id} className="flex gap-2.5">
					<span className={`shrink-0 w-1.5 rounded-full ${LEVELS[id].bar}`} aria-hidden />
					<p className="text-sm text-gray-700 leading-snug m-0">
						<strong className={`font-semibold ${LEVELS[id].text}`}>{LEVELS[id].label}.</strong>{' '}
						{texts[id]}
					</p>
				</li>
			))}
		</ul>
	)
}

function TypeCard({ item }) {
	const meta = warningTypeMeta(item.type)
	return (
		<article className="bg-surface border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col gap-3">
			<header className="flex items-start gap-3">
				<div className="shrink-0 w-10 h-10 rounded-lg bg-gray-900 text-gray-50 flex items-center justify-center">
					<TypeIcon type={item.type} />
				</div>
				<div className="min-w-0">
					<h3 className="font-bold text-gray-900 leading-tight">{meta.label ?? item.type}</h3>
					<p className="text-xs text-gray-500 mt-0.5">{item.parameter}</p>
				</div>
			</header>

			{item.thunder ? (
				<>
					<p className="text-xs text-gray-500 m-0">Fenómenos esperados por nível de aviso:</p>
					<LevelTexts texts={THUNDER_PHENOMENA} />
				</>
			) : (
				<>
					<ScaleHeader />
					{item.rows.map((row, i) => (
						<ThresholdRow key={i} row={row} />
					))}
				</>
			)}

			{item.formula && <p className="text-xs text-gray-600 leading-snug m-0">{item.formula}</p>}
			{item.footnotes?.map((f) => (
				<p key={f} className="text-xs text-gray-500 leading-snug m-0">
					{f}
				</p>
			))}

			{item.type === 'Neve' && (
				<details className="group text-sm">
					<summary className="cursor-pointer text-primary-700 font-medium select-none">
						Impactos prováveis
					</summary>
					<div className="mt-2">
						<LevelTexts texts={SNOW_IMPACTS} />
					</div>
				</details>
			)}
		</article>
	)
}

function TemperatureTable({ region }) {
	const heat = warningTypeMeta('Tempo Quente')
	const cold = warningTypeMeta('Tempo Frio')
	const cell = 'px-2 py-1.5 text-center tabular-nums whitespace-nowrap'
	const head = (id) => `${cell} text-[10px] font-semibold uppercase tracking-wider ${LEVELS[id].chip}`

	return (
		<section className="mt-6 bg-surface border border-gray-200 rounded-lg shadow-sm overflow-hidden">
			<header className="p-4 pb-3">
				<h3 className="font-bold text-gray-900">Tempo Frio e Tempo Quente por {region.areaLabel.toLowerCase()}</h3>
				<p className="text-xs text-gray-500 mt-0.5">
					Temperatura mínima (frio) e máxima (quente), em °C, com duração ≥ 48 horas. Os limiares
					dependem do clima habitual de cada {region.areaLabel.toLowerCase()}.
				</p>
			</header>
			<div
				className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-600"
				tabIndex={0}
				role="region"
				aria-label={`Tempo Frio e Tempo Quente por ${region.areaLabel.toLowerCase()}`}
			>
				<table className="w-full text-sm border-collapse">
					<thead>
						<tr className="text-xs text-gray-600">
							<th className="text-left font-semibold px-4 py-2" rowSpan={2}>
								{region.areaLabel}
							</th>
							<th className="font-semibold px-2 py-2 border-l border-gray-100" colSpan={3}>
								<i className={`fas ${cold.icon} mr-1.5 text-sky-600 dark:text-sky-400`} aria-hidden />
								Tempo Frio · mínima
							</th>
							<th className="font-semibold px-2 py-2 border-l border-gray-100" colSpan={3}>
								<i className={`fas ${heat.icon} mr-1.5 text-red-600 dark:text-red-400`} aria-hidden />
								Tempo Quente · máxima
							</th>
						</tr>
						<tr>
							{[...LEVEL_IDS, ...LEVEL_IDS].map((id, i) => (
								<th key={i} className={head(id)}>
									{LEVELS[id].label}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{region.temperatures.map(([name, min, max]) => (
							<tr key={name} className="border-t border-gray-100 even:bg-gray-50/60">
								<th scope="row" className="text-left font-medium text-gray-900 px-4 py-1.5 whitespace-nowrap">
									{name}
								</th>
								{min.map((v, i) => (
									<td key={`min${i}`} className={`${cell} ${i === 0 ? 'border-l border-gray-100' : ''}`}>
										{v}
									</td>
								))}
								{max.map((v, i) => (
									<td key={`max${i}`} className={`${cell} ${i === 0 ? 'border-l border-gray-100' : ''}`}>
										{v}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	)
}

function formatConsulted(iso) {
	const [y, m, d] = iso.split('-').map(Number)
	return new Date(y, m - 1, d).toLocaleDateString('pt-PT', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	})
}

export default function CriteriosPage() {
	usePageTitle(`${PAGE_META['/criterios'].title} · Avisos.pt`, {
		description: PAGE_META['/criterios'].description,
	})

	const [searchParams] = useSearchParams()
	const region =
		CRITERIA_REGIONS.find((r) => r.key === searchParams.get('regiao')) ?? CRITERIA_REGIONS[0]

	const cards = region.types.filter((t) => !t.temperature)

	return (
		<Layout>
			<div className="px-4 mt-6">
				<header>
					<h1 className="text-2xl font-bold text-gray-900 tracking-tight">
						Critérios de emissão de avisos
					</h1>
					<p className="mt-2 text-sm text-gray-600 leading-relaxed max-w-3xl">
						O IPMA emite avisos meteorológicos sempre que prevê ou observa fenómenos adversos
						que, nas próximas 72 horas, possam causar danos ou prejuízos. Os avisos são
						emitidos por distrito (e por região nas ilhas), e a cor reflete a intensidade do
						fenómeno. Quando há avisos para vários fenómenos, a região fica com a cor do mais
						grave.
					</p>
				</header>

				<LevelMeaning />

				<section className="mt-10" aria-labelledby="limiares">
					<h2 id="limiares" className="text-lg font-bold text-gray-900">
						Limiares por tipo de aviso
					</h2>
					<p className="mt-1 text-sm text-gray-600">
						Os limiares são diferentes no Continente, na Madeira e nos Açores. Escolha a região:
					</p>
					<RegionPicker selected={region.key} />
					<p role="status" className="mt-4 text-sm font-semibold text-gray-900">
						A mostrar os critérios {region.of}
					</p>

					<div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
						{cards.map((item) => (
							<TypeCard key={item.type} item={item} />
						))}
					</div>

					<TemperatureTable region={region} />
				</section>

				<aside className="mt-8 rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm text-gray-600 leading-relaxed">
					<p className="m-0">
						<i className="fas fa-circle-info mr-1.5 text-gray-400" aria-hidden />
						Perante a emissão de avisos, siga as recomendações e medidas de autoproteção da{' '}
						<a href="https://www.prociv.gov.pt" className="text-primary-700 underline" target="_blank" rel="noreferrer">
							ANEPC
						</a>
						{' '}e, em situações de frio ou calor, da{' '}
						<a href="https://www.dgs.pt" className="text-primary-700 underline" target="_blank" rel="noreferrer">
							DGS
						</a>
						.
					</p>
					<p className="mt-2 mb-0 text-xs text-gray-500">
						Fonte:{' '}
						<a href={CRITERIA_SOURCE_URL} className="underline" target="_blank" rel="noreferrer">
							IPMA — Critérios de emissão dos avisos meteorológicos
						</a>{' '}
						e{' '}
						<a href={CRITERIA_GUIDE_URL} className="underline" target="_blank" rel="noreferrer">
							Guia de utilização
						</a>
						, consultados a {formatConsulted(CRITERIA_CONSULTED_AT)}; agitação marítima segundo a{' '}
						<a href={SEA_CRITERIA_NEWS_URL} className="underline" target="_blank" rel="noreferrer">
							revisão em vigor desde 17 de dezembro de 2026
						</a>
						. Em caso de diferença,
						prevalece a informação do IPMA.
					</p>
				</aside>
			</div>
		</Layout>
	)
}
