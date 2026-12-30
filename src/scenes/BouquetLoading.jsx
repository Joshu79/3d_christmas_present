import { useEffect, useState } from 'react'
import { revealDuration, revealMessages } from '../data/experience'

export default function BouquetLoading({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const startedAt = performance.now()
    let animationFrame

    const update = (now) => {
      const elapsed = now - startedAt
      const nextProgress = Math.min(100, Math.floor((elapsed / revealDuration) * 100))
      setProgress(nextProgress)
      setMessageIndex(Math.min(revealMessages.length - 1, Math.floor(elapsed / (revealDuration / revealMessages.length))))

      if (elapsed >= revealDuration) {
        onComplete()
        return
      }
      animationFrame = requestAnimationFrame(update)
    }

    animationFrame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animationFrame)
  }, [onComplete])

  return <main className="bouquet-loading" aria-live="polite">
    <div className="loading-sun" aria-hidden="true" />
    <div className="loading-birds" aria-hidden="true"><svg viewBox="0 0 40 18"><path d="M2 14Q10 3 19 12Q28 3 38 14" /></svg><svg viewBox="0 0 40 18"><path d="M2 14Q10 3 19 12Q28 3 38 14" /></svg></div>
    <div className="loading-card">
      <span className="loading-eyebrow">A LITTLE MOMENT IS TAKING SHAPE</span>
      <div className="loading-flower" aria-hidden="true">
        <svg className="loading-flower__spin" viewBox="0 0 100 100">
          <path className="loading-flower__petal" d="M50 52C34 46 32 32 39 19C45 8 55 8 61 19C68 32 66 46 50 52Z" />
          <path className="loading-flower__petal" d="M48 50C54 34 68 32 81 39C92 45 92 55 81 61C68 68 54 66 48 50Z" />
          <path className="loading-flower__petal" d="M50 48C66 54 68 68 61 81C55 92 45 92 39 81C32 68 34 54 50 48Z" />
          <path className="loading-flower__petal" d="M52 50C46 66 32 68 19 61C8 55 8 45 19 39C32 32 46 34 52 50Z" />
          <circle className="loading-flower__center" cx="50" cy="50" r="7" />
        </svg>
      </div>
      <p className="loading-message" key={messageIndex}>{revealMessages[messageIndex]}</p>
      <div className="loading-track" role="progressbar" aria-label="Preparing the bouquet" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="loading-meta"><span>YOUR GARDEN IS ALMOST READY</span><span>{String(Math.floor(progress)).padStart(2, '0')}%</span></div>
    </div>
    <span className="loading-footer">I LOVE YOU.</span>
  </main>
}
