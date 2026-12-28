import './style.css'

const vistaInicio = document.getElementById('vista-inicio');
const vistaSobreMi = document.getElementById('vista-sobre-mi');
const vistaProyectos = document.getElementById('vista-proyectos');

const btnInicio = document.getElementById('btn-inicio');
const btnSobreMi = document.getElementById('btn-sobre-mi');
const btnProyectos = document.getElementById('btn-proyectos');

const vistaCv = document.getElementById('vista-cv');
const btnCv = document.getElementById('btn-cv');

let vistaForzada = null; // 'inicio' | 'sobre-mi' | 'proyectos' | 'cv' | null

function aplicarEstadoVista(activa) {
  const vistas = {
    inicio: vistaInicio,
    'sobre-mi': vistaSobreMi,
    proyectos: vistaProyectos,
    cv: vistaCv,
  };

  Object.entries(vistas).forEach(([nombre, el]) => {
    if (!el) return;
    const esActiva = nombre === activa;
    el.classList.toggle('vista-visible', esActiva);
    el.classList.toggle('vista-oculta', !esActiva);
  });
}

function actualizarVistas() {
  if (vistaForzada) return;

  const y = window.scrollY;
  if (y > 950) {
    aplicarEstadoVista('cv');
  } else if (y > 500) {
    aplicarEstadoVista('proyectos');
  } else if (y > 80) {
    aplicarEstadoVista('sobre-mi');
  } else {
    aplicarEstadoVista('inicio');
  }
}

function irAVista(nombre, destinoScroll) {
  vistaForzada = nombre;
  aplicarEstadoVista(nombre);
  window.scrollTo({ top: Math.max(0, destinoScroll), behavior: 'smooth' });

  window.setTimeout(() => {
    vistaForzada = null;
  }, 600);
}

window.addEventListener('scroll', actualizarVistas, { passive: true });
actualizarVistas();

// Navegación suave desde los botones del nav
btnInicio?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('inicio', 0);
});

btnSobreMi?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('sobre-mi', 250);
});

btnProyectos?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('proyectos', 600);
});

// Carga de proyectos desde GitHub
const GITHUB_USER = 'Ifrancolabs';
const DESTACADOS = ['pescarproyectos', 'sistemadegestion', 'marketingencriollo'];
const gridProyectos = document.getElementById('grid-proyectos');

function crearTarjetaRepo(repo) {
  const article = document.createElement('article');
  article.className =
    'flex flex-col justify-between rounded-xl border border-slate-blue/40 bg-space/70 p-5 text-left backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-denim hover:shadow-lg hover:shadow-denim/15';

  const lenguajeBadge = repo.language
    ? `<span class="rounded-md border border-slate-blue/30 bg-ink/80 px-2 py-1">${repo.language}</span>`
    : '';

  const topicsBadges = (repo.topics || [])
    .slice(0, 2)
    .map(
      (t) =>
        `<span class="rounded-md border border-slate-blue/30 bg-ink/80 px-2 py-1">${t}</span>`
    )
    .join('');

  const demoLink = repo.homepage
    ? `<a href="${repo.homepage}" target="_blank" rel="noopener noreferrer" class="text-eggshell transition hover:text-denim">Demo ↗</a>`
    : '';

  article.innerHTML = `
    <div>
      <h3 class="text-lg font-bold text-eggshell">${repo.name}</h3>
      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-eggshell/75">
        ${repo.description || 'Repositorio sin descripción todavía.'}
      </p>
      <div class="mt-4 flex flex-wrap gap-2 text-xs font-medium text-denim">
        ${lenguajeBadge}
        ${topicsBadges}
      </div>
    </div>
    <div class="mt-5 flex gap-4 text-sm font-medium">
      <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="text-denim transition hover:text-eggshell">
        Código →
      </a>
      ${demoLink}
    </div>
  `;

  return article;
}

async function cargarProyectosGitHub() {
  if (!gridProyectos) return;

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const repos = await res.json();
    const propios = repos
      .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB_USER.toLowerCase())
      .sort((a, b) => {
        const idxA = DESTACADOS.indexOf(a.name.toLowerCase());
        const idxB = DESTACADOS.indexOf(b.name.toLowerCase());
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return 0;
      })
      .slice(0, 6);

    gridProyectos.innerHTML = '';
    propios.forEach((repo) => gridProyectos.appendChild(crearTarjetaRepo(repo)));
  } catch {
    gridProyectos.innerHTML = `
      <p class="col-span-full text-center text-sm text-eggshell/75">
        No se pudieron cargar los repositorios ahora.
        <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener noreferrer" class="underline text-denim">
          Ver en GitHub
        </a>
      </p>
    `;
  }
}

cargarProyectosGitHub();

btnCv?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('cv', document.documentElement.scrollHeight - window.innerHeight);
});