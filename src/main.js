import './style.css'
import AOS from 'aos'
import 'aos/dist/aos.css'

AOS.init({
  duration: 600,
  easing: 'ease-out',
  once: true,
})

const vistaInicio = document.getElementById('vista-inicio');
const vistaSobreMi = document.getElementById('vista-sobre-mi');
const vistaProyectos = document.getElementById('vista-proyectos');
const vistaCv = document.getElementById('vista-cv');

const vistasLista = [vistaInicio, vistaSobreMi, vistaProyectos, vistaCv].filter(Boolean);
const scrollTrack = document.getElementById('scroll-track');

const btnInicio = document.getElementById('btn-inicio');
const btnSobreMi = document.getElementById('btn-sobre-mi');
const btnProyectos = document.getElementById('btn-proyectos');
const btnCv = document.getElementById('btn-cv');

let vistaForzada = null; // 'inicio' | 'sobre-mi' | 'proyectos' | 'cv' | null

function sincronizarAlturaScroll() {
  if (!scrollTrack) return;
  scrollTrack.style.height = `${vistasLista.length * window.innerHeight}px`;
}

function getDestinoScroll(nombre) {
  const vh = window.innerHeight;
  const indices = {
    inicio: 0,
    'sobre-mi': 1,
    proyectos: 2,
    cv: 3,
  };
  const idx = indices[nombre] ?? 0;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
  return Math.min(maxScroll, idx * vh * 0.85);
}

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
  const vh = window.innerHeight;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const progreso = y / maxScroll;

  if (progreso >= 0.78) {
    aplicarEstadoVista('cv');
  } else if (progreso >= 0.48) {
    aplicarEstadoVista('proyectos');
  } else if (progreso >= 0.18) {
    aplicarEstadoVista('sobre-mi');
  } else {
    aplicarEstadoVista('inicio');
  }
}

function irAVista(nombre) {
  vistaForzada = nombre;
  aplicarEstadoVista(nombre);
  window.scrollTo({ top: getDestinoScroll(nombre), behavior: 'smooth' });

  window.setTimeout(() => {
    vistaForzada = null;
  }, 650);
}

sincronizarAlturaScroll();
window.addEventListener('resize', () => {
  sincronizarAlturaScroll();
  actualizarVistas();
}, { passive: true });

window.addEventListener('scroll', actualizarVistas, { passive: true });
actualizarVistas();

// Navegación desde el nav
btnInicio?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('inicio');
});

btnSobreMi?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('sobre-mi');
});

btnProyectos?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('proyectos');
});

btnCv?.addEventListener('click', (e) => {
  e.preventDefault();
  irAVista('cv');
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