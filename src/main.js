import './style.css'

const GITHUB_USER = 'Ifrancolabs'
const DESTACADOS = ['pescarproyectos', 'sistemadegestion', 'marketingencriollo']

const VISTAS_CONFIG = [
  { id: 'inicio', elId: 'vista-inicio', btnId: 'btn-inicio', ratio: 0, umbral: 0 },
  { id: 'sobre-mi', elId: 'vista-sobre-mi', btnId: 'btn-sobre-mi', ratio: 0.32, umbral: 0.16 },
  { id: 'proyectos', elId: 'vista-proyectos', btnId: 'btn-proyectos', ratio: 0.64, umbral: 0.46 },
  { id: 'cv', elId: 'vista-cv', btnId: 'btn-cv', ratio: 1, umbral: 0.72 },
]

const vistas = VISTAS_CONFIG.map((cfg) => ({
  ...cfg,
  el: document.getElementById(cfg.elId),
  btn: document.getElementById(cfg.btnId),
}))

const scrollTrack = document.getElementById('scroll-track')
const gridProyectos = document.getElementById('grid-proyectos')

let vistaActiva = null
let vistaForzada = null
let timerForzada = null
let maxScrollCache = 0

function sincronizarAlturaScroll() {
  const vh = window.innerHeight
  if (scrollTrack) {
    scrollTrack.style.height = `${vistas.length * vh}px`
  }
  maxScrollCache = Math.max(1, document.documentElement.scrollHeight - vh)
}

function marcarNavActivo(nombre) {
  vistas.forEach(({ id, btn }) => {
    if (!btn) return
    const activa = id === nombre
    btn.classList.toggle('text-eggshell', activa)
    if (activa) {
      btn.setAttribute('aria-current', 'page')
    } else {
      btn.removeAttribute('aria-current')
    }
  })
}

function aplicarEstadoVista(nombre) {
  if (vistaActiva === nombre) return
  vistaActiva = nombre

  vistas.forEach(({ id, el }) => {
    if (!el) return
    const esActiva = id === nombre
    el.classList.toggle('vista-visible', esActiva)
    el.classList.toggle('vista-oculta', !esActiva)

    if (esActiva) {
      el.style.animation = 'none'
      void el.offsetWidth
      el.style.animation = ''
    }
  })

  marcarNavActivo(nombre)
}

function resolverVistaPorScroll() {
  const progreso = window.scrollY / maxScrollCache
  for (let i = vistas.length - 1; i >= 0; i--) {
    if (progreso >= vistas[i].umbral) {
      return vistas[i].id
    }
  }
  return 'inicio'
}

function actualizarVistas() {
  if (vistaForzada) return
  aplicarEstadoVista(resolverVistaPorScroll())
}

function liberarVistaForzada() {
  window.clearTimeout(timerForzada)
  vistaForzada = null
  actualizarVistas()
}

function irAVista(nombre) {
  const cfg = vistas.find((v) => v.id === nombre)
  if (!cfg) return

  vistaForzada = nombre
  aplicarEstadoVista(nombre)

  const destino = Math.min(maxScrollCache, maxScrollCache * cfg.ratio)
  window.scrollTo({ top: destino, behavior: 'smooth' })

  window.clearTimeout(timerForzada)
  timerForzada = window.setTimeout(liberarVistaForzada, 850)
}

function crearBadge(texto) {
  const span = document.createElement('span')
  span.className = 'rounded-md border border-slate-blue/30 bg-ink/80 px-2 py-1'
  span.textContent = texto
  return span
}

function crearTarjetaRepo(repo) {
  const article = document.createElement('article')
  article.className =
    'flex flex-col justify-between rounded-xl border border-slate-blue/40 bg-space/70 p-5 text-left backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-denim hover:shadow-lg hover:shadow-denim/15'

  const contenido = document.createElement('div')

  const titulo = document.createElement('h3')
  titulo.className = 'text-lg font-bold text-eggshell'
  titulo.textContent = repo.name

  const desc = document.createElement('p')
  desc.className = 'mt-2 line-clamp-3 text-sm leading-relaxed text-eggshell/75'
  desc.textContent = repo.description || 'Repositorio sin descripción todavía.'

  const tags = document.createElement('div')
  tags.className = 'mt-4 flex flex-wrap gap-2 text-xs font-medium text-denim'
  if (repo.language) tags.appendChild(crearBadge(repo.language))
  ;(repo.topics || []).slice(0, 2).forEach((topic) => tags.appendChild(crearBadge(topic)))

  contenido.append(titulo, desc, tags)

  const acciones = document.createElement('div')
  acciones.className = 'mt-5 flex gap-4 text-sm font-medium'

  const linkRepo = document.createElement('a')
  linkRepo.href = repo.html_url
  linkRepo.target = '_blank'
  linkRepo.rel = 'noopener noreferrer'
  linkRepo.className = 'text-denim transition hover:text-eggshell'
  linkRepo.textContent = 'Código →'
  acciones.appendChild(linkRepo)

  if (repo.homepage) {
    const linkDemo = document.createElement('a')
    linkDemo.href = repo.homepage
    linkDemo.target = '_blank'
    linkDemo.rel = 'noopener noreferrer'
    linkDemo.className = 'text-eggshell transition hover:text-denim'
    linkDemo.textContent = 'Demo ↗'
    acciones.appendChild(linkDemo)
  }

  article.append(contenido, acciones)
  return article
}

async function cargarProyectosGitHub() {
  if (!gridProyectos) return

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const repos = await res.json()
    const propios = repos
      .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB_USER.toLowerCase())
      .sort((a, b) => {
        const idxA = DESTACADOS.indexOf(a.name.toLowerCase())
        const idxB = DESTACADOS.indexOf(b.name.toLowerCase())
        if (idxA !== -1 && idxB !== -1) return idxA - idxB
        if (idxA !== -1) return -1
        if (idxB !== -1) return 1
        return 0
      })
      .slice(0, 6)

    const fragment = document.createDocumentFragment()
    propios.forEach((repo) => fragment.appendChild(crearTarjetaRepo(repo)))
    gridProyectos.replaceChildren(fragment)
  } catch {
    gridProyectos.innerHTML = `
      <p class="col-span-full text-center text-sm text-eggshell/75">
        No se pudieron cargar los repositorios ahora.
        <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener noreferrer" class="underline text-denim">
          Ver en GitHub
        </a>
      </p>
    `
  }
}

// Eventos
vistas.forEach(({ id, btn }) => {
  btn?.addEventListener('click', (e) => {
    e.preventDefault()
    irAVista(id)
  })
})

window.addEventListener(
  'resize',
  () => {
    sincronizarAlturaScroll()
    actualizarVistas()
  },
  { passive: true }
)

window.addEventListener('scroll', actualizarVistas, { passive: true })
window.addEventListener('scrollend', () => {
  if (vistaForzada) liberarVistaForzada()
}, { passive: true })

// Inicialización
sincronizarAlturaScroll()
actualizarVistas()
cargarProyectosGitHub()