
import { useEffect, useState } from 'react'
import './App.css'

type Settings = {
  enabled: boolean
  volume: number
  spatialIntensity: number
  speech: boolean
  explorationMode: boolean
}

const defaultSettings: Settings = {
  enabled: true,
  volume: 60,
  spatialIntensity: 70,
  speech: false,
  explorationMode: false,
}

function App() {
  const [settings, setSettings] = useState<Settings>(defaultSettings)

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get('auraSettings', (result) => {
        if (result.auraSettings) {
          setSettings({ ...defaultSettings, ...result.auraSettings })
        }
      })
    }
  }, [])

  function updateSettings<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    const updated = { ...settings, [key]: value }
    setSettings(updated)

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ auraSettings: updated })
    }
  }

  function playTestSound() {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext?: typeof AudioContext
        }).webkitAudioContext

      if (!AudioContextClass) return

      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gain = context.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.value = 660
      gain.gain.setValueAtTime(0.0001, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0001, settings.volume / 100 * 0.15),
        context.currentTime + 0.05
      )
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.65
      )

      oscillator.connect(gain)
      gain.connect(context.destination)

      oscillator.start()
      oscillator.stop(context.currentTime + 0.7)
      oscillator.onended = () => context.close()
    } catch (error) {
      console.error('AuraStream test sound failed:', error)
    }
  }

  return (
    <main className="dashboard">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <h1>AuraStream</h1>
            <p>Spatial audio accessibility</p>
          </div>
        </div>
        <span className="version">BETA 1.0</span>
      </header>

      <section className="status-card">
        <div>
          <span className="eyebrow">SYSTEM STATUS</span>
          <h2>{settings.enabled ? 'AuraStream is on' : 'AuraStream is off'}</h2>
          <p>
            {settings.enabled
              ? 'Your audio interface is enabled.'
              : 'Turn it on to enable your audio interface.'}
          </p>
        </div>
        <button
          className={`toggle ${settings.enabled ? 'active' : ''}`}
          onClick={() => updateSettings('enabled', !settings.enabled)}
          aria-label="Toggle AuraStream"
          aria-pressed={settings.enabled}
        >
          <span />
        </button>
      </section>

      <section className="controls">
        <h2>Audio settings</h2>

        <div className="setting">
          <div className="setting-heading">
            <label htmlFor="volume">Audio volume</label>
            <strong>{settings.volume}%</strong>
          </div>
          <input
            id="volume"
            type="range"
            min="0"
            max="100"
            value={settings.volume}
            onChange={(event) =>
              updateSettings('volume', Number(event.target.value))
            }
          />
          <p>Adjust the loudness of audio cues.</p>
        </div>

        <div className="setting">
          <div className="setting-heading">
            <label htmlFor="spatial">Spatial intensity</label>
            <strong>{settings.spatialIntensity}%</strong>
          </div>
          <input
            id="spatial"
            type="range"
            min="0"
            max="100"
            value={settings.spatialIntensity}
            onChange={(event) =>
              updateSettings('spatialIntensity', Number(event.target.value))
            }
          />
          <p>Adjust the strength of left-right audio positioning.</p>
        </div>
      </section>

      <section className="features">
        <h2>Accessibility features</h2>

        <div className="feature-row">
          <div>
            <h3>Speech descriptions</h3>
            <p>Read accessible element labels aloud.</p>
          </div>
          <button
            className={`toggle ${settings.speech ? 'active' : ''}`}
            onClick={() => updateSettings('speech', !settings.speech)}
            aria-label="Toggle speech descriptions"
            aria-pressed={settings.speech}
          >
            <span />
          </button>
        </div>

        <div className="feature-row">
          <div>
            <h3>Exploration mode</h3>
            <p>Explore webpage elements beyond keyboard focus.</p>
          </div>
          <button
            className={`toggle ${settings.explorationMode ? 'active' : ''}`}
            onClick={() =>
              updateSettings('explorationMode', !settings.explorationMode)
            }
            aria-label="Toggle exploration mode"
            aria-pressed={settings.explorationMode}
          >
            <span />
          </button>
        </div>
      </section>

      <button
        className="test-button"
        onClick={playTestSound}
        disabled={!settings.enabled}
      >
        <span>▶</span> Test audio cue
      </button>

      <footer>
        <span>AuraStream · Experimental prototype</span>
        <span>Built for accessible exploration</span>
      </footer>
    </main>
  )
}

export default App
