// Funciones que usan la portada (index.html) y el acortador (404.html).

// Solo se aceptan enlaces web o de correo.
export function urlSegura(url) {
  try {
    const u = new URL(url, location.href);
    return ['http:', 'https:', 'mailto:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}

export const urlProyecto = (datos, repo) => `https://${datos.usuario}.github.io/${encodeURIComponent(repo)}/`;

// GitHub limita las consultas por visitante: la lista se recuerda 10 minutos.
async function listarRepos(usuario) {
  const clave = `repos-${usuario}`;
  try {
    const g = JSON.parse(localStorage.getItem(clave));
    if (g && Date.now() - g.hora < 600000) return g.repos;
  } catch { /* sin almacenamiento: se consulta siempre */ }
  const r = await fetch(`https://api.github.com/users/${usuario}/repos?per_page=100&sort=created`);
  if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
  const repos = (await r.json()).map(({ name, description, has_pages, fork, archived }) => ({ name, description, has_pages, fork, archived }));
  try { localStorage.setItem(clave, JSON.stringify({ hora: Date.now(), repos })); } catch { /* opcional */ }
  return repos;
}

// Repos públicos con GitHub Pages activo que no están escritos en datos.json.
export async function reposNuevos(datos) {
  const repos = await listarRepos(datos.usuario);
  const propio = `${datos.usuario}.github.io`.toLowerCase();
  const carpeta = new URL(import.meta.url).pathname.split('/').at(-2); // repo donde vive este sitio, si no es la raíz
  const fuera = new Set([propio, carpeta, ...datos.ocultar, ...datos.proyectos.map(p => p.repo)].map(s => s.toLowerCase()));
  return repos.filter(x => x.has_pages && !x.fork && !x.archived && !fuera.has(x.name.toLowerCase()));
}

// Arma la ficha de un repo nuevo leyendo el título, la descripción y el logo de su propia página.
export async function fichaDeRepo(datos, repo) {
  const url = urlProyecto(datos, repo.name);
  const ficha = {
    repo: repo.name,
    nombre: repo.name.replace(/[-_]+/g, ' '),
    tipo: 'Nuevo',
    descripcion: repo.description || '',
    corto: repo.name.toLowerCase(),
  };
  try {
    const r = await fetch(url);
    if (r.ok) {
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      const attr = (sel, a) => doc.querySelector(sel)?.getAttribute(a)?.trim();
      const meta = attr('meta[name="description"]', 'content') || attr('meta[property="og:description"]', 'content');
      if (meta) ficha.descripcion = meta;
      const icono = attr('link[rel="apple-touch-icon"]', 'href') || attr('link[rel~="icon"]', 'href');
      if (icono) {
        const u = new URL(icono, url);
        if (['https:', 'data:'].includes(u.protocol)) ficha.logo = u.href;
      }
    }
  } catch { /* sin conexión a la página: queda la descripción del repo y un logo generado */ }
  return ficha;
}

// Logo generado: gota de tinta con las iniciales. El mismo nombre da siempre el mismo logo.
export function logoGenerado(nombre) {
  let h = 7;
  for (const c of nombre) h = (h * 31 + c.codePointAt(0)) >>> 0;
  const [fondo, gota, letra] = [
    ['#ff5a4e', '#17131f', '#ffffff'], ['#1f8fff', '#ffffff', '#0c3f86'],
    ['#17a673', '#fff3c4', '#0b4a35'], ['#17131f', '#ffc72c', '#17131f'],
    ['#ff8fb8', '#5b1238', '#ffffff'], ['#0d6e75', '#ff7a45', '#ffffff'],
  ][h % 6];
  const palabras = nombre.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const ini = (palabras.length > 1 ? [...palabras[0]][0] + [...palabras[1]][0] : [...(palabras[0] || '?')].slice(0, 2).join('')).toUpperCase();
  const giro = (h >>> 4) % 360;
  const manchas = [0, 80, 150, 235, 300].map((a, i) => {
    const t = (a + giro) * Math.PI / 180, d = 74 + ((h >>> (i * 3)) % 12);
    return `<circle cx="${(100 + d * Math.cos(t)).toFixed(1)}" cy="${(100 + d * Math.sin(t)).toFixed(1)}" r="${6 + ((h >>> (i * 4)) % 9)}"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${fondo}"/><g fill="${gota}">${manchas}<circle cx="100" cy="100" r="62"/></g><text x="100" y="122" text-anchor="middle" font-family="Nunito,Arial Rounded MT Bold,Arial,sans-serif" font-weight="900" font-size="62" fill="${letra}">${ini}</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
