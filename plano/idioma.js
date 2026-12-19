// Idioma: ?lang, si no el que se eligió en el portfolio (mismo dominio), si no inglés. Cada video carga su versión: base = es, en/ = en.
const html = document.documentElement
const qs = new URLSearchParams(location.search).get('lang')
const saved = (() => { try { return localStorage.getItem('lang') } catch { return null } })()
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const langBtn = document.querySelector('.lang')

function setLang(l) {
  html.lang = l
  try { localStorage.setItem('lang', l) } catch {}
  langBtn.dataset.next = l === 'es' ? 'en' : 'es'
  langBtn.setAttribute('aria-label', l === 'es' ? 'View in English' : 'Ver en español')
  document.querySelectorAll('video[data-base]').forEach(v => {
    const u = v.dataset.base + (l === 'en' ? 'en/' : '') + v.dataset.f
    if (v.getAttribute('src') === u + '.mp4') return
    const playing = !v.paused
    v.poster = u + '.webp'
    v.src = u + '.mp4'
    if (playing) v.play().catch(() => {})
  })
}
setLang(qs === 'es' || qs === 'en' ? qs : saved === 'es' ? 'es' : 'en')
langBtn.onclick = () => setLang(langBtn.dataset.next)

// los clips de cada sección corren solo a la vista y nunca con «reducir movimiento»
if (!reduce.matches) {
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .35 })
  document.querySelectorAll('video.loop').forEach(v => io.observe(v))
}

// el anuncio suena: solo arranca cuando se pulsa
const film = document.querySelector('.film'), fv = film.querySelector('video')
const toggle = () => fv.paused ? fv.play().catch(() => film.classList.add('err')) : fv.pause()
film.onclick = toggle
fv.onplay = () => film.classList.add('on')
fv.onpause = () => film.classList.remove('on')
document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
  film.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' })
  if (fv.paused) toggle()
})
