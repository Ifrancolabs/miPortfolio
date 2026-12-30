import './style.css'

const GITHUB_USER = 'Ifrancolabs'
const DESTACADOS = ['pescarproyectos', 'sistemadegestion', 'lector-facturas']
const gridProyectos = document.getElementById('grid-proyectos')

// Marcar enlace activo en el nav según la sección visible
const secciones = document.querySelectorAll('.section[id]')
const linksNav = document.querySelectorAll('nav a[href^="#"]')
const dotsLateral = document.querySelectorAll('.dot-link[data-dot]')

function marcarNavActivo(idActivo) {
  linksNav.forEach((link) => {
    const destino = link.dataset.nav || link.getAttribute('href')?.slice(1)
    const esActivo = destino === idActivo

    link.classList.toggle('text-eggshell', esActivo)
    link.classList.toggle('text-denim', !esActivo)

    if (esActivo) {
      link.setAttribute('aria-current', 'page')
    } else {
      link.removeAttribute('aria-current')
    }
  })
  dotsLateral.forEach((dot) => {
    const esActivo = dot.dataset.dot === idActivo
    dot.classList.toggle('activo', esActivo)

    if (esActivo) {
      dot.setAttribute('aria-current', 'page')
    } else {
      dot.removeAttribute('aria-current')
    }
  })
}

dotsLateral.forEach((dot) => {
  dot.addEventListener('click', () => {
    if (dot.dataset.dot) marcarNavActivo(dot.dataset.dot)
  })
})

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        marcarNavActivo(entry.target.id)
      }
    })
  },
  {
    rootMargin: '-40% 0px -40% 0px',
    threshold: 0,
  }
)

secciones.forEach((sec) => observer.observe(sec))

// Marca el botón al instante al hacer clic en el menú
linksNav.forEach((link) => {
  link.addEventListener('click', () => {
    const destino = link.dataset.nav || link.getAttribute('href')?.slice(1)
    if (destino) marcarNavActivo(destino)
  })
})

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
    ; (repo.topics || []).slice(0, 2).forEach((topic) => tags.appendChild(crearBadge(topic)))

  contenido.append(titulo, desc, tags)

  const acciones = document.createElement('div')
  acciones.className = 'mt-4 flex gap-4 text-sm font-medium sm:mt-5'

  const linkRepo = document.createElement('a')
  linkRepo.href = repo.html_url
  linkRepo.target = '_blank'
  linkRepo.rel = 'noopener noreferrer'
  linkRepo.className = 'inline-flex items-center gap-1 text-denim transition hover:text-eggshell'
  linkRepo.innerHTML = `
  <span>GitHub</span>
  <svg class="h-3.5 w-3.5 shrink-0" aria-hidden="true">
    <use href="/sprite.svg#icon-github"></use>
  </svg>
`
  acciones.appendChild(linkRepo)

  if (repo.homepage) {
    const linkDemo = document.createElement('a')
    linkDemo.href = repo.homepage
    linkDemo.target = '_blank'
    linkDemo.rel = 'noopener noreferrer'
    linkDemo.className = 'group inline-flex items-center gap-1 text-eggshell transition-colors duration-200 hover:text-emerald-400 active:text-emerald-400 focus-visible:text-emerald-400'
    linkDemo.innerHTML = ` <span>Demo</span>
    <svg class="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <use href="/sprite.svg#icon-external"></use>
    </svg>`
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

// Sección Contacto: contador, copiar email y envío
const EMAIL_CONTACTO = 'gimenezfranco0210@gmail.com'
const inputMensaje = document.getElementById('contacto-mensaje')
const contadorMensaje = document.getElementById('contador-mensaje')
const btnCopiarEmail = document.getElementById('btn-copiar-email')
const iconoCopiarUse = document.getElementById('icono-copiar-use')
const formContacto = document.getElementById('form-contacto')
const btnEnviar = document.getElementById('btn-enviar-contacto')
const estadoContacto = document.getElementById('estado-contacto')

inputMensaje?.addEventListener('input', () => {
  if (contadorMensaje) {
    contadorMensaje.textContent = String(inputMensaje.value.length)
  }
})

btnCopiarEmail?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(EMAIL_CONTACTO)
    iconoCopiarUse?.setAttribute('href', '/sprite.svg#icon-check')
    btnCopiarEmail.classList.add('border-emerald-400', 'text-emerald-400')

    window.setTimeout(() => {
      iconoCopiarUse?.setAttribute('href', '/sprite.svg#icon-copy')
      btnCopiarEmail.classList.remove('border-emerald-400', 'text-emerald-400')
    }, 1500)
  } catch {
    window.location.href = `mailto:${EMAIL_CONTACTO}`
  }
})

formContacto?.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (!btnEnviar || !estadoContacto) return

  const datos = new FormData(formContacto)
  btnEnviar.disabled = true
  estadoContacto.className = 'text-center text-xs font-medium text-denim'
  estadoContacto.textContent = 'Enviando mensaje...'

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${EMAIL_CONTACTO}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: datos,
    })

    if (!res.ok) throw new Error('Error al enviar')

    formContacto.reset()
    if (contadorMensaje) contadorMensaje.textContent = '0'
    estadoContacto.className = 'text-center text-xs font-medium text-emerald-400'
    estadoContacto.textContent = '¡Mensaje enviado! Te respondo pronto.'
  } catch {
    estadoContacto.className = 'text-center text-xs font-medium text-rose-400'
    estadoContacto.textContent = 'No se pudo enviar. Podés copiar mi email a la derecha.'
  } finally {
    btnEnviar.disabled = false
  }
})

// Animación de entrada suave en celular
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('en-vista')
      }
    })
  },
  { threshold: 0.05 }
)

secciones.forEach((sec) => revealObserver.observe(sec))