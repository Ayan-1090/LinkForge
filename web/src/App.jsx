import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUpRight, Check, Clipboard, Copy, History, Link2, CircleHelp, X } from 'lucide-react'
import '@fontsource-variable/manrope'
import './style.css'

function Artwork() {
  return <svg className="art" viewBox="0 0 360 230" aria-hidden="true">
    <defs>
      <linearGradient id="purple" x2="0.3" y2="1">
        <stop stopColor="#dfd5ff"/><stop offset=".36" stopColor="#9071ff"/><stop offset=".83" stopColor="#5d36eb"/><stop offset="1" stopColor="#ac90ff"/>
      </linearGradient>
      <linearGradient id="mint" x2=".2" y2="1">
        <stop stopColor="#ebfff5"/><stop offset=".5" stopColor="#6aecc3"/><stop offset=".88" stopColor="#28bd9d"/><stop offset="1" stopColor="#92ffdf"/>
      </linearGradient>
      <clipPath id="cross"><rect x="118" y="115" width="76" height="70"/></clipPath>
      <g id="left" fill="none" strokeWidth="29">
        <rect x="42" y="76" width="158" height="90" rx="45" stroke="#4020b7"/>
        <rect x="42" y="70" width="158" height="90" rx="45" stroke="url(#purple)"/>
      </g>
    </defs>
    <g transform="rotate(-29 180 115)">
      <use href="#left"/>
      <g fill="none" strokeWidth="29">
        <rect x="160" y="76" width="158" height="90" rx="45" stroke="#178775"/>
        <rect x="160" y="70" width="158" height="90" rx="45" stroke="url(#mint)"/>
      </g>
      <use href="#left" clipPath="url(#cross)"/>
    </g>
    <path fill="#7041ff" d="M74 13q3 23 23 24-20 3-23 24-3-21-23-24 20-1 23-24M289 146q3 18 18 19-15 3-18 19-3-16-18-19 15-1 18-19"/>
    <circle cx="322" cy="132" r="6" fill="#46d9ac"/>
  </svg>
}

function CopyButton({ text }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      window.prompt('Copy this short URL', text)
    }
    setTimeout(() => setStatus(''), 2000)
  }
  return <button onClick={copy} aria-live="polite">{status ? <Check/> : <Copy/>}{status || 'Copy'}</button>
}

function App() {
  const [url, setUrl] = useState('')
  const [links, setLinks] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const help = React.useRef(null)
  async function paste() {
    try {
      setUrl(await navigator.clipboard.readText())
      setError('')
    } catch {
      setError('Clipboard unavailable. Paste directly into the URL field.')
    }
  }
  async function shorten(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() })
      })
      const { data, error } = await response.json()
      if (!response.ok) return setError(error || 'Unable to shorten that URL.')
      setLinks(previous => [data, ...previous.filter(link => link.code !== data.code)].slice(0, 20))
      setUrl('')
    } catch {
      setError('Could not reach LinkForge. Try again in a moment.')
    } finally {
      setBusy(false)
    }
  }
  return <>
    <header>
      <strong><i><Link2/></i>LinkForge</strong>
      <button onClick={() => help.current.showModal()}><CircleHelp/>How it works</button>
    </header>
    <main>
      <section>
        <Artwork/>
        <h1>Long URL.<br/><span>Short link.</span></h1>
        <p>Turn long URLs into clean, shareable links.</p>
      </section>
      <form onSubmit={shorten}>
        <label htmlFor="url">Destination URL</label>
        <div className="row">
          <div className="field">
            <Link2/>
            <input id="url" type="url" placeholder="https://example.com/your-long-url" required value={url}
              disabled={busy} onChange={event => { setUrl(event.target.value); setError('') }}/>
            <button type="button" onClick={paste} disabled={busy} aria-label="Paste URL"><Clipboard/><b>Paste</b></button>
          </div>
          <button disabled={busy} className="primary">{busy ? 'Shortening…' : 'Shorten link'}<ArrowRight/></button>
        </div>
        {error && <div role="alert">{error}</div>}
      </form>
      <h2><History/>Recent links</h2>
      <div aria-live="polite">
        {!links.length && <div className="empty"><Link2/>Links you shorten in this session will appear here.</div>}
        {links.map(link => <article key={link.code}>
          <div>
            <a href={link.shortUrl} target="_blank" rel="noreferrer">{link.shortUrl}<ArrowUpRight/></a>
            <small title={link.url}>{link.url}</small>
          </div>
          <CopyButton text={link.shortUrl}/>
        </article>)}
      </div>
    </main>
    <dialog ref={help} aria-label="How it works">
      <button aria-label="Close" onClick={() => help.current.close()}><X/></button>
      <h2>How it works</h2>
      <p>Paste a full HTTP or HTTPS URL, select Shorten link, then copy the new address from Recent links.</p>
      <p>Anyone with the short link can visit its destination. Refreshing clears this list. Links expire when the server restarts.</p>
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
