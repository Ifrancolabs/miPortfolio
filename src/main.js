import './style.css'

const GITHUB_USER = 'Ifrancolabs'
const DESTACADOS = ['pescarproyectos', 'sistemadegestion', 'lector-facturas']
const gridProyectos = document.getElementById('grid-proyectos')

// Marcar enlace activo en el nav según la sección visible
const secciones = document.querySelectorAll('main .section[id]')
const linksNav = document.querySelectorAll('nav a[data-nav]')

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const idActivo = entry.target.id
      linksNav.forEach((link) => {
        const esActivo = link.dataset.nav === idActivo
        link.classList.toggle('text-eggshell', esActivo)
        if (esActivo) {
          link.setAttribute('aria-current', 'page')
        } else {
          link.removeAttribute('aria-current')
        }
      })
    })
  },
  { threshold: 0.55 }
)

secciones.forEach((sec) => observer.observe(sec))

// Carga de proyectos desde GitHub (máximo 3)
function crearBadge(texto) {
  const span = document.createElement('span')
  span.className = 'rounded-md border border-slate-blue/30 bg-ink/80 px-2 py-1'
  span.textContent = texto
  return span
}

function crearTarjetaRepo(repo) {
  const article = document.createElement('article')
  article.className =
    'flex flex-col justify-between rounded-xl border border-slate-blue/40 bg-space/70 p-4 text-left backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-denim hover:shadow-lg hover:shadow-denim/15 sm:p-5'

  const contenido = document.createElement('div')

  const titulo = document.createElement('h3')
  titulo.className = 'text-lg font-bold text-eggshell'
  titulo.textContent = repo.name

  const desc = document.createElement('p')
  desc.className = 'mt-2 line-clamp-2 text-sm leading-relaxed text-eggshell/75 sm:line-clamp-3'
  desc.textContent = repo.description || 'Repositorio sin descripción todavía.'

  const tags = document.createElement('div')
  tags.className = 'mt-3 flex flex-wrap gap-2 text-xs font-medium text-denim sm:mt-4'
  if (repo.language) tags.appendChild(crearBadge(repo.language))
  ;(repo.topics || []).slice(0, 2).forEach((topic) => tags.appendChild(crearBadge(topic)))

  contenido.append(titulo, desc, tags)

  const acciones = document.createElement('div')
  acciones.className = 'mt-4 flex gap-4 text-sm font-medium sm:mt-5'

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
      .slice(0, 3)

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

cargarProyectosGitHub()