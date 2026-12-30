import { useState } from 'react'
import BouquetScene from '../components/PixelBouquetScene'
import { flowers } from '../data/flowers'

const butterflyPalettes = [
  ['#6c9acc', '#aac8df', '#dfc678', '#40585c'],
  ['#819b82', '#b9c9a7', '#e1c477', '#4c5f54'],
  ['#847db7', '#c1bce0', '#e5cf89', '#4c5366'],
  ['#7ea8b5', '#b7d4cf', '#e2bd71', '#4a5b5e'],
  ['#7088be', '#aebde0', '#d9c489', '#465567'],
]

const butterflyPositions = [
  { top: '15%', left: '7%' },
  { top: '28%', right: '8%' },
  { top: '49%', left: '3%' },
  { top: '63%', right: '5%' },
  { top: '79%', left: '18%' },
]

function ScreenButterfly({ index, position, colors }) {
  const [paused, setPaused] = useState(false)
  return <button
    className={`pixel-butterfly pixel-butterfly--${index + 1}${paused ? ' is-paused' : ''}`}
    style={position}
    type="button"
    aria-pressed={paused}
    aria-label={`${paused ? 'Resume' : 'Pause'} butterfly ${index + 1}`}
    onClick={() => setPaused((value) => !value)}
    title="Tap to pause or restart this butterfly"
  >
    <svg viewBox="0 0 40 32" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <g className="pixel-butterfly__wings">
        <rect x="4" y="5" width="8" height="6" fill={colors[0]} />
        <rect x="2" y="11" width="12" height="7" fill={colors[1]} />
        <rect x="7" y="18" width="7" height="5" fill={colors[0]} />
        <rect x="28" y="5" width="8" height="6" fill={colors[0]} />
        <rect x="26" y="11" width="12" height="7" fill={colors[1]} />
        <rect x="26" y="18" width="7" height="5" fill={colors[0]} />
        <rect x="6" y="12" width="3" height="3" fill={colors[2]} />
        <rect x="31" y="12" width="3" height="3" fill={colors[2]} />
      </g>
      <rect x="18" y="8" width="4" height="16" fill={colors[3]} />
      <rect x="17" y="5" width="2" height="4" fill={colors[3]} />
      <rect x="21" y="5" width="2" height="4" fill={colors[3]} />
      <rect x="16" y="24" width="3" height="4" fill={colors[3]} />
      <rect x="21" y="24" width="3" height="4" fill={colors[3]} />
    </svg>
  </button>
}

export default function BouquetChapter({ onBack, onScrapbook, onOpenLetter }) {
  const [selectedId, setSelectedId] = useState(null)
  const [autoRotate, setAutoRotate] = useState(false)
  const [introRotate, setIntroRotate] = useState(true)
  const [letterFound, setLetterFound] = useState(false)
  const selected = flowers.find((flower) => flower.id === selectedId)

  return <main className="bouquet-page">
    <header className="site-header">
      <a className="brand" href="#garden" onClick={onBack}><span className="brand__mark">✿</span> The little glasshouse</a>
      <button className="text-button" onClick={onBack}>Back to the flower quest ↶</button>
    </header>
    <section className="bouquet-heading">
      <p className="eyebrow">THE FLOWERS HAVE FOUND EACH OTHER</p>
      <h1>Look at what <em>you've gathered.</em></h1>
      <p>Drag to turn the bouquet. Scroll or pinch to zoom. Yes its 3D, yes i made a village on the platform below, didnt finish ilikuwa inasumbua, yes i busted my ass to learn 3D and create this - with a bit/lots of AI help debugging - as you continue to shout at me and yes u can also tap a butterfly to stop it, dk y but yea.</p>
    </section>
    <section className="bouquet-stage" aria-label="Interactive 3D bouquet">
      <div className="stage-sun" aria-hidden="true" />
      <div className="stage-bird stage-bird--one" aria-hidden="true"><svg viewBox="0 0 40 18"><path d="M2 14Q10 3 19 12Q28 3 38 14" /></svg></div>
      <div className="stage-bird stage-bird--two" aria-hidden="true"><svg viewBox="0 0 40 18"><path d="M2 14Q10 3 19 12Q28 3 38 14" /></svg></div>
      <div className="butterfly-swarm" role="group" aria-label="Interactive pixel butterflies">
        {butterflyPositions.map((position, index) => <ScreenButterfly key={index} index={index} position={position} colors={butterflyPalettes[index]} />)}
      </div>
      <button className="stage-control" onClick={() => { setIntroRotate(false); setAutoRotate((value) => !value) }} aria-pressed={autoRotate || introRotate}>
        {autoRotate || introRotate ? 'Pause the turn' : 'Let it turn'} <span aria-hidden="true">↻</span>
      </button>
      <button
        className={`hidden-letter bouquet-hidden-letter${letterFound ? ' is-found' : ''}`}
        style={{ top: '12%', left: '48%' }}
        type="button"
        onClick={() => { setLetterFound(true); onOpenLetter() }}
        aria-label={letterFound ? 'A little note for my Person, found' : 'A letter for the special lady'}
        title="A tiny letter is tucked beside the bouquet"
      ><span aria-hidden="true">{letterFound ? '✉' : '✧'}</span><i aria-hidden="true">✦</i></button>
      <BouquetScene onSelect={setSelectedId} autoRotate={autoRotate} introRotate={introRotate} onIntroComplete={setIntroRotate} />
      <div className="stage-caption">A small collection of your favorite things <span>✧</span></div>
    </section>
    {selected && <aside className="bouquet-detail" aria-live="polite">
      <span className="bouquet-detail__flower" style={{ color: selected.color }} aria-hidden="true">✿</span>
      <div><p>{selected.kind}</p><h2>{selected.name}</h2><span>{selected.note}</span></div>
      <button onClick={() => setSelectedId(null)} aria-label="Close flower details">×</button>
    </aside>}
    <div className="bouquet-next-row">
      <p>There are a few more little things tucked away.</p>
      <button className="start-button" onClick={onScrapbook}><span>Open the scrapbook</span><b aria-hidden="true">↗</b></button>
    </div>
    <footer className="garden-footer"><span>Golden hour, held still for a moment.</span><span>03 <i /> 05</span></footer>
  </main>
}
