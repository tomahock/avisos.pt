import { LEVELS } from '../../data/levels.js'
import { SEA_BAND_KM } from '../../data/seaAreas.js'

const ORDER = ['red', 'orange', 'yellow']

function Item({ children }) {
	return <li className="flex items-center gap-1.5">{children}</li>
}

// Compact strip under the continental map, never over it: a box on the map
// sits above Leaflet's panes (own stacking context), so it covered the
// popups' close button, and auto-pan can't avoid what it doesn't know (#50).
export default function MapLegend({ showSpain = false }) {
	return (
		<div className="border-t border-gray-200 bg-surface px-3 py-2 text-xs text-gray-700" data-testid="map-legend">
			<ul className="flex flex-wrap items-center gap-x-4 gap-y-1 m-0 p-0 list-none" aria-label="Legenda do mapa">
				{ORDER.map((id) => (
					<Item key={id}>
						<span className="inline-block w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: LEVELS[id].fill }} aria-hidden />
						<span>
							<span className="sr-only">Aviso </span>
							{LEVELS[id].label}
						</span>
					</Item>
				))}
				<Item>
					<span className="inline-block w-3 h-3 rounded-sm shrink-0 border border-gray-300 bg-surface" aria-hidden />
					<span>Sem aviso</span>
				</Item>
				<Item>
					<i className="fas fa-water text-gray-500" aria-hidden />
					<span>Faixa no mar ({SEA_BAND_KM} km): agitação marítima</span>
				</Item>
				{showSpain && (
					<Item>
						<span className="inline-block w-3 h-3 rounded-sm shrink-0 border border-[#57534e] bg-[#a8a29e]/35 dark:border-[#a8a29e]" aria-hidden />
						<span>Espanha: avisos da AEMET</span>
					</Item>
				)}
			</ul>
		</div>
	)
}
