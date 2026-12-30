import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import BouquetLoading from './scenes/BouquetLoading'
import { flowers } from './data/flowers'
import { accessSettings, bouquetLetter, musicSettings, pagePhotos, scrapbookLetters, scrapbookPhotos } from './data/personalization'
import './App.css'

const BouquetChapter = lazy(() => import('./scenes/BouquetChapter'))

const birds = [
  { x: '17%', y: '24%', scale: .8, delay: '0s' },
  { x: '25%', y: '18%', scale: .55, delay: '-1s' },
  { x: '73%', y: '21%', scale: .7, delay: '-2.2s' },
  { x: '82%', y: '30%', scale: .5, delay: '-.7s' },
]

const flowerSpots = [
  { flowerId: 'peony', top: '26%', left: '17%', clue: 'beside the low stone path' },
  { flowerId: 'hydrangea', top: '17%', left: '57%', clue: 'near the glasshouse arch' },
  { flowerId: 'tiger-lily', top: '47%', left: '78%', clue: 'by the sunny corner' },
  { flowerId: 'flame-lily', top: '69%', left: '58%', clue: 'under the hanging leaves' },
  { flowerId: 'blue-tulip', top: '58%', left: '28%', clue: 'along the winding path' },
  { flowerId: 'lily-valley', top: '34%', left: '43%', clue: 'close to the little gate' },
]

function SkyBirds() {
  return <div className="sky-birds" aria-hidden="true">
    {birds.map((bird, index) => <svg key={index} style={{ left: bird.x, top: bird.y, animationDelay: bird.delay, transform: `scale(${bird.scale})` }} viewBox="0 0 40 18">
      <path d="M2 14 Q10 3 19 12 Q28 3 38 14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>)}
  </div>
}

function MusicPlayer() {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const source = musicSettings.source

  useEffect(() => {
    const element = audio.current
    if (!source || !element) return undefined
    element.volume = musicSettings.volume
    const start = () => element.play().then(() => setPlaying(true)).catch(() => {})
    const unlock = () => { start() }
    start()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [source])

  if (!source) return null

  const toggle = async () => {
    if (!audio.current) return
    if (audio.current.paused) {
      try {
        await audio.current.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    } else {
      audio.current.pause()
      setPlaying(false)
    }
  }

  return <div className="music-player">
    <audio ref={audio} src={source} loop preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause music' : 'Play music'}>
      <span aria-hidden="true">{playing ? '♫' : '♪'}</span>{playing ? 'Music on' : 'Play music'}
    </button>
  </div>
}

function PhotoStar() {
  return <svg className="photo-star" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 5 39 25 59 32 39 39 32 59 25 39 5 32 25 25Z" />
  </svg>
}

function PasswordGate({ failedAttempts, onAttempt }) {
  const [password, setPassword] = useState('')
  const locked = failedAttempts >= accessSettings.maximumAttempts
  const message = failedAttempts ? accessSettings.failedAttemptMessages[failedAttempts - 1] : ''

  return <main className="password-page">
    <header className="site-header">
      <span className="brand"><span className="brand__mark">✿</span> Our little glasshouse</span>
      <span className="header-note">glue song by beabadoobee</span>
    </header>
    <section className="password-card" aria-labelledby="password-title">
      <span className="password-flower" aria-hidden="true">✿</span>
      <p className="eyebrow">A LITTLE DOOR AT GOLDEN HOUR</p>
      <h1 id="password-title">A garden just for you.</h1>
      <p className="password-intro">Enter the little password to step inside.</p>
      <form className="password-form" onSubmit={(event) => { event.preventDefault(); onAttempt(password); setPassword('') }}>
        <label htmlFor="garden-password">The password</label>
        <div className="password-entry">
          <input id="garden-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={6} placeholder="Six numbers" disabled={locked} />
          <button type="submit" disabled={locked || password.length === 0}>Enter <span aria-hidden="true">↗</span></button>
        </div>
      </form>
      {message && <p className={`password-message${locked ? ' is-locked' : ''}`} role="status">{message}</p>}
      {failedAttempts > 0 && <div className="password-hint" role="note"><span aria-hidden="true">✧</span><div><strong>A little hint</strong><p>{accessSettings.hintMessage}</p></div></div>}
      <p className="password-attempts">{locked ? 'The little door is resting for now.' : `${accessSettings.maximumAttempts - failedAttempts} ${accessSettings.maximumAttempts - failedAttempts === 1 ? 'try' : 'tries'} left`}</p>
    </section>
    <footer className="welcome-footer"><span>Take your time. There is no wrong way to explore.</span><span>✧</span></footer>
  </main>
}

function WelcomeView({ onStart }) {
  return <>
    <header className="site-header">
      <span className="brand"><span className="brand__mark">✿</span> Our little glasshouse</span>
      <span className="header-note">a small world, just for you</span>
    </header>
    <main className="welcome-page" id="home">
      <section className="welcome-copy">
        <p className="eyebrow"><span /> THE SUN IS SETTING. THE GARDEN IS WAKING.</p>
        <h1>A little experience<br />to <em>get lost in.</em></h1>
        <p className="welcome-copy__body">A garden full of curious flowers, tiny discoveries and little memories hidden waiting to be found.</p>
        <button className="start-button" onClick={onStart}><span>Wander inside</span><b aria-hidden="true">↗</b></button>
        <p className="welcome-copy__hint">Tap around. There are little things tucked everywhere, especially the stars, just saying.</p>
      </section>
      <aside className="welcome-note"><span className="welcome-note__icon">☼</span><span>GOLDEN HOUR<br />IN THE GARDEN</span></aside>
    </main>
    <footer className="welcome-footer"><span>Take your time. There is no wrong way to explore.</span><span>01 <i /> 05</span></footer>
  </>
}

function GardenView({ found, selected, onPick, onBack, onBouquet }) {
  const progress = found.length
  const discovered = flowers.filter((flower) => found.includes(flower.id))
  const lastFound = flowers.find((flower) => flower.id === selected)

  return <main className="garden-page">
    <header className="site-header">
      <span className="brand"><span className="brand__mark">✿</span> Our little glasshouse</span>
      <button className="text-button" onClick={onBack}>Back to the welcome ↶</button>
    </header>
    <section className="garden-heading">
      <p className="eyebrow">A tiny garden quest</p>
      <h1>Find the flowers.<br /><em>Keep the little moments.</em></h1>
      <p className="garden-intro">Six blooms are hiding around the glasshouse. Find each one to fill your flower collection.</p>
    </section>
    <div className="garden-layout">
      <section className="garden-search" aria-label="Search the glasshouse garden">
        <div className="search-map-art" aria-hidden="true"><span className="search-path search-path--one" /><span className="search-path search-path--two" /><span className="garden-map-label">THE GLASSHOUSE GARDEN</span><span className="map-sun-mark">☼</span><span className="map-leaf-mark map-leaf-mark--one">✦</span><span className="map-leaf-mark map-leaf-mark--two">✦</span></div>
        <p className="search-instruction">Look closely. A little bloom is waiting somewhere in each quiet corner.</p>
        <div className="hidden-blooms">
          {flowerSpots.map((spot) => {
            const flower = flowers.find((entry) => entry.id === spot.flowerId)
            if (found.includes(spot.flowerId)) return null
            return <button key={spot.flowerId} className="hidden-bloom" style={{ top: spot.top, left: spot.left, '--bloom-color': flower.color }} onClick={() => onPick(spot.flowerId)} aria-label={`Search ${spot.clue}`} title="A little flower is hiding here">✿</button>
          })}
        </div>
      </section>
      <aside className="garden-collection" aria-label="Flower collection">
        <div className="collection-heading"><div><p className="eyebrow">YOUR LITTLE COLLECTION</p><h2>Found blooms</h2></div><strong>{progress}<i>/</i>{flowers.length}</strong></div>
        <div className="progress-track" role="progressbar" aria-label="Flowers found" aria-valuemin="0" aria-valuemax={flowers.length} aria-valuenow={progress}><span style={{ width: `${(progress / flowers.length) * 100}%` }} /></div>
        {lastFound && <div className="latest-discovery" role="status"><span aria-hidden="true">✦</span><p><strong>{lastFound.name}</strong><br />{lastFound.note}</p></div>}
        <div className="collection-cards">
          {discovered.length ? discovered.map((flower) => <button key={flower.id} className={`collection-card${selected === flower.id ? ' is-selected' : ''}`} onClick={() => onPick(flower.id)} aria-pressed={selected === flower.id}>
            <span className="collection-card__flower" style={{ color: flower.color }} aria-hidden="true">✿</span><span><strong>{flower.name}</strong><small>{flower.kind}</small></span><span className="collection-card__check" aria-hidden="true">✓</span>
          </button>) : <p className="collection-empty">Your found flowers will gather here, one by one.</p>}
        </div>
        {progress === flowers.length && <div className="all-found" role="status"><span>✦</span> Every bloom found. The whole bouquet is ready.<button onClick={onBouquet}>See the bouquet ↗</button></div>}
      </aside>
    </div>
    <footer className="garden-footer"><span>Watch for the little birds; they know the way.</span><span>02 <i /> 05</span></footer>
  </main>
}

function PhotoSprinkles({ page, onOpen }) {
  return <div className={`photo-sprinkles photo-sprinkles--${page}`} aria-label="Little photo memories">
    {(pagePhotos[page] || []).map((item) => <button key={item.id} className="photo-sprinkle" style={item.position} onClick={() => onOpen({ type: 'photo', item })} aria-label={`Reveal photo: ${item.caption}`} title={`Tap to reveal: ${item.caption}`}>
      <PhotoStar />
    </button>)}
  </div>
}

function ScrapbookPage({ foundLetters, onFindLetter, onOpenPhoto, onBack, onBackToFlowers }) {
  return <main className="scrapbook-page">
    <header className="site-header">
      <span className="brand"><span className="brand__mark">✿</span> The little glasshouse</span>
      <button className="text-button" onClick={onBack}>Back to the bouquet ↶</button>
    </header>
    <section className="scrapbook-heading">
      <p className="eyebrow">A PAGE FULL OF LITTLE THINGS</p>
      <h1>Our tiny <em>scrapbook.</em></h1>
      <p>Twenty-four little places for pictures, and six letters tucked between the pages.</p>
      <div className="letter-progress" aria-live="polite"><span aria-hidden="true">✉</span> Letters found <strong>{foundLetters.length} / {scrapbookLetters.length}</strong></div>
    </section>
    <section className="scrapbook-grid" aria-label="Photo scrapbook">
      {scrapbookPhotos.map((item, index) => <button key={item.id} className={`scrapbook-photo scrapbook-photo--${index % 4}`} onClick={() => onOpenPhoto({ type: 'photo', item })} aria-label={`Reveal ${item.caption}: ${item.note}`} title={`Tap to reveal: ${item.caption}`}>
        <span className="scrapbook-photo__icon"><PhotoStar /></span>
        <span className="scrapbook-photo__label">{item.caption}</span>
        <small>Tap to reveal</small>
        <span className="scrapbook-photo__pin" aria-hidden="true">✦</span>
      </button>)}
    </section>
    <div className="hidden-letters" aria-label="Hidden letters">
      {scrapbookLetters.map((letter, index) => <button key={letter.id} className={`hidden-letter${foundLetters.includes(letter.id) ? ' is-found' : ''}`} style={letter.position} onClick={() => onFindLetter(letter)} aria-label={foundLetters.includes(letter.id) ? `${letter.title}, found` : 'A tiny letter is tucked here'} title="A folded note is hiding here"><span aria-hidden="true">{foundLetters.includes(letter.id) ? '✉' : '✧'}</span><i>{index + 1}</i></button>)}
    </div>
    <div className="scrapbook-footer-actions"><p>Some memories are easier to find when you look twice.</p><button className="start-button" onClick={onBackToFlowers}><span>Visit the flowers again</span><b aria-hidden="true">↶</b></button></div>
    <footer className="garden-footer"><span>Keep the little moments close.</span><span>04 <i /> 05</span></footer>
  </main>
}

function MemoryModal({ memory, onClose }) {
  if (!memory) return null
  const { item } = memory
  return <div className="memory-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className={`memory-modal${memory.type === 'letter' ? ' memory-modal--letter' : ''}`} role="dialog" aria-modal="true" aria-labelledby="memory-modal-title">
      <button className="memory-modal__close" onClick={onClose} aria-label="Close memory">×</button>
      {memory.type === 'letter' ? <span className="memory-modal__letter-mark" aria-hidden="true">✉</span> : item.image ? <img className="memory-modal__image" src={item.image} alt={item.caption} /> : <div className="memory-modal__empty" aria-hidden="true">✧</div>}
      <p className="eyebrow">{memory.type === 'letter' ? 'A NOTE FOUND BETWEEN THE PAGES' : 'A LITTLE MEMORY'}</p>
      <h2 id="memory-modal-title">{item.title || item.caption}</h2>
      <p>{item.note}</p>
      <button className="memory-modal__done" onClick={onClose}>Keep it close <span aria-hidden="true">✧</span></button>
    </section>
  </div>
}

function App() {
  const [scene, setScene] = useState('password')
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [found, setFound] = useState([])
  const [selected, setSelected] = useState(null)
  const [foundLetters, setFoundLetters] = useState([])
  const [memory, setMemory] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [scene])

  const attemptPassword = (guess) => {
    if (guess === accessSettings.password) {
      setScene('welcome')
      return
    }
    setFailedAttempts((current) => Math.min(accessSettings.maximumAttempts, current + 1))
  }

  const pickFlower = (flowerId) => {
    setSelected(flowerId)
    if (flowerId) setFound((current) => current.includes(flowerId) ? current : [...current, flowerId])
  }

  const openLetter = (letter) => {
    setFoundLetters((current) => current.includes(letter.id) ? current : [...current, letter.id])
    setMemory({ type: 'letter', item: letter })
  }

  return <div className={`experience experience--${scene}`}>
    <MusicPlayer />
    <div className="sunset-sky" aria-hidden="true"><span className="sun" /><span className="sky-haze" /><SkyBirds /></div>
    <div className="landscape" aria-hidden="true"><span className="hill hill--back" /><span className="hill hill--front" /><span className="garden-lights" /></div>
    <div className="glasshouse" aria-hidden="true"><span className="glasshouse__arch" /><span className="glasshouse__crossbar glasshouse__crossbar--one" /><span className="glasshouse__crossbar glasshouse__crossbar--two" /><span className="glasshouse__post glasshouse__post--one" /><span className="glasshouse__post glasshouse__post--two" /><span className="glasshouse__post glasshouse__post--three" /></div>
    <div className="soft-grain" aria-hidden="true" />

    {scene === 'password' ? <PasswordGate failedAttempts={failedAttempts} onAttempt={attemptPassword} />
      : scene === 'welcome' ? <WelcomeView onStart={() => setScene('garden')} />
        : scene === 'garden' ? <GardenView found={found} selected={selected} onPick={pickFlower} onBack={() => setScene('welcome')} onBouquet={() => setScene('loading')} />
          : scene === 'loading' ? <BouquetLoading onComplete={() => setScene('bouquet')} />
            : scene === 'scrapbook' ? <ScrapbookPage foundLetters={foundLetters} onFindLetter={openLetter} onOpenPhoto={setMemory} onBack={() => setScene('bouquet')} onBackToFlowers={() => setScene('garden')} />
              : <Suspense fallback={<main className="chapter-loading">Gathering the flowers…</main>}><BouquetChapter onBack={() => setScene('garden')} onScrapbook={() => setScene('scrapbook')} onOpenLetter={() => setMemory({ type: 'letter', item: bouquetLetter })} /></Suspense>}

    <PhotoSprinkles page={scene} onOpen={setMemory} />
    <MemoryModal memory={memory} onClose={() => setMemory(null)} />
  </div>
}

export default App
