/* Motor de "Pregúntale a la base".
   GENERADO: es el motor del dashboard anterior (index.html de la raíz, v90) copiado tal cual,
   con sus dependencias, sin React. No se edita a mano: si el motor cambia en la raíz, se vuelve a extraer.
   La interfaz y el adaptador de datos viven en ask.js. */
window.ASK = (function () {
'use strict';
const COL_MAP = {
      'Link': 'link', 'Fecha': 'date', 'Semana': 'week', 'Mes': 'month', 'Año': 'year',
      'Formato': 'format', 'Tipo Contenido': 'content_type', 'Tipo Pauta': 'strategy',
      'Campaña': 'campaign', 'Subcampaña': 'subcampaign', 'Etapa': 'stage',
      'Producto': 'product', 'Objetivo': 'objective', 'Audio': 'audio',
      'Subtítulos': 'subtitles', 'IA': 'ai', 'Duración (seg)': 'duration', 'Copy': 'copy',   // v84 — texto del post (TikTok, X y Threads)
      'Imagen': 'image',   // v21 — opcional: URL de la miniatura del post
      'Alcance': 'reach', 'Impresiones': 'impressions', 'Reacciones': 'reactions',
      'Comentarios': 'comments', 'Compartidos': 'shares', 'Guardados': 'saves',
      'Repost': 'repost', 'Clics': 'clics', 'Views': 'views',
      'Inter. Básicas': 'basic_interactions', 'Inter. Totales': 'interactions',
      'ER Básico %': 'basic_er', 'ER Views %': 'er', 'CTR %': 'ctr',
      'T. Prom. Vista': 'avg_watch_time', 'VTR %': 'vtr',
      '¿Influencer?': 'is_influencer', 'Nombre Influencer': 'influencer_name',
      'Nuevos Seguidores': 'new_followers',
    };
const NUMERIC_KEYS = new Set([
      'week','year','duration','reach','impressions','reactions','comments','shares',
      'saves','repost','clics','views','basic_interactions','interactions',
      'basic_er','er','ctr','avg_watch_time','vtr','new_followers',
    ]);
function toNum(v) {
      if (v == null || v === '') return null;
      if (typeof v === 'number') return v;
      let s = String(v).trim();
      if (s === '' || s === '—' || s === '-' || s === '#N/A' || s === '#DIV/0!') return null;
      s = s.replace(/%\s*$/, '');
      if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, '');
      else if (s.includes(',') && !s.includes('.')) {
        const lastComma = s.lastIndexOf(',');
        const after = s.length - lastComma - 1;
        if (after <= 2 && s.split(',').length === 2) s = s.replace(',', '.');
        else s = s.replace(/,/g, '');
      }
      const n = parseFloat(s);
      return isNaN(n) ? null : n;
    }
function normalizeRow(row, platform) {
      const out = { platform };
      for (const [esKey, enKey] of Object.entries(COL_MAP)) {
        if (esKey in row) {
          const raw = row[esKey];
          if (NUMERIC_KEYS.has(enKey)) out[enKey] = toNum(raw);
          else out[enKey] = raw === '' ? null : raw;
        }
      }
      // Considera la fila como una publicación válida si tiene CUALQUIER campo
      // identificador. Antes descartábamos filas sin link/alcance/interacciones,
      // lo que excluía posts recientes con métricas aún sin levantar.
      const hasAnyIdentity =
        out.link || out.date || out.week != null || out.format ||
        out.product || out.campaign || out.subcampaign || out.objective ||
        (out.reach != null && out.reach > 0) ||
        (out.interactions != null && out.interactions > 0);
      if (!hasAnyIdentity) return null;
      // v20 — VALIDACIÓN: valores imposibles se marcan y se excluyen de las
      // TASAS (ER, ER Básico, CTR). Los TOTALES no se tocan.
      //  · ER Básico > 100%  → hay más interacciones básicas que alcance; la
      //    fila tiene un error de captura y contamina ER Views y ER Básico.
      //  · CTR > 100%        → más clics que alcance.
      // VTR > 100% NO se marca: en Shorts/Reels es válido por repeticiones.
      out._flags = [];
      // v74 — ER Básico > 100% ya no se marca: el equipo confirmó que esos valores son
      // correctos (en TikTok/YouTube hay posts con más interacciones que alcance).
      if (out.ctr != null && out.ctr > 100) out._flags.push('ctr');
      return out;
    }
const BENCH_MIN_N = 5;
function segLabel(p) {
      const pauta = /^paid$/i.test(p.strategy || '') ? 'Pauta' : (p.strategy || 'Sin pauta');
      return `${p.format || 'Sin formato'} · ${pauta} · ${p.content_type || 'Sin tipo'} · ${p.platform}`;
    }
function medianOf(arr) {
      if (!arr || !arr.length) return null;
      const a = [...arr].sort((x, y) => x - y), m = a.length >> 1;
      return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
    }
function rateAccum() {
      return { er_num:0, er_den:0, er_vals: [], ber_num:0, ber_den:0, ctr_num:0, ctr_den:0,
               vtr_num:0, vtr_den:0, flagged:0, er_mean_sum:0, er_mean_n:0 };
    }
function rateAdd(r, p) {
      const bad = p._flags || [];
      if (bad.length) r.flagged += 1;
      if (p.reach > 0 && !bad.includes('er')) {
        // ER con views = promedio por post, sin Stories, igual que el dashboard.
        // No tiene techo (hay posts de 100,000%): ask.js avisa cuando unos pocos
        // jalan el promedio y dice cuánto trae la publicación de en medio.
        if (p.er != null && p.format !== 'Stories') {
          r.er_num += p.er;
          r.er_den += 1;
          r.er_vals.push(p.er);
          if (p.er !== 0) { r.er_mean_sum += p.er; r.er_mean_n += 1; }
        }
        // v58 — ER básico = promedio por post, sin Stories (así lo mide el cliente).
        // Ponderado por alcance, los posts con pauta (millones de alcance y pocas
        // interacciones) aplastaban el resultado.
        if (p.basic_er != null && p.format !== 'Stories') {
          r.ber_num += p.basic_er;
          r.ber_den += 1;
        }
      }
      // CTR: solo posts con clics registrados (> 0). En pauta y en varias
      // plataformas el clic no se captura y viene en 0; contarlo como 0 real
      // hundiría el CTR. Mismo criterio de "registrado" que en v19.
      const ctrDen = p.reach > 0 ? p.reach : 0; // el CTR va siempre sobre alcance, como en la base
      if ((p.clics != null ? p.clics > 0 : p.ctr != null && p.ctr > 0) && ctrDen > 0 && !bad.includes('ctr')) { /* con clics registrados cuenta aunque su CTR redondee a 0.00% */
        r.ctr_num += p.clics != null ? p.clics : p.ctr * ctrDen / 100;
        r.ctr_den += ctrDen;
      }
      // v73 — VTR = promedio simple de todos los valores capturados en la columna
      // «VTR %» (incluye 0 %), exactamente como el promedio de la BDD. Ponderado
      // por views, la pauta (≈99 % de las reproducciones en TikTok) aplastaba al
      // orgánico. El KPI de cuenta (videos de 0 a 30 s, sin Stories) va aparte.
      if (p.vtr != null && isFinite(p.vtr)) {
        r.vtr_num += p.vtr;
        r.vtr_den += 1;
      }
    }
function rateFinal(r) {
      return {
        er_avg:       r.er_vals.length ? r.er_vals.reduce((a, b) => a + b, 0) / r.er_vals.length : 0,
        basic_er_avg: r.ber_den ? r.ber_num / r.ber_den : 0,
        ctr_avg:      r.ctr_den ? (r.ctr_num / r.ctr_den) * 100 : 0,
        vtr_avg:      r.vtr_den ? r.vtr_num / r.vtr_den : 0,
        er_mean:      r.er_mean_n ? r.er_mean_sum / r.er_mean_n : 0,
        flagged_posts: r.flagged,
      };
    }
function emptyAgg() {
      return {
        reach:0, impressions:0, inter:0, basic_inter:0, views:0,
        reactions:0, comments:0, shares:0, saves:0, clics:0,
        posts:0,
        _r: rateAccum(),
      };
    }
function aggAdd(a, p) {
      a.reach += p.reach || 0; a.impressions += p.impressions || 0;
      a.inter += p.interactions || 0; a.basic_inter += p.basic_interactions || 0;
      a.views += p.views || 0;
      a.reactions += p.reactions || 0; a.comments += p.comments || 0;
      a.shares += p.shares || 0; a.saves += p.saves || 0; a.clics += p.clics || 0;
      a.posts += 1;
      rateAdd(a._r, p);
    }
function aggFinalize(a) {
      const o = { ...a, ...rateFinal(a._r) };
      // Promedios por publicación (totales / # posts)
      o.reach_per_post = a.posts > 0 ? a.reach / a.posts : 0;
      o.inter_per_post = a.posts > 0 ? a.inter / a.posts : 0;
      o.views_per_post = a.posts > 0 ? a.views / a.posts : 0;
      delete o._r;
      return o;
    }
function postYear(p) {
      if (p._wy) return p._wy;
      return calYear(p);
    }
/* El año de un periodo va por fecha en la orilla: el 1 y 2 de enero capturados en la semana 53 ya son del año nuevo (la semana sigue entera con su número) */
function perYear(p) {
      const dt = parseDate(p.date);
      if (dt && dt.getMonth() === 0 && +p.week >= 50) return dt.getFullYear();
      return postYear(p);
    }
function calYear(p) {
      if (p.year && +p.year > 1900) return +p.year;
      const dt = parseDate(p.date);
      if (dt) return dt.getFullYear();
      return null;
    }
const MONTH_NAMES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
function postMonth(p) {
      const dt = parseDate(p.date);
      if (dt) return dt.getMonth() + 1;
      const m = toNum(p.month);
      return m != null && m >= 1 && m <= 12 ? m : null;
    }
const fmt = (n) => (n == null || isNaN(n)) ? '—' : Math.round(n).toLocaleString('es-MX');
const erFmt = (n) => n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const ES_MONTHS = {
      'ene':1,'enero':1, 'feb':2,'febrero':2, 'mar':3,'marzo':3,
      'abr':4,'abril':4, 'may':5,'mayo':5, 'jun':6,'junio':6,
      'jul':7,'julio':7, 'ago':8,'agosto':8, 'sep':9,'sept':9,'septiembre':9,
      'oct':10,'octubre':10, 'nov':11,'noviembre':11, 'dic':12,'diciembre':12,
    };
function parseDate(d) {
      if (!d) return null;
      if (d instanceof Date && !isNaN(d)) return d;
      const s = String(d).trim();
      if (!s) return null;

      // ISO: 2026-04-27 — parser nativo lo interpreta como UTC, ajustamos con T12 para evitar shift de día
      const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (iso) {
        const dt = new Date(+iso[1], +iso[2] - 1, +iso[3]);
        if (!isNaN(dt)) return dt;
      }

      // DD/MM/YYYY o DD-MM-YYYY (formato MX común)
      const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
      if (dmy) {
        const day = +dmy[1], month = +dmy[2] - 1;
        let year = +dmy[3];
        if (year < 100) year += 2000;
        const dt = new Date(year, month, day);
        if (!isNaN(dt)) return dt;
      }

      // DD-mes-YYYY o DD mes YYYY (con mes en español)
      const dmyEs = s.match(/^(\d{1,2})[\s\-](\p{L}+)(?:[\s\-](\d{2,4}))?$/u);
      if (dmyEs) {
        const day = +dmyEs[1];
        const monthKey = dmyEs[2].toLowerCase().replace('.','');
        const month = ES_MONTHS[monthKey];
        if (month) {
          let year = dmyEs[3] ? +dmyEs[3] : new Date().getFullYear();
          if (year < 100) year += 2000;
          const dt = new Date(year, month - 1, day);
          if (!isNaN(dt)) return dt;
        }
      }

      // Último recurso: parser nativo
      const dt = new Date(s);
      if (!isNaN(dt)) return dt;
      return null;
    }
const dateFmt = (d) => {
      const dt = parseDate(d);
      if (!dt) return d ? String(d) : '—';
      return dt.toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' });
    };
const dateShort = (d) => {
      const dt = parseDate(d);
      if (!dt) return d ? String(d) : '—';
      return dt.toLocaleDateString('es-MX', { day:'2-digit', month:'short' });
    };
const timeAgo = (ts) => {
      if (!ts) return '—';
      const diff = Math.floor((Date.now() - ts) / 1000);
      if (diff < 60) return 'hace un momento';
      if (diff < 3600) return `hace ${Math.floor(diff/60)} min`;
      if (diff < 86400) return `hace ${Math.floor(diff/3600)} h`;
      return `hace ${Math.floor(diff/86400)} d`;
    };
const EMPTY_FILTERS = {
      year: 2026,             // 2025 | 2026 | 'all'
      weeks: [],               // [] = todas; semanas específicas seleccionadas
      months: [],              // [] = todos; meses (1-12) seleccionados
      platforms: [],          // [] = todas
      campaigns: [],
      subcampaigns: [],
      contentTypes: [],       // [] = todos (Local / Global / LAO / ...)
      stages: [],              // [] = todas (Etapa del funnel/campaña)
      strategies: [],         // [] = todas (Orgánico / Pagado / ...)
      products: [],           // [] = todos (Galaxy S25 / Z Fold7 / Watch / ...)
      formats: [],             // [] = todos (Reel / Carrusel / Historia / ...)
    };
const ANOMALY_MIN_GROUP = 6;
const ANOMALY_Z_THRESHOLD = 3.5;
function median(arr) {
      if (!arr.length) return 0;
      const s = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(s.length / 2);
      return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    }
function computeAnomalies(D) {
      const posts = D.allPosts || [];
      const byPlatform = {};
      for (const p of posts) {
        if (!p.platform) continue;
        (byPlatform[p.platform] = byPlatform[p.platform] || []).push(p);
      }

      const found = [];
      for (const group of Object.values(byPlatform)) {
        if (group.length < ANOMALY_MIN_GROUP) continue;

        // --- Alcance ---
        const reaches = group.map(p => p.reach || 0);
        const medR = median(reaches);
        const madR = median(reaches.map(r => Math.abs(r - medR)));
        if (madR > 0) {
          for (const p of group) {
            const z = 0.6745 * ((p.reach || 0) - medR) / madR;
            if (Math.abs(z) >= ANOMALY_Z_THRESHOLD) {
              found.push({ post: p, metric: 'reach', z, direction: z > 0 ? 'up' : 'down', value: p.reach || 0, baseline: medR });
            }
          }
        }

        // --- ER ---
        const ers = group.map(p => p.er).filter(v => v != null && v !== 0);
        if (ers.length >= ANOMALY_MIN_GROUP) {
          const medE = median(ers);
          const madE = median(ers.map(v => Math.abs(v - medE)));
          if (madE > 0) {
            for (const p of group) {
              if (p.er == null || p.er === 0) continue;
              const z = 0.6745 * (p.er - medE) / madE;
              if (Math.abs(z) >= ANOMALY_Z_THRESHOLD) {
                found.push({ post: p, metric: 'er', z, direction: z > 0 ? 'up' : 'down', value: p.er, baseline: medE });
              }
            }
          }
        }
      }

      // Si un mismo post califica por alcance Y por ER, nos quedamos con
      // la métrica de mayor severidad para no listarlo dos veces
      const byPostKey = new Map();
      for (const a of found) {
        const key = a.post.link || `${a.post.platform}|${a.post.date}|${a.post.campaign}|${a.post.format}|${a.post.reach}`;
        const prev = byPostKey.get(key);
        if (!prev || Math.abs(a.z) > Math.abs(prev.z)) byPostKey.set(key, a);
      }

      return [...byPostKey.values()].sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 12);
    }
const PT_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const POSTTIME_PLATS = ['Instagram', 'TikTok', 'X', 'Threads', 'LinkedIn'];
const _ptCache = new Map();
function postTimestamp(link) {
      const l = (link || '').trim();
      if (!l) return null;
      if (_ptCache.has(l)) return _ptCache.get(l);
      let ms = null, m;
      try {
        if ((m = l.match(/tiktok\.com\/.*\/(?:video|photo)\/(\d{15,})/i))) ms = Number(BigInt(m[1]) >> 32n) * 1000;
        else if ((m = l.match(/(?:instagram\.com|threads\.(?:com|net))\/(?:[^/]+\/)?(?:p|reel|reels|post|tv)\/([A-Za-z0-9_-]{11})/i))) {
          let n = 0n; for (const ch of m[1]) n = n * 64n + BigInt(PT_B64.indexOf(ch));
          ms = Number(n >> 23n) + 1314220021721;
        }
        else if ((m = l.match(/(?:x|twitter)\.com\/[^/]+\/status\/(\d+)/i))) ms = Number(BigInt(m[1]) >> 22n) + 1288834974657;
        else if ((m = l.match(/(?:activity|share|ugcPost)[:-](\d{19})/i))) ms = Number(BigInt(m[1]) >> 22n);
      } catch { ms = null; }
      if (ms != null) { const y = new Date(ms).getUTCFullYear(); if (y < 2020 || y > 2030) ms = null; }
      _ptCache.set(l, ms);
      return ms;
    }
const _mxFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', hour: 'numeric', hourCycle: 'h23', weekday: 'short' });
const WD_IDX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
function mxDayHour(ms) {
      const parts = _mxFmt.formatToParts(new Date(ms));
      const h = +parts.find(p => p.type === 'hour').value % 24;
      const d = WD_IDX[parts.find(p => p.type === 'weekday').value];
      return { d, h };
    }
const HOUR_BANDS = [[6, 9], [9, 12], [12, 14], [14, 16], [16, 18], [18, 20], [20, 22], [22, 30]];
const bandOf = (h) => { const hh = h < 6 ? h + 24 : h; return HOUR_BANDS.findIndex(([a, b]) => hh >= a && hh < b); };
const bandLabel = (i) => { const [a, b] = HOUR_BANDS[i]; return `${a}–${b > 24 ? (b - 24) : b} h`; };
const KPI_VTR_MIN = 25, KPI_VTR_MAXDUR = 30, KPI_IG_ER_MIN = 5;
const kpiIsVid = (p) => p.format !== 'Stories' && p.vtr > 0 && p.duration > 0 && p.duration <= KPI_VTR_MAXDUR;
const kpiIsIg = (p) => p.platform === 'Instagram' && p.format !== 'Stories' && p.reach > 0 && p.basic_er != null && !(p._flags || []).includes('er');
const FOL_PLATFORM = (n) => /facebook/i.test(n) ? 'Facebook' : /instagram/i.test(n) ? 'Instagram' : /tiktok/i.test(n) ? 'TikTok'
      : /youtube/i.test(n) ? 'YouTube' : /linkedin/i.test(n) ? 'LinkedIn' : /threads/i.test(n) ? 'Threads'
      : /samsungmexico|samsungmobile|^x\b|x \||twitter/i.test(n) ? 'X' : null;
const RX_STAY = /stay\s*(?:&|and|y|n|\+|-)?\s*play/;
const RX_TEND = /tendencia/;
const ttTxt = (p) => foldTxt(`${p.campaign || ''} ${p.subcampaign || ''}`);
const TT_GROUPS = [
      { k: 'tend', l: 'Tendencia',   color: '#F0B358', test: (p) => RX_TEND.test(ttTxt(p)) },
      { k: 'stay', l: 'Stay & Play', color: '#5DCAA5', test: (p) => RX_STAY.test(ttTxt(p)) },
    ];
const ttGroupOf = (p) => (TT_GROUPS.find(g => g.test(p)) || { k: 'rest', l: 'Resto de TikTok', color: '#4C6EF5' });
const cpFold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const cpHas = (p) => {
      const c = p && p.copy != null ? String(p.copy).trim() : '';
      return c.length > 1 && !/^\[?\s*video no disponible/i.test(c) && !/^(n\/?a|-|—|sin copy)$/i.test(c);
    };
const CP_RX = {
      venta: /descuento|oferta|promo\b|promocion|\bmsi\b|meses sin|precio|carrito|tiktok shop|\bcompra(?!rt)|\bcompralo|cupon|envio gratis|pre-?ordena|preventa|canje|estrena ahora|aprovecha|hot ?sale|buen ?fin|samsung week|samsung shop|live store/,
      reg: /pre-?registr|registrate|\bparticipa|ganar? (?:un|uno|el|la)\b|concurso|trivia|premio|sorteo|\bregistro\b/,
      anun: /presentamos|acompananos|se viene|nueva forma|esta por (?:llegar|desplegarse)|por desplegarse|\d{1,2} de (?:julio|febrero|enero|agosto|septiembre)|revelacion|dile hola|lo nuevo|el nuevo #?galaxy|la nueva|nuevos? galaxy|lanzamiento|invitacion|tu entrada|unpacked|se revela|algo nuevo|aparte el/,
      tut: /\btips?\b|como (?:crear|hacer|usar|mostrar|escanear|ahorrar)|descubre como|paso a paso|\bhilo\b|aprende|te decimos|te contamos|todo lo que (?:tienes|necesitas) (?:que )?saber|checa como|solo (?:toca|usa)|activa (?!el audio)|haz swipe/,
      conv: /coment|cuentanos|\bdinos\b|te leemos|los leemos|dejanos|completen|completa la frase|sube (?:esa|la|tu)\b|\bsuban\b|muestren|\bdigan\b|confiesen|levanten la mano|compartenos|comparte (?:tu|tus|la|el)\b|deja (?:tu|tus|screenshot)|responde|cual (?:es|fue|seria|va|sera)\b|que (?:harias|crees|opinas|te parece)|quien (?:creen|mas)|cuantas?\b.*\?|alguien mas|confirmen|adivinas|teoria|presumela|_{3,}/,
      humor: /\batte\b|atentamente|\bel cm\b|\bpov\b|red flag|green flag|\byo:|\bel:|tambien yo|hay dos tipos|\bmood\b|manifestando|spoiler|main character|kinda|canonico|es cine|\bcrush\b|\bex\b|novela|\bjefa?\b|\blic\b|no pregunten|crisis|llorar|soy un 10|mi momento mas|mi genero|ranking de|cosas que me gustan|no tengo pruebas|friendly reminder|el verdadero|repitan conmigo|romantizando|desarrollo del personaje|me ilusion|ilusionarme/,
      feat: /nightography|zoom|\d+ ?mp\b|\b\d+x\b|photo ?assist|horizontal lock|privacidad|circle ?to ?search|audio eraser|live translate|traductor|quick ?share|smart ?switch|smartthings|ai home|bespoke|bateria|mah\b|snapdragon|best face|object eraser|remasteriza|generative edit|sketch to image|note ?assist|now nudge|now brief|multi ?window|pantalla dividida|flex ?window|hi-?fi|cancelacion|head gestures|presion arterial|apnea|antioxid|running coach|sueno|ritmo cardiaco|ultra ?delgad|plegable|camara|lentes|gran angular|fan ?cam|super steady|s pen|composer|gemini|bixby|galaxy ai|awesome/,
      cread: /creado por|captured by|captures|team ?galaxy|members? stars?|nos acompano|nos llevamos|(?:con|por) @/,
      prod: /galaxy|fold|flip|watch|buds|tab s|\bring\b|samsung|smartthings/,
      link: /link (?:en|de) (?:la )?bio|https?:\/\/|bit\.ly|samsung\.com|conoce mas|mas informacion/,
      first: /(?:^|[^a-z])(?:yo|mi|me|estoy|tengo|soy|mis|necesito|quiero|pienso|conmigo)(?:[^a-z]|$)/,
      futbol: /mundial|partido|\bgol\b|futbol|mexico vs|corea|chequia|inglaterra|portero|seleccion|lamejorvision|mejor vision del juego/,
      pop: /\bbts\b|j-hope|arirang|netflix|kpop|harry|stranger|vecna|oscar|super ?bowl|taylor|concierto|festival|corona capital/,
      fecha: /navidad|santa\b|reyes|ano nuevo|fin de ano|madres|dia del nino|dia de la|dia mundial|dia del gamer|halloween|muertos|jacaranda|otono|vacaciones|temporada|buen ?fin|hot ?sale|samsung week|san valentin|amor y amistad/,
    };
const CP_STOP = new Set(('para pero entre sobre desde hasta cuando donde tiene tienen como esta este estos estas todo todos toda todas cada mucho muchos mucha nada algo solo sola tambien porque aqui alla ahora antes despues mientras siempre nunca puede pueden hace hacer haz tus sus nuestro nuestra nuestros nuestras usted ustedes ellos ellas eres somos sera seran estar estan estamos tener tengo tienes tenemos sino ademas cual cuales quien quienes cuanto otra otro otros otras mismo misma mejor mejores mas menos muy bien aqui ahi esto eso esos esas aquel cosa cosas vez veces dia dias sabes hasta luego conoce link bio samsung galaxy nuevo nueva nuevos nuevas').split(' '));
function copyProfile(p) {
      if (!cpHas(p)) return null;
      if (p._cp && p._cpSrc === p.copy) return p._cp;
      const raw = String(p.copy).trim();
      const t = cpFold(raw);
      const firstRaw = raw.split(/(?<=[.!?…])\s|\n|​/)[0].slice(0, 140);
      const f = cpFold(firstRaw);
      const humor = CP_RX.humor.test(t);
      const voz = humor || (CP_RX.first.test(t) && !/\bnuestr|\bnosotros\b/.test(t)) ? 'Persona' : 'Marca';
      let intent;
      if (CP_RX.reg.test(t) && !humor) intent = 'Registrar / concursar';
      else if (CP_RX.venta.test(t) && voz === 'Marca') intent = 'Vender';
      else if (humor || (voz === 'Persona' && !CP_RX.link.test(t))) intent = 'Entretener';
      else if (CP_RX.conv.test(t) && !CP_RX.anun.test(f) && !CP_RX.feat.test(f)) intent = 'Conversar';
      else if ((CP_RX.futbol.test(t) || CP_RX.pop.test(t)) && (!CP_RX.link.test(t) || !CP_RX.feat.test(t))) intent = 'Vivir el momento';
      else if (CP_RX.anun.test(t) && !CP_RX.tut.test(t)) intent = 'Anunciar';
      else if (CP_RX.tut.test(t)) intent = 'Enseñar';
      else if (CP_RX.feat.test(t)) intent = 'Explicar función';
      else if (CP_RX.conv.test(t)) intent = 'Conversar';
      else if (CP_RX.anun.test(t)) intent = 'Anunciar';
      else intent = t.length < 90 ? 'Entretener' : 'Explicar función';
      const terr = CP_RX.futbol.test(t) ? 'Fútbol' : CP_RX.pop.test(t) ? 'Cultura pop' : CP_RX.fecha.test(t) ? 'Fechas y temporadas'
        : CP_RX.cread.test(t) ? 'Creadores y comunidad' : CP_RX.feat.test(t) ? 'Tecnología' : 'Vida cotidiana';
      let gancho;
      if (/^\s*[¿?]/.test(firstRaw) || /\?\s*$/.test(firstRaw)) gancho = 'Pregunta';
      else if (/\byo:|\bel:|\bpov\b|hay dos tipos|red flag|green flag|ranking|lunes:|cosas que|objetivo:|^\s*-/.test(f)) gancho = 'Formato meme';
      else if (/cualquier telefono|solo galaxy|tu telefono puede/.test(t)) gancho = 'Reto comparativo';
      else if (/\d+ ?(?:mp|x|mah|%|mm|anos|horas|minutos)\b/.test(f)) gancho = 'Dato';
      else if (CP_RX.first.test(f)) gancho = 'Confesión';
      else if (/^\s*¡?(descubre|conoce|captura|usa|haz|encuentra|obten|recibe|crea|dale|sigue|pon|explora|comenta|comparte|sube|presume|conectate|activa|agrega|disfruta|estrena|graba|sujetalo|confirmen|digan|muestren|completen|intenten|imaginate|acompananos|pre-?registrate|participa|obsesionate|flechate|expresate|mantente|relajate|juega|sintoniza|pausa|da tap|desliza|prueba|repitan|cambia|elige|transforma|quedate|mira|escucha|cuida|vive)\b/.test(f)) gancho = 'Imperativo';
      else gancho = 'Afirmación';
      const cta = CP_RX.conv.test(t) ? 'Pide comentar' : (CP_RX.link.test(t) || CP_RX.venta.test(t)) ? 'Link o compra' : CP_RX.reg.test(t) ? 'Registro' : 'Sin CTA';
      const m = t.match(CP_RX.prod);
      const pos = m ? m.index / Math.max(1, t.length) : null;
      const prod = !m ? 'No lo nombra' : pos < 0.34 ? 'Al inicio' : pos > 0.6 ? 'Como remate' : 'En medio';
      const tags = (raw.match(/#[\p{L}\p{N}_]+/gu) || []);
      const nh = tags.length;
      const emo = (raw.match(/\p{Extended_Pictographic}/gu) || []).length;
      const len = raw.length;
      const lenB = len <= 60 ? '≤60 caracteres' : len <= 120 ? '61 a 120' : len <= 200 ? '121 a 200' : 'Más de 200';
      const hashB = nh === 0 ? 'Sin hashtags' : nh <= 2 ? '1 o 2' : '3 o más';
      const words = new Set();
      for (const h of tags) words.add(cpFold(h));
      for (const w of cpFold(raw.replace(/#[\p{L}\p{N}_]+/gu, ' ').replace(/https?:\/\/\S+|@\S+/g, ' ')).split(/[^a-z0-9ñ]+/)) {
        if (w.length >= 4 && !CP_STOP.has(w) && !/^\d+$/.test(w)) words.add(w);
      }
      if (/\batte\b|atentamente/.test(t)) words.add('atte. el cm');
      const out = { intent, voz, terr, gancho, cta, prod, len, lenB, nh, hashB, emo, cm: /\batte\b|atentamente|\bel cm\b/.test(t), words: [...words] };
      p._cp = out; p._cpSrc = p.copy;
      return out;
    }
function hasMetrics(p) {
      return (p.reach > 0) || (p.impressions > 0) || (p.interactions > 0) || (p.views > 0);
    }
const LINK_ID_PARAMS = ['v', 'fbid', 'story_fbid', 'id', 'p'];
function normLinkKey(l) {
      const s = (l || '').trim();
      const m = s.match(/^https?:\/\/(?:www\.|m\.|mobile\.)?([^?#\s]+)(\?[^#\s]*)?/i);
      if (!m) return null;
      if (/imgur\.com|\.(png|jpe?g|webp|gif)$/i.test(m[1])) return null;     // referencias de imagen (Stories)
      let key = m[1].replace(/\/+$/, '').toLowerCase();
      if (m[2]) {
        const q = new URLSearchParams(m[2]);
        const keep = LINK_ID_PARAMS.filter(k => q.get(k)).map(k => `${k}=${q.get(k)}`);
        if (keep.length) key += '?' + keep.join('&');
      }
      return key;
    }
const PLAT_DOMAIN = { Facebook: /facebook\.com|fb\.watch|fb\.com/i, Instagram: /instagram\.com/i, YouTube: /youtube\.com|youtu\.be/i,
                          TikTok: /tiktok\.com/i, X: /(?:^|\/\/|\.)(x|twitter)\.com/i, LinkedIn: /linkedin\.com|lnkd\.in/i, Threads: /threads\.(net|com)/i };
const PLAT_FORMATS = {
      Facebook: ['Video', 'Foto', 'Stories', 'Reels', 'Carrusel', 'Live', 'Texto'],
      Instagram: ['Reels', 'Foto', 'Stories', 'Carrusel', 'Live'],
      YouTube: ['Video', 'Short', 'Live'],
      TikTok: ['Video', 'Foto', 'Carrusel', 'Live'],
      X: ['Foto', 'Video', 'Carrusel', 'Texto', 'Live'],
      LinkedIn: ['Video', 'Texto', 'Live', 'Foto', 'Carrusel'],
      Threads: ['Foto', 'Carrusel', 'Texto', 'Video'],
    };
const CATALOG = { strategy: ['Orgánico', 'Paid'], content_type: ['Global', 'Local', 'Regional'] };
const MES_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const foldTxt = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const where = (p) => `${p.platform}${p._row ? ' fila ' + p._row : ''}`;
function computeCaptureChecks(all) {
      const out = new Map();   // post → [tags]
      const add = (p, t) => { if (!out.has(p)) out.set(p, []); const a = out.get(p); if (!a.includes(t)) a.push(t); };
      // 1) Links duplicados
      const byLink = new Map();
      for (const p of all) { const k = normLinkKey(p.link); if (!k) continue; if (!byLink.has(k)) byLink.set(k, []); byLink.get(k).push(p); }
      for (const list of byLink.values()) {
        if (list.length < 2) continue;
        for (const p of list) {
          const others = list.filter(o => o !== p);
          const mixed = others.some(o => isPaidP(o) !== isPaidP(p));
          add(p, `${mixed ? 'Mismo link en orgánico y pauta' : 'Link duplicado'} (también en ${others.slice(0, 2).map(where).join(', ')}${others.length > 2 ? '…' : ''})`);
        }
      }
      // 2) Escritura inconsistente (mayúsculas, acentos, espacios)
      const FIELDS = [['campaign', 'Campaña'], ['subcampaign', 'Subcampaña'], ['product', 'Producto'], ['stage', 'Etapa'], ['format', 'Formato'], ['content_type', 'Tipo Contenido'], ['strategy', 'Tipo Pauta']];
      for (const [f, label] of FIELDS) {
        const g = new Map();
        for (const p of all) { const v = p[f]; if (v == null || String(v).trim() === '') continue; const k = foldTxt(v); if (!g.has(k)) g.set(k, new Map()); const m = g.get(k); m.set(v, (m.get(v) || 0) + 1); }
        const winner = new Map();
        for (const [k, m] of g) if (m.size > 1) winner.set(k, [...m.entries()].sort((a, b) => b[1] - a[1])[0][0]);
        for (const p of all) {
          const v = p[f]; if (v == null) continue;
          const w = winner.get(foldTxt(v));
          if (w && v !== w) add(p, String(v).trim() === String(w).trim()
            ? `${label} con espacios de más: "${String(v).trim()}"`
            : `${label} escrito distinto: "${v}" (la mayoría usa "${w}")`);
        }
      }
      // 2a) Clasificación creativa: Tendencia / Stay & Play escritos distinto
      //     (el laboratorio de TikTok agrupa por este texto)
      for (const p of all) {
        for (const [f, label] of [['campaign', 'Campaña'], ['subcampaign', 'Subcampaña']]) {
          const v = String(p[f] || ''); if (!v.trim()) continue;
          const fv = foldTxt(v);
          if (RX_STAY.test(fv) && !v.includes('Stay & Play')) add(p, `Clasificación: ${label} "${v.trim()}" escrito distinto (usar "Stay & Play")`);
          else if (RX_TEND.test(fv) && !/(^|[^A-Za-zÁ-ú])Tendencia([^A-Za-zÁ-ú]|$)/.test(v)) add(p, `Clasificación: ${label} "${v.trim()}" escrito distinto (usar "Tendencia")`);
          else if (/\btrend/.test(fv) && !RX_TEND.test(fv)) add(p, `Clasificación: ${label} "${v.trim()}" ¿es Tendencia? (si lo es, escribe "Tendencia" para que entre al análisis)`);
        }
      }
      // 2b) Nombres de influencer casi iguales ("Paty Meza" / "Patty Meza")
      {
        const lev = (a, b) => {
          if (Math.abs(a.length - b.length) > 1) return 2;
          const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
          for (let j = 1; j <= b.length; j++) d[0][j] = j;
          for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
          return d[a.length][b.length];
        };
        const cnt = new Map();
        for (const p of all) { const n = String(p.influencer_name || '').trim(); if (n) cnt.set(n, (cnt.get(n) || 0) + 1); }
        const names = [...cnt.keys()];
        const alias = new Map();
        for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
          const a = names[i], b = names[j], fa = foldTxt(a).replace(/\s/g, ''), fb = foldTxt(b).replace(/\s/g, '');
          if (fa.length >= 4 && fa !== fb && lev(fa, fb) === 1) {
            const [minor, major] = cnt.get(a) <= cnt.get(b) ? [a, b] : [b, a];
            alias.set(minor, major);
          }
        }
        for (const p of all) { const n = String(p.influencer_name || '').trim(); if (alias.has(n)) add(p, `Nombre de influencer parecido a otro: "${n}" (¿es "${alias.get(n)}"?)`); }
      }
      for (const p of all) {
        // 3) Link mal capturado
        const l = (p.link || '').trim();
        if (l) {
          const img = /imgur\.com|\.(png|jpe?g|webp|gif)(\?|$)/i.test(l);
          if (!/^https?:\/\//i.test(l) || /\s/.test(l) || (l.match(/https?:\/\//gi) || []).length > 1) add(p, 'Link mal capturado (espacios, texto extra o dos links pegados)');
          else if (!img && PLAT_DOMAIN[p.platform] && !PLAT_DOMAIN[p.platform].test(l)) add(p, `Link de otra plataforma en la pestaña ${p.platform}`);
        }
        // 4) Fecha, semana, mes y año
        if (p.date) {
          const d = parseDate(p.date);
          if (!d || isNaN(d)) add(p, `Fecha inválida ("${p.date}")`);
          else {
            if (p.year != null && +p.year !== d.getFullYear()) add(p, `Año no coincide con la fecha (${p.year} vs ${d.getFullYear()})`);
            if (p.month && foldTxt(p.month) !== MES_ES[d.getMonth()]) add(p, `Mes no coincide con la fecha (${p.month} vs ${MES_ES[d.getMonth()][0].toUpperCase() + MES_ES[d.getMonth()].slice(1)})`);
            if (d >= PRESS_WEEK1 && p.week != null) {
              const wk = Math.floor((d - PRESS_WEEK1) / 864e5 / 7) + 1;
              if (+p.week !== wk) add(p, `Semana no coincide con la fecha (S${p.week} vs S${wk})`);
            }
          }
        }
        // 5) Valores fuera de catálogo
        if (p.format && PLAT_FORMATS[p.platform] && !PLAT_FORMATS[p.platform].some(x => foldTxt(x) === foldTxt(p.format))) add(p, `Formato "${p.format}" no corresponde a ${p.platform}`);
        for (const [f, allowed] of Object.entries(CATALOG)) {
          if (p[f] && !allowed.some(x => foldTxt(x) === foldTxt(p[f]))) add(p, `${f === 'strategy' ? 'Tipo Pauta' : 'Tipo Contenido'} fuera de catálogo: "${p[f]}"`);
        }
        // 6) Números incoherentes
        if (p.basic_interactions != null && p.interactions != null && p.interactions < p.basic_interactions) add(p, 'Inter. Totales menor que Inter. Básicas');
        // 7) v68 — Campos que alimentan KPIs y análisis
        if (!p.product || !String(p.product).trim()) add(p, 'Sin Producto');
        if (askYes(p.is_influencer) && !String(p.influencer_name || '').trim()) add(p, '¿Influencer? = Sí pero sin Nombre Influencer');
      }
      // 8) v68 — Videos sin VTR o sin duración (el KPI de VTR 0–30 s los necesita).
      //    Solo en plataformas donde la mayoría de los videos sí trae el dato.
      {
        const VID = ['Reels', 'Video', 'Short', 'Live'];
        const byPlat = new Map();
        for (const p of all) if (VID.includes(p.format) && p.views > 0) { if (!byPlat.has(p.platform)) byPlat.set(p.platform, []); byPlat.get(p.platform).push(p); }
        for (const [pl, vids] of byPlat) {
          const hasV = vids.filter(p => p.vtr > 0).length / vids.length, hasD = vids.filter(p => p.duration > 0).length / vids.length;
          for (const p of vids) {
            if (hasV >= 0.6 && !(p.vtr > 0)) add(p, 'Video sin VTR (la mayoría de los videos de ' + pl + ' sí lo tiene)');
            if (hasD >= 0.6 && !(p.duration > 0)) add(p, 'Video sin Duración (seg)');
          }
        }
      }
      return out;
    }
function computeDataQuality(posts, allForChecks) {
      const capture = computeCaptureChecks(allForChecks && allForChecks.length ? allForChecks : posts);
      const issues = [];
      const byWeek = new Map();
      const counts = { sinMetricas: 0, sinPauta: 0, sinClasif: 0, imposibles: 0, conMiniatura: 0, captura: 0, duplicados: 0, campos: 0 };
      for (const p of posts) {
        const tags = [];
        if (!hasMetrics(p)) { tags.push('Sin métricas'); counts.sinMetricas++; }
        if (!p.strategy) { tags.push('Sin Tipo Pauta'); counts.sinPauta++; }
        if (!p.format || !p.content_type) { tags.push(!p.format && !p.content_type ? 'Sin Formato ni Tipo Contenido' : !p.format ? 'Sin Formato' : 'Sin Tipo Contenido'); counts.sinClasif++; }
        if ((p._flags || []).length) { tags.push('Valor imposible (' + (p._flags.includes('er') ? 'ER Básico > 100%' : 'CTR > 100%') + ')'); counts.imposibles++; }
        const cap = capture.get(p);
        if (cap && cap.length) {
          tags.push(...cap); counts.captura++;
          if (cap.some(t => /^(Link duplicado|Mismo link)/.test(t))) counts.duplicados++;
          if (cap.some(t => !/^(Link duplicado|Mismo link)/.test(t))) counts.campos++;
        }
        if (tags.length) issues.push({ post: p, tags });
        if (p.week != null) {
          const k = (postYear(p) || '') + '-' + p.week;
          if (!byWeek.has(k)) byWeek.set(k, { year: postYear(p), week: p.week, total: 0, pending: 0 });
          const w = byWeek.get(k); w.total++; if (!hasMetrics(p)) w.pending++;
        }
      }
      const weeks = [...byWeek.values()].sort((a, b) => (b.year - a.year) || (b.week - a.week)).slice(0, 8);
      const ts = (p) => { const d = parseDate(p.date); return d ? d.getTime() : 0; };
      issues.sort((a, b) => ts(b.post) - ts(a.post));
      return { counts, weeks, issues, total: posts.length };
    }
const PRESS_WEEK1 = new Date(2025, 11, 28);
const FOL_LABEL = (n) => /samsungmexico/i.test(n) ? 'Samsung Mexico' : /samsungmobile/i.test(n) ? 'Samsung Mobile' : /linkedin/i.test(n) ? 'LinkedIn*' : n;
const isPaidP = (p) => /paid|pauta|pagad/i.test(p.strategy || '');
const askFold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ASK_VOCAB = ('copys texto textos intencion intenciones gancho ganchos largo longitud hashtag hashtags pregunta preguntas humor venta firmados tiktok tiktoks instagram facebook youtube linkedin threads twitter reels carrusel carruseles stories historias shorts '
      + 'video videos organico organicos organica pauta pautado pautados pagado alcance impresiones reproducciones interacciones '
      + 'comentarios compartidos guardados reacciones duracion promedio mediana semana semanas meses enero febrero marzo abril mayo '
      + 'junio julio agosto septiembre octubre noviembre diciembre publicaciones publicacion influencer influencers campana campanas '
      + 'subcampana producto productos formato formatos plataforma plataformas mejores peores cuantos cuantas engagement seguidores '
      + 'ultimos ultimas pasada pasado anterior comparado versus tendencia tendencias lanzamiento teaser sustain unpacked retencion '
      + 'segundos minutos domingo lunes martes miercoles jueves viernes sabado sabados domingos global local regional muestrame '
      + 'ensename publicamos visualizaciones duran duraron trimestre semestre basico totales historico horario horarios carousel durar deben debe').split(' ');
const ASK_STOP = new Set(('para pero entre sobre desde hasta cuando donde tiene tienen tuvo tuvieron fueron estan esta este estos estas '
      + 'cambio cambiaron data datos gano ganaron gana ganan equipo invertir importante importantes seguir haciendo dado trabajado quien ahora salga salgan sale salen cerramos ordenado ordenados ordenadas necesito necesitamos ejemplo ejemplos referencia referencias refes neta oye onda aprendizaje aprendizajes aprendemos aprendimos resumeme lanzar desempeno rendimiento vale pena quiero quisiera queremos dame danos pasame pasanos traeme sacame listame enlistame muestranos ensenanos todo todos todas cual cuales cuanto cuanta hace mismo general nuestro nuestra cuenta gente personas tiempo '
      + 'veces como saber dime menos mayor menor alto alta bajo baja contenido contenidos posts post piezas pieza datos data numero cantidad '
      + 'volumen solo sin con que los las del por fue han hemos sido salio salieron aparecieron participaron nos ese esa eso algo cada puedes podrias favor buscar busca '
      + 'muestra ver lista listado mejor peor mas muy bien mal hay habia publicado publicados subido subimos fecha dias mes ano anos '
      + 'semana dia hoy ayer primer primera primeros ultimo ultima viral virales record maximo minimo').split(' '));
const askCanon = (w) => w.replace(/qu/g, 'k').replace(/c(?=[ei])/g, 's').replace(/z/g, 's').replace(/c/g, 'k')
      .replace(/v/g, 'b').replace(/h/g, '').replace(/ll/g, 'y').replace(/(.)\1+/g, '$1');
const ASK_VSET = new Set(ASK_VOCAB);
const ASK_CANON = new Map(ASK_VOCAB.map(w => [askCanon(w), w]));
function askLev(a, b, max) {
      if (Math.abs(a.length - b.length) > max) return max + 1;
      let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const cur = [i]; let rowMin = i;
        for (let j = 1; j <= b.length; j++) {
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev[j - 2] + 1);
          rowMin = Math.min(rowMin, cur[j]);
        }
        if (rowMin > max) return max + 1;
        prev = cur;
      }
      return prev[b.length];
    }
function askFix(tok) {
      if (tok.length < 4 || /[\d§]/.test(tok) || ASK_VSET.has(tok) || ASK_STOP.has(tok)) return tok;
      if (/^(?:famgx[zsa]|grabad[oa]s?|segundo|segunda|primero|tercero|cuarto|fmttexto|alcanceseg|alcancenoseg|tasareco|tasaconv|erlao)$/.test(tok)) return tok;
      const c = ASK_CANON.get(askCanon(tok)); if (c) return c;
      if (tok.length < 5) return tok;
      const max = tok.length >= 8 ? 2 : 1; let best = null, bd = max + 1;
      for (const w of ASK_VOCAB) { const d = askLev(tok, w, max); if (d < bd) { bd = d; best = w; } }
      return bd <= max ? best : tok;
    }
const askDayN = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const askWkStart = (y) => { const j = new Date(y, 0, 1); return new Date(y, 0, 1 - j.getDay()); };
function askWkOf(d) {
      let y = d.getFullYear();
      if (askDayN(d) >= askDayN(askWkStart(y + 1))) y++;
      return y * 100 + Math.floor((askDayN(d) - askDayN(askWkStart(y))) / 7) + 1;
    }
function askWkRange(k) {
      const y = Math.floor(k / 100), w = k % 100, s = askWkStart(y);
      const a = new Date(s.getFullYear(), s.getMonth(), s.getDate() + (w - 1) * 7);
      return [a, new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6)];
    }
const askWkAdd = (k, n) => { const a = askWkRange(k)[0]; return askWkOf(new Date(a.getFullYear(), a.getMonth(), a.getDate() + n * 7 + 1)); };
const askD = (() => {
      const cache = new WeakMap();
      return (p) => {
        let o = cache.get(p);
        if (!o) {
          const d = parseDate(p.date);
          o = d ? { d, n: askDayN(d), y: d.getFullYear(), m: d.getMonth() + 1, dow: d.getDay(), wk: p.wk || askWkOf(d) }
                : { d: null, n: null, y: calYear(p), m: postMonth(p), dow: null, wk: p.wk || null };
          cache.set(p, o);
        }
        return o;
      };
    })();
const ASK_MES = { enero: 1, ene: 1, febrero: 2, feb: 2, marzo: 3, mar: 3, abril: 4, abr: 4, mayo: 5, may: 5, junio: 6, jun: 6,
      julio: 7, jul: 7, agosto: 8, ago: 8, septiembre: 9, setiembre: 9, sept: 9, sep: 9, octubre: 10, oct: 10, noviembre: 11, nov: 11,
      diciembre: 12, dic: 12 };
const ASK_MES_RX = '(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sept|sep|oct|nov|dic)';
const ASK_MES_C = ['', 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const askDS = (d) => `${d.getDate()} ${ASK_MES_C[d.getMonth() + 1]}`;
const askDL = (d) => `${d.getDate()} ${ASK_MES_C[d.getMonth() + 1]} ${d.getFullYear()}`;
function askPWeek(k) {
      const [a, b] = askWkRange(k);
      return { kind: 'week', current: k === askWkOf(new Date()), label: `Semana ${k % 100} de ${Math.floor(k / 100)}`, short: `S${k % 100}`, sub: `${askDS(a)} – ${askDL(b)}`,
               test: (p) => askD(p).wk === k, prev: () => askPWeek(askWkAdd(k, -1)), dash: { year: Math.floor(k / 100), weeks: [k] } };
    }
function askPWeeks(k1, k2) {
      if (k1 > k2) [k1, k2] = [k2, k1];
      if (k1 === k2) return askPWeek(k1);
      const ks = []; for (let k = k1; k <= k2 && ks.length < 120; k = askWkAdd(k, 1)) ks.push(k);
      const [a] = askWkRange(k1), [, b] = askWkRange(k2), y1 = Math.floor(k1 / 100), y2 = Math.floor(k2 / 100);
      return { kind: 'weeks', label: `Semanas ${k1 % 100}${y1 !== y2 ? ` de ${y1}` : ''} a ${k2 % 100} de ${y2}`, short: `S${k1 % 100}–S${k2 % 100}`,
               sub: `${askDS(a)} – ${askDL(b)}`, test: (p) => { const w = askD(p).wk; return w != null && w >= k1 && w <= k2; },
               prev: () => askPWeeks(askWkAdd(k1, -ks.length), askWkAdd(k1, -1)), dash: { year: y1 === y2 ? y1 : 'all', weeks: ks } };
    }
function askPMonth(y, m) {
      return { kind: 'month', current: y === new Date().getFullYear() && m === new Date().getMonth() + 1, label: `${MONTH_NAMES[m - 1]} ${y}`, short: `${ASK_MES_C[m]} ${String(y).slice(2)}`,
               test: (p) => { const o = askD(p); return o.y === y && o.m === m; },
               prev: () => m === 1 ? askPMonth(y - 1, 12) : askPMonth(y, m - 1), dash: { year: y, months: [m] } };
    }
function askPMonths(y1, m1, y2, m2) {
      let i1 = y1 * 12 + m1 - 1, i2 = y2 * 12 + m2 - 1; if (i1 > i2) [i1, i2] = [i2, i1];
      if (i1 === i2) return askPMonth(Math.floor(i1 / 12), i1 % 12 + 1);
      const Y1 = Math.floor(i1 / 12), M1 = i1 % 12 + 1, Y2 = Math.floor(i2 / 12), M2 = i2 % 12 + 1, len = i2 - i1 + 1;
      const months = []; for (let i = i1; i <= i2; i++) months.push(i % 12 + 1);
      return { kind: 'months', label: `${MONTH_NAMES[M1 - 1]}${Y1 !== Y2 ? ' ' + Y1 : ''} a ${MONTH_NAMES[M2 - 1].toLowerCase()} ${Y2}`,
               short: `${ASK_MES_C[M1]}–${ASK_MES_C[M2]} ${String(Y2).slice(2)}`,
               test: (p) => { const o = askD(p); if (!o.y || !o.m) return false; const i = o.y * 12 + o.m - 1; return i >= i1 && i <= i2; },
               prev: () => { const j2 = i1 - 1, j1 = i1 - len; return askPMonths(Math.floor(j1 / 12), j1 % 12 + 1, Math.floor(j2 / 12), j2 % 12 + 1); },
               dash: Y1 === Y2 ? { year: Y1, months } : null };
    }
function askPYear(y) {
      return { kind: 'year', current: y === new Date().getFullYear(), label: `${y}`, short: `${y}`, test: (p) => perYear(p) === y, prev: () => askPYear(y - 1), dash: { year: y } };
    }
function askPDays(a, b, label) {
      const na = askDayN(a), nb = askDayN(b), len = nb - na + 1;
      return { kind: 'days', label: label || (na === nb ? askDL(a) : `${askDS(a)} – ${askDL(b)}`), short: na === nb ? askDS(a) : `${askDS(a)}–${askDS(b)}`,
               test: (p) => { const n = askD(p).n; return n != null && n >= na && n <= nb; },
               prev: () => askPDays(new Date(a.getFullYear(), a.getMonth(), a.getDate() - len), new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1)),
               dash: null };
    }
const ASK_SKIP_VALUES = new Set(['n a', 'na', 'sin', 'otro', 'otros', 'general', 'unpacked', 'invitacion', 'awareness', 'ninguno', 'none',
      'tbd', 'ugc', 'cta', 'pre order', 'teaser', 'launch', 'sustain', 'video', 'videos', 'reels', 'stories', 'live', 'post', 'posts']);
const ASK_COMMON = new Set(('lunes martes miercoles jueves viernes sabado domingo influencer influencers creadores creador evento eventos tips promo '
      + 'promocion contenido contenidos dinamica dinamicas oferta ofertas registro post posts video videos reel tiktok instagram facebook youtube '
      + 'organico paid pauta always alcance verano invierno primavera otono semana mes ano historia').split(' '));
const askCatalogCache = new WeakMap();
function askCatalog(allPosts) {
      let c = askCatalogCache.get(allPosts);
      if (c) return c;
      const entries = [];
      const seen = new Set();
      const add = (dim, v, pri) => {
        if (!v) return;
        let k = askFold(v).replace(/[^a-z0-9&]+/g, ' ').replace(/\s+/g, ' ').trim();
        let pre = '';
        if (dim === 'products') {
          if (/^galaxy /.test(k)) { const rest = k.slice(7); if (rest.length >= 3) { k = rest; pre = '(?:galaxy\\s*)?'; } else { k = rest; pre = 'galaxy\\s*'; } }
          if (/^z /.test(k)) { k = k.slice(2); pre += '(?:z\\s*)?'; }
        }
        if (k.length < 2 || (!pre && k.length < 3) || ASK_SKIP_VALUES.has(k)) return;
        if (RX_STAY.test(k) || RX_TEND.test(k)) return;
        if (k.split(' ').every(w => ASK_VSET.has(w) || ASK_MES[w] || ASK_STOP.has(w) || ASK_COMMON.has(w) || /^\d+$/.test(w))) return;
        const sk = dim + '|' + k; if (seen.has(sk)) return; seen.add(sk);
        const tok = (w) => w.replace(/&/g, '\\s*(?:&|and|y)?\\s*').replace(/([a-z])(?=\d)/g, '$1\\s*').replace(/(\d)(?=[a-z])/g, '$1\\s*');
        const src = pre + k.split(' ').map(tok).join('[\\s\\-.]*');
        entries.push({ dim, value: v, len: k.replace(/ /g, '').length + (/galaxy/.test(pre) ? 6 : 0), pri, rx: new RegExp('(?<![a-z0-9])' + src + '(?![a-z0-9])', 'g') });
      };
      const vals = (f) => [...new Set(allPosts.map(f).filter(Boolean))];
      vals(p => p.product).forEach(v => add('products', v, 0));
      vals(p => p.campaign).forEach(v => add('campaigns', v, 1));
      vals(p => p.subcampaign).forEach(v => add('subcampaigns', v, 2));
      vals(p => askIsInfl(p) && p.influencer_name ? String(p.influencer_name).trim() : null).forEach(v => add('influencers', v, 3));
      entries.sort((a, b) => b.len - a.len || a.pri - b.pri);
      c = { entries,
            campaigns: vals(p => p.campaign), subcampaigns: vals(p => p.subcampaign), products: vals(p => p.product),
            stages: vals(p => p.stage), objectives: vals(p => p.objective), influencers: vals(p => p.influencer_name) };
      askCatalogCache.set(allPosts, c);
      return c;
    }
const ASK_VIDEO_FORMATS = ['Reels', 'Video', 'Short', 'Live'];
const askYes = (v) => /^s[ií]/i.test(String(v || '').trim());
const askIsInfl = (p) => askYes(p.is_influencer) || !!(p.influencer_name && !/^(n\/?a|no|-)$/i.test(String(p.influencer_name).trim()));
const ASK_FDIMS = {
      platforms:    { label: 'Plataforma',   get: (p) => p.platform },
      formats:      { label: 'Formato',      get: (p) => p.format },
      strategies:   { label: 'Pauta',        get: (p) => p.strategy, show: (v) => v === 'Paid' ? 'Pauta' : v },
      contentTypes: { label: 'Contenido',    get: (p) => p.content_type },
      stages:       { label: 'Etapa',        get: (p) => p.stage, show: (v) => String(v).replace(/^\d+\.\s*/, '') },
      objectives:   { label: 'Objetivo',     get: (p) => p.objective },
      products:     { label: 'Producto',     get: (p) => p.product },
      campaigns:    { label: 'Campaña',      get: (p) => p.campaign },
      subcampaigns: { label: 'Subcampaña',   get: (p) => p.subcampaign },
      influencers:  { label: 'Influencer',   get: (p) => p.influencer_name ? String(p.influencer_name).trim() : null },
      families:     { label: 'Familia',      get: (p) => p.family || null },
      props:        { label: 'Proporción',   test: (p, v) => { const z = String(p.proportion || '').toLowerCase().replace(/\s+/g, ''); return !!z && (v === 'Vertical' ? /^(?:9:16|4:5|2:3|3:4|vertical)/.test(z) : v === 'Horizontal' ? /^(?:16:9|4:3|horizontal)/.test(z) : v === 'Cuadrado' ? /^(?:1:1|cuadrad)/.test(z) : z === v); } },
      special:      { label: 'Contenido TikTok', get: (p) => ttGroupOf(p).k, show: (v) => v === 'stay' ? 'Stay & Play' : v === 'tend' ? 'Tendencia' : v },
      flags:        { label: 'Atributo', test: (p, v) => v === 'infl' ? askIsInfl(p) : v === 'noinfl' ? !askIsInfl(p) : v === 'ai' ? askYes(p.ai) : v === 'noai' ? !askYes(p.ai)
                      : v === 'subs' ? askYes(p.subtitles) : v === 'nosubs' ? !askYes(p.subtitles) : v === 'audio' ? askYes(p.audio) : v === 'noaudio' ? !askYes(p.audio) : true,
                      show: (v) => ({ infl: 'Con influencer', noinfl: 'Sin influencer', ai: 'Hecho con IA', noai: 'Sin IA', subs: 'Con subtítulos', nosubs: 'Sin subtítulos', audio: 'Con audio', noaudio: 'Sin audio' }[v] || v) },
      // v84 — copy
      copytxt:      { label: 'El copy dice', test: (p, v) => !!p.copy && cpFold(p.copy).includes(v), show: (v) => `«${v}»` },
      copyint:      { label: 'Intención del copy', get: (p) => { const c = copyProfile(p); return c ? c.intent : null; } },
      copyf:        { label: 'Copy', test: (p, v) => { const c = copyProfile(p); if (!c) return false;
                        return v === 'q' ? c.gancho === 'Pregunta' || /\?/.test(p.copy) : v === 'nohash' ? c.nh === 0 : v === 'hash3' ? c.nh >= 3 : v === 'hash' ? c.nh > 0
                          : v === 'cm' ? c.cm : v === 'persona' ? c.voz === 'Persona' : v === 'marca' ? c.voz === 'Marca' : v === 'link' ? c.cta === 'Link o compra'
                          : v === 'coment' ? c.cta === 'Pide comentar' : v === 'noprod' ? c.prod === 'No lo nombra' : v === 'remate' ? c.prod === 'Como remate'
                          : v === 'corto' ? c.len <= 60 : v === 'largo' ? c.len > 200 : v === 'emoji' ? c.emo > 0 : v === 'any' ? true : true; },
                      show: (v) => ({ q: 'Con pregunta', nohash: 'Sin hashtags', hash3: '3 hashtags o más', hash: 'Con hashtags', cm: 'Firma el CM', persona: 'Voz de persona', marca: 'Voz de marca',
                        link: 'Manda a link o compra', coment: 'Pide comentar', noprod: 'No nombra el producto', remate: 'Producto como remate', corto: 'Copy corto (≤60)', largo: 'Copy largo (+200)', emoji: 'Con emojis', any: 'Con copy' }[v] || v) },
      dows:         { label: 'Día', test: (p, v) => askD(p).dow === v, show: (v) => ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][v] },
    };
const ASK_SEGMENT_DIMS = ['families', 'props', 'formats', 'strategies', 'contentTypes', 'stages', 'objectives', 'products', 'campaigns', 'subcampaigns', 'influencers', 'special', 'flags', 'copytxt', 'copyint', 'copyf'];
const askDimTest = (dim, v) => ASK_FDIMS[dim].test ? (p) => ASK_FDIMS[dim].test(p, v) : (p) => ASK_FDIMS[dim].get(p) === v;
const askShow = (dim, v) => (ASK_FDIMS[dim].show ? ASK_FDIMS[dim].show(v) : v);
const askPct = (v) => erFmt(v);
/* Duraciones como se dicen: «tres minutos», «minuto y medio», «de medio minuto», «de 3 minutos o más». Todo se pasa a segundos antes de leer lo demás */
const ASK_NW = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, 'veinticinco': 25, treinta: 30, 'treinta y cinco': 35, cuarenta: 40, 'cuarenta y cinco': 45, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100 };
const askDurWords = (raw) => { if (!/\b(?:segundos?|segs?|minutos?|minutitos?|mins?|horas?)\b|\d ?s\b|\d:\d\d\b/.test(raw)) return raw; const W = `(?:\\d+(?:[.,]\\d+)?|${Object.keys(ASK_NW).sort((a, b) => b.length - a.length).join('|')})`, n = w => ASK_NW[w] || +String(w).replace(',', '.'), S = '(?:segundos?|segs?|s)', MI = '(?:minutos?|minutitos?|mins?)', R = (re, f) => { raw = raw.replace(new RegExp(re, 'g'), f); };
  R(`\\b(${W}) (?:a|y|-|al) (${W}) ?${MI}\\b(?! y medio)`, (m, a, b) => `${n(a) * 60} y ${n(b) * 60} segundos`); R(`\\b(${W}) (?:a|y|-|al) (${W}) ?${S}\\b`, (m, a, b) => /^(?:treinta|cuarenta|\d+)$/.test(a) && !/^\d/.test(a) && n(b) < 10 ? m : `${n(a)} y ${n(b)} segundos`);
  R(`\\b(?:(${W}) )?${MI} y medio\\b`, (m, a) => `${(a ? n(a) : 1) * 60 + 30} segundos`); R(`\\b(${W}) ?${MI} (?:con |y )?(${W}) ?${S}\\b`, (m, a, b) => `${n(a) * 60 + n(b)} segundos`); R('\\bmedio minuto\\b', '30 segundos'); R('\\bmedia hora\\b(?! antes| despues)', '1800 segundos'); R(`\\b(${W}) ?${MI}\\b`, (m, a) => `${Math.round(n(a) * 60)} segundos`); R(`\\b((?:duran?|duren?|duraron|mas de|menos de|arriba de|al menos) )(una|dos|tres|\\d) horas?\\b`, (m, p, a) => `${p}${n(a) * 3600} segundos`); R(`\\b(${W}) ?${S}\\b`, (m, a) => `${Math.round(n(a))} segundos`);
  const N = '(\\d+) segundos', DU = '(?:(?:que )?(?:dur(?:an?|en?|aron|aran|ado|e)|tengan?|tienen?|sean)(?: de)? )?(?:de |con )?';
  R(`\\b${DU}entre (\\d+) (?:y|a) ${N}\\b`, 'de $1 a $2 segundos'); R(`\\b${DU}(\\d+) y ${N}\\b`, ' de $1 a $2 segundos'); R(`\\b${DU}(?:al menos|minimo|como minimo|por lo menos|desde|a partir de) (?:de |los )?${N}\\b(?! (?:a|hasta))`, ' de $1 a 99999 segundos'); R(`\\b${DU}${N} (?:o mas|en adelante|para arriba|como minimo|minimo)\\b`, ' de $1 a 99999 segundos'); R(`\\b${DU}${N} (?:o menos|para abajo|como maximo|maximo)\\b`, ' hasta $1 segundos');
  R(`\\b(?:que )?(?:no (?:pas\\w+|super\\w+|rebas\\w+|dur\\w+ mas) (?:de )?(?:los )?|${DU}no mas de )${N}\\b`, ' hasta $1 segundos'); R(`\\b(?:que )?(?:pas(?:an?|en?|aron)|super(?:an?|en?|aron)|rebas(?:an?|en?|aron)) (?:de )?(?:los )?${N}\\b`, ' de mas de $1 segundos'); R(`\\b${DU}(?:mas(?: largos?)? de|por encima de|arriba de|mayor(?:es)? (?:a|de)|superior(?:es)? a) (?:los )?${N}\\b`, ' de mas de $1 segundos'); R(`\\b${DU}(?:menos de|por debajo de|abajo de|debajo de|menor(?:es)? (?:a|de)|inferior(?:es)? a) (?:los )?${N}\\b`, ' de menos de $1 segundos');
  /* «un video de un minuto» no es de 60 segundos exactos: se toma alrededor, y el chip lo dice */
  R(`(?<!mas |menos |a \\d{1,5} )\\b(?:de |que dur(?:an?|en?|aron) |dur(?:an?|en?|aron) |con duracion de )(?:unos |como |aprox(?:imadamente)? |alrededor de )?${N}\\b(?! a )`, (m, a, i, t) => /(?:primer\w*|ultim\w*) $/.test(t.slice(0, i)) ? m : ` de ${Math.max(1, +a - Math.max(1, Math.round(a * .1)))} a ${+a + Math.max(1, Math.round(a * .1))} segundos apr${a} `);
  return raw.replace(/\s+/g, ' '); };
const askDurT = (s) => s >= 3600 ? `${Math.floor(s / 3600)} h${Math.round(s % 3600 / 60) ? ` ${Math.round(s % 3600 / 60)} min` : ''}` : s >= 60 && s % 60 === 0 ? `${s / 60} min` : s > 90 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
/* La duración, siempre con las mismas palabras: en el chip, en el titular y en los avisos */
const askDurSay = (d) => { const { min, max } = d; return d.ap ? `cerca de ${askDurT(d.ap)}` : min != null && max != null ? min >= 60 && max >= 60 || (min % 60 === 0) === (max % 60 === 0) && min >= 60 ? `${askDurT(min)} a ${askDurT(max)}`.replace(/^(\d+) min a (\d+ min)$/, '$1 a $2') : `${min} a ${max} s` : max != null ? `${d.strict ? 'menos de' : 'hasta'} ${askDurT(max)}` : d.incl ? `${askDurT(min)} o más` : `más de ${askDurT(min)}`; };
const askSec = (v) => v == null ? '—' : `${(+v).toLocaleString('es-MX', { maximumFractionDigits: v < 10 ? 1 : 0 })} s`;
const askOkRate = (p) => p.reach > 0 && !(p._flags || []).includes('er') && p.format !== 'Stories';
const ASK_METRICS = {
      posts:       { label: 'Publicaciones',     kind: 'count', fmt: fmt },
      reach:       { label: 'Alcance',           kind: 'sum', field: 'reach', fmt: fmt },
      impressions: { label: 'Impresiones',       kind: 'sum', field: 'impressions', fmt: fmt },
      views:       { label: 'Reproducciones',    kind: 'sum', field: 'views', fmt: fmt },
      inter:       { label: 'Interacciones',     kind: 'sum', field: 'interactions', fmt: fmt },
      binter:      { label: 'Interacciones básicas', kind: 'sum', field: 'basic_interactions', fmt: fmt },
      comments:    { label: 'Comentarios',       kind: 'sum', field: 'comments', fmt: fmt },
      shares:      { label: 'Compartidos',       kind: 'sum', field: 'shares', fmt: fmt },
      saves:       { label: 'Guardados',         kind: 'sum', field: 'saves', fmt: fmt },
      reactions:   { label: 'Reacciones',        kind: 'sum', field: 'reactions', fmt: fmt },
      clics:       { label: 'Clics',             kind: 'sum', field: 'clics', fmt: fmt },
      followers:   { label: 'Nuevos seguidores', kind: 'sum', field: 'new_followers', fmt: fmt },
      ber:         { label: 'ER básico',         kind: 'rate', pct: true, fmt: askPct, agg: 'basic_er_avg', how: 'promedio por post, sin Stories',
                     pv: (p) => askOkRate(p) && p.basic_er != null ? p.basic_er : null },
      er:          { label: 'ER con views',          kind: 'rate', pct: true, fmt: askPct, agg: 'er_avg', how: 'promedio por post, sin Stories',
                     pv: (p) => askOkRate(p) && p.er != null ? p.er : null },
      vtr:         { label: 'VTR',               kind: 'rate', pct: true, fmt: askPct, agg: 'vtr_avg', how: 'promedio por video, como la BDD',
                     pv: (p) => p.vtr != null && isFinite(p.vtr) ? p.vtr : null },
      ctr:         { label: 'CTR',               kind: 'rate', pct: true, fmt: askPct, agg: 'ctr_avg', how: 'solo posts con clics registrados',
                     pv: (p) => p.ctr > 0 && p.reach > 0 && !(p._flags || []).includes('ctr') ? p.ctr : null }, /* sobre alcance, como el total: ya no pide impresiones */
      repost:      { label: 'Repost',            kind: 'sum', field: 'repost', fmt: fmt, how: 'solo Instagram lo trae' },
      lao:         { label: 'ER LAO',            kind: 'avg', pct: true, fmt: askPct, how: 'promedio por post de Instagram: interacciones básicas y seguidores ganados entre alcance', pv: (p) => p.er_lao != null && isFinite(p.er_lao) ? p.er_lao : null },
      reco:        { label: 'Tasa de recomendación', kind: 'avg', pct: true, fmt: askPct, how: 'promedio por post con el dato capturado', pv: (p) => p.reco != null && isFinite(p.reco) ? p.reco : null },
      conv:        { label: 'Tasa de conversación', kind: 'avg', pct: true, fmt: askPct, how: 'promedio por post con el dato capturado', pv: (p) => p.conv != null && isFinite(p.conv) ? p.conv : null },
      reachf:      { label: 'Alcance en seguidores', kind: 'avg', pct: true, fmt: askPct, how: 'qué parte del alcance fueron seguidores, promedio por post', pv: (p) => p.reach_f != null && isFinite(p.reach_f) ? p.reach_f : null },
      reachnf:     { label: 'Alcance en no seguidores', kind: 'avg', pct: true, fmt: askPct, how: 'qué parte del alcance fue gente que no nos sigue, promedio por post', pv: (p) => p.reach_nf != null && isFinite(p.reach_nf) ? p.reach_nf : null },
      slides:      { label: 'Slides',            kind: 'avg', field: 'slides', fmt: (v) => v == null ? '—' : (+v).toLocaleString('es-MX', { maximumFractionDigits: 1 }), how: 'carruseles con el dato capturado' },
      dur:         { label: 'Duración',          kind: 'avg', field: 'duration', fmt: askSec, how: 'videos con duración capturada' },
      watch:       { label: 'Tiempo promedio de vista', kind: 'avg', field: 'avg_watch_time', fmt: askSec, how: 'posts con el dato capturado' },
    };
const askPV = (M, p) => M.pv ? M.pv(p) : M.field ? (M.kind === 'avg' ? (p[M.field] > 0 ? p[M.field] : null) : (p[M.field] != null ? p[M.field] : null)) : 1;
const askMedian = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function askStats(posts) {
      const a = emptyAgg(); for (const p of posts) aggAdd(a, p);
      const f = aggFinalize(a);
      const avgOf = (fd) => { let s = 0, n = 0; for (const p of posts) if (p[fd] > 0) { s += p[fd]; n++; } return n ? s / n : null; };
      const nf = posts.reduce((s, p) => s + (p.new_followers || 0), 0);
      return { n: posts.length, reach: f.reach, impressions: f.impressions, views: f.views, inter: f.inter, binter: f.basic_inter,
               comments: f.comments, shares: f.shares, saves: f.saves, reactions: f.reactions, clics: f.clics, followers: nf,
               ber: f.basic_er_avg, er: f.er_avg, vtr: f.vtr_avg, ctr: f.ctr_avg, dur: avgOf('duration'), watch: avgOf('avg_watch_time'),
               nBer: posts.filter(p => ASK_METRICS.ber.pv(p) != null).length, nVtr: posts.filter(p => ASK_METRICS.vtr.pv(p) != null).length,
               nDur: posts.filter(p => p.duration > 0).length };
    }
function askValue(posts, mk, mode, st) {
      const M = ASK_METRICS[mk];
      if (M.kind === 'count') return { v: posts.length, n: posts.length };
      const vals = []; for (const p of posts) { const v = askPV(M, p); if (v != null) vals.push(v); }
      const n = vals.length;
      if (!n && M.kind !== 'sum') return { v: null, n: 0 };
      if (mode === 'median') return { v: askMedian(vals), n, mode: 'median' };
      if (mode === 'max') return { v: Math.max(...vals), n, mode: 'max' };
      if (mode === 'min') return { v: Math.min(...vals), n, mode: 'min' };
      if (M.kind === 'sum') {
        const tot = vals.reduce((s, v) => s + v, 0);
        return mode === 'avg' ? { v: posts.length ? tot / posts.length : null, n: posts.length, mode: 'avg' } : { v: tot, n: posts.length, mode: 'total' };
      }
      if (M.kind === 'avg') return { v: vals.reduce((s, v) => s + v, 0) / n, n, mode: 'avg', med: askMedian(vals), lo: Math.min(...vals), hi: Math.max(...vals) };
      const s = st || askStats(posts);
      return { v: s[mk], n, mode: 'rate' };
    }
const askModeLabel = (mk, mode) => {
      const M = ASK_METRICS[mk]; if (M.kind === 'count') return M.label; /* contar publicaciones no lleva «promedio por post» */
      if (mode === 'avg') return M.kind === 'avg' ? (/promedio/i.test(M.label) ? M.label : `${M.label} promedio`) : `${M.label} promedio por post`;
      if (mode === 'median') return `${M.label} · mediana por post`;
      if (mode === 'max') return `${M.label} máximo`;
      if (mode === 'min') return `${M.label} mínimo`;
      if (mode === 'total' && M.kind === 'sum') return `${M.label} total`;
      return M.label;
    };
const askDelta = (mk, a, b) => {
      if (a == null || b == null) return null;
      const M = ASK_METRICS[mk];
      if (M.pct) { const d = a - b; return { neutral: false, txt: `${d >= 0 ? '+' : '−'}${Math.abs(d).toLocaleString('es-MX', { maximumFractionDigits: 2 })} pp`, up: d >= 0, d }; }
      if (!b) return null;
      const d = (a - b) / Math.abs(b) * 100;
      return { neutral: mk === 'dur' || mk === 'posts', txt: `${d >= 0 ? '+' : '−'}${Math.abs(d).toLocaleString('es-MX', { maximumFractionDigits: Math.abs(d) < 10 ? 1 : 0 })}%`, up: d >= 0, d };
    };
const ASK_DUR_BUCKETS = [[0, 10, '≤10 s'], [10, 20, '11–20 s'], [20, 30, '21–30 s'], [30, 60, '31–60 s'], [60, 1e9, 'Más de 60 s']];
const ASK_GROUPS = {
      platform: { label: 'Plataforma', key: (p) => p.platform },
      format:   { label: 'Formato', key: (p) => p.format },
      campaign: { label: 'Campaña', key: (p) => p.campaign },
      subcampaign: { label: 'Subcampaña', key: (p) => p.subcampaign && !/^(n\/?a|na)$/i.test(p.subcampaign) ? p.subcampaign : null },
      product:  { label: 'Producto', key: (p) => p.product },
      stage:    { label: 'Etapa', key: (p) => p.stage && p.stage !== 'NA' ? p.stage : null, show: (v) => String(v).replace(/^\d+\.\s*/, ''), order: (v) => v },
      strategy: { label: 'Pauta', key: (p) => p.strategy, show: (v) => v === 'Paid' ? 'Pauta' : v },
      content:  { label: 'Tipo de contenido', key: (p) => p.content_type },
      objective:{ label: 'Objetivo', key: (p) => p.objective && askFold(p.objective).trim() },
      influencer: { label: 'Influencer', key: (p) => askIsInfl(p) && p.influencer_name ? String(p.influencer_name).trim() : null },
      month:    { label: 'Mes', key: (p) => { const o = askD(p); return o.y && o.m ? o.y * 100 + o.m : null; }, show: (v) => `${MONTH_NAMES[v % 100 - 1]} ${Math.floor(v / 100)}`, order: (v) => v, chrono: true },
      week:     { label: 'Semana', key: (p) => askD(p).wk, show: (v) => { const [a] = askWkRange(v); return `S${v % 100} '${String(Math.floor(v / 100)).slice(2)} · ${askDS(a)}`; }, order: (v) => v, chrono: true },
      quarter:  { label: 'Trimestre', key: (p) => { const o = askD(p); return o.y && o.m ? o.y * 10 + Math.ceil(o.m / 3) : null; }, show: (v) => `T${v % 10} ${Math.floor(v / 10)}`, order: (v) => v, chrono: true },
      year:     { label: 'Año', key: (p) => perYear(p), order: (v) => v, chrono: true },
      dow:      { label: 'Día de la semana', key: (p) => askD(p).dow, show: (v) => ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][v], order: (v) => (v + 6) % 7 },
      hour:     { label: 'Horario', key: (p) => { if (!POSTTIME_PLATS.includes(p.platform)) return null; const ms = postTimestamp(p.link); if (ms == null) return null; const b = bandOf(mxDayHour(ms).h); return b >= 0 ? b : null; },
                  show: (v) => bandLabel(v), order: (v) => v },
      durb:     { label: 'Duración', key: (p) => { if (!(p.duration > 0)) return null; const i = ASK_DUR_BUCKETS.findIndex(([a, b]) => p.duration > a && p.duration <= b); return i < 0 ? 0 : i; },
                  show: (v) => ASK_DUR_BUCKETS[v][2], order: (v) => v },
      ttgroup:  { label: 'Contenido TikTok', key: (p) => ttGroupOf(p).l },
      daytype:  { label: 'Días', key: (p) => { const d = askD(p).dow; return d == null ? null : d === 0 || d === 6 ? 'Fin de semana' : 'Entre semana'; } },
      inflyn:   { label: 'Influencer', key: (p) => askIsInfl(p) ? 'Con influencer' : 'Sin influencer' },
      audioyn:  { label: 'Audio', key: (p) => askYes(p.audio) ? 'Con audio' : 'Sin audio' },
      subsyn:   { label: 'Subtítulos', key: (p) => askYes(p.subtitles) ? 'Con subtítulos' : 'Sin subtítulos' },
      copyint:  { label: 'Intención del copy', key: (p) => { const c = copyProfile(p); return c ? c.intent : null; } },
      copyhook: { label: 'Gancho del copy', key: (p) => { const c = copyProfile(p); return c ? c.gancho : null; } },
      copylen:  { label: 'Largo del copy', key: (p) => { const c = copyProfile(p); return c ? c.lenB : null; }, order: (v) => ['≤60 caracteres', '61 a 120', '121 a 200', 'Más de 200'].indexOf(v) },
      copyhash: { label: 'Hashtags del copy', key: (p) => { const c = copyProfile(p); return c ? c.hashB : null; }, order: (v) => ['Sin hashtags', '1 o 2', '3 o más'].indexOf(v) },
      copyvoz:  { label: 'Voz del copy', key: (p) => { const c = copyProfile(p); return c ? (c.voz === 'Persona' ? (c.cm ? 'Firma el CM' : 'Persona') : 'Marca') : null; } },
    };
const ASK_NUMW = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11,
      doce: 12, quince: 15, veinte: 20, treinta: 30, cincuenta: 50, cien: 100 };
const ASK_PLAT_RX = [
      ['TikTok', /\b(?:tik ?toks?|tiktoker|tt)\b/g],
      ['Instagram', /\b(?:instagram|instas?|ig)\b/g],
      ['Facebook', /\b(?:facebook|face|fb)\b/g],
      ['YouTube', /\b(?:youtube|you tube|yt)\b/g],
      ['X', /\b(?:twitter|tweets?|tuits?|tw)\b|(?<=\b(?:en|de|y|e|o|vs|contra|a) )x\b(?! \d)|^x\b(?= )/g],
      ['LinkedIn', /\b(?:linked ?in|linkedin|lkdn)\b/g],
      ['Threads', /\bthreads\b/g],
    ];
const ASK_FORMAT_RX = [
      ['Reels', /\b(?:reels?|rils?)\b/g], ['Short', /\bshorts?\b/g], ['Stories', /\b(?:stories|story|historias?|storys|storis|instastor(?:y|ies))\b/g],
      ['Carrusel', /\b(?:carrusel(?:es)?|carousels?|carrousel)\b/g], ['Foto', /\b(?:fotos?|fotografias?|imagen(?:es)?(?: fijas?)?|(?:graficas? |post )?estatic[oa]s?|stills?)\b/g],
      ['Texto', /\bfmttexto\b/g], ['Live', /\b(?:lives?|live ?streams?|streams?|streaming|directos?|(?:transmisi(?:on|ones) )?en vivo|transmisi(?:on|ones))\b/g],
      ['__videos', /\b(?:videos?|vids?|clips?|audiovisual(?:es)?)\b/g],
    ];
const ASK_METRIC_RX = [
      ['lao', /\berlao\b/g], ['reco', /\btasareco\b|\brecomendacion(?:es)?\b/g], ['conv', /\btasaconv\b/g], ['reachnf', /\balcancenoseg\b/g], ['reachf', /\balcanceseg\b/g],
      ['repost', /\breposts?\b|\breposte(?:o|os|ado|ados|aron)\b/g], ['slides', /\b(?:cuantas |numero de )?slides\b/g],
      ['watch', /\btiempo (?:promedio )?(?:de )?(?:vista|visualizacion|reproduccion|visionado)\b|\bwatch ?time\b|\bcuanto tiempo (?:lo |los |la |las )?(?:ven|vieron|miran)\b|\btiempo promedio de vista\b/g],
      ['er', /\b(?:er|engagement(?: rate)?|tasa de (?:interaccion|engagement)) (?:total|views|de views|de reproducciones|con views)\b|\bengagement total\b/g],
      ['ber', /\b(?:er|engagement(?: rate)?|tasa de (?:interaccion|engagement)) basico\b|\ber b\b|\bengagement rate\b|\btasa de (?:interaccion|engagement)\b|\bengagement\b|\ber\b|\b(?:mas|mejor) engagement\b/g],
      ['vtr', /\bvtr\b|\bview ?through(?: rate)?\b|\b(?:lo |los |la |las )?(?:ven|vieron|miran) complet[oa]s?\b|\btasa de (?:visualizacion|reproduccion) completa\b|\bretencion\b/g],
      ['ctr', /\bctr\b|\bclick ?through(?: rate)?\b|\btasa de clics?\b/g],
      ['clics', /\bclic?ks?\b|\bclics\b|\bclicks\b/g],
      ['binter', /\binteracciones basicas\b/g],
      ['inter', /\binteracciones(?: totales)?\b|\binteraccion\b|\binteractuaron\b/g],
      ['reach', /\balcances?\b|\balcanzamos\b|\balcanzaron\b|\balcanzan?\b|\balcanzo\b|\breach\b|\bpersonas (?:alcanzadas|unicas)\b|\bcuanta gente\b|\bcuantas personas\b/g],
      ['impressions', /\bimpresiones\b|\bimpressions\b|\bimpactos\b/g],
      ['views', /\breproducciones\b|\bviews\b|\bvistas\b|\bvisualizaciones\b|\bplays\b|\bmas vist[oa]s?\b|\bviral(?:es)?\b/g],
      ['comments', /\bcomentarios?\b|\bcomentaron\b|\bcomentad[oa]s?\b/g],
      ['shares', /\bcompartid[oa]s?\b|\bshares?\b|\bcompartieron\b|\bcompartidas\b/g],
      ['saves', /\bguardad[oa]s?\b|\bsaves?\b|\bguardaron\b/g],
      ['reactions', /\breacciones\b|\blikes?\b|\bme gusta\b|\bcorazones\b|\blikearon\b/g],
      ['followers', /\b(?:nuevos )?(?:seguidores|followers) (?:ganados|nuevos|que ganamos|generados)\b|\bnuevos (?:seguidores|followers)\b|\bganamos (?:seguidores|followers)\b/g],
      ['dur', /\bduracion(?:es)?\b|\bduran?\b|\bduraron\b|\bdurar\b|\bdure\b|\bcuanto (?:tiempo )?(?:duran?|miden)\b|\bcuantos segundos\b|\blength\b/g],
    ];
const ASK_GROUP_RX = [
      ['copyint', /\bpor intencion(?:es)?(?: del copy| de copy)?\b|\b(?:que|cual|cuales) intencion(?:es)?\b|\b(?:que|cual|por) tipos? de copys?\b|\bintencion(?:es)? (?:del|de los|de) copys?\b/g],
      ['copyhook', /\bpor gancho\b|\b(?:que|cual|cuales) ganchos?\b|\bcomo (?:abre|empieza|arranca|inicia) (?:el|un) copy\b/g],
      ['copylen', /\b(?:largo|longitud|extension|tamano) (?:del|de los|de) copys?\b|\bque tan largos? (?:el|los|deben ser los|debe ser el) copys?\b|\bcopys? (?:cortos?|largos?) o (?:cortos?|largos?)\b/g],
      ['copyhash', /\b(?:cuantos|por numero de|por) hashtags\b|\bhashtags? (?:o|vs) sin hashtags?\b/g],
      ['copyvoz', /\bpor voz\b|\bvoz (?:de marca|del cm) (?:o|vs)\b/g],
      ['hour', /\b(?:a que|en que|que|cual|mejor(?:es)?|por|cada) (?:hora|horas|horario|horarios)\b|\b(?:hora|horario)s? (?:con|que) (?:mas|mejor|menos)\b|\bmejor(?:es)? horas?\b|\bhorarios?\b/g],
      ['dow', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|en que) dias?(?: de la semana)?\b|\bdias? de la semana\b|\bdia (?:con|que) (?:mas|mejor|menos)\b/g],
      ['durb', /\bduracion (?:ideal|optima|perfecta)\b|\bpor duracion\b|\b(?:que|cual) duracion\b|\bcuanto (?:deben|debe|tienen que|tiene que|deberian|deberia|debemos) durar\b|\b(?:largo|duracion) (?:optim[oa]|ideal|perfect[oa])\b|\bmejor duracion\b|\bduracion (?:que|con) (?:mas|mejor)\b|\bque tan largos?\b/g],
      ['month', /\bpor mes(?:es)?\b|\bmes a mes\b|\bmensual(?:es|mente)?\b|\bcada mes\b|\b(?:que|cual|mejor|peor|en que) mes\b|\bmes (?:con|que) (?:mas|mejor|menos)\b|\bmes(?= mas (?:bajo|alto|fuerte|flojo|debil)\b)/g],
      ['week', /\bpor semanas?\b|\bsemana a semana\b|\bsemanal(?:es|mente)?\b|\bcada semana\b|\b(?:que|cual|mejor|peor|en que) semana\b|\bsemana (?:con|que) (?:mas|mejor|menos)\b|\bsemana(?= mas (?:baja|alta|fuerte|floja|debil)\b)|\btendencia (?:de|del)\b(?= (?:la |el |los |las )?(?:alcance|vtr|er|engagement|interacciones|reproducciones|views|vistas|comentarios|seguidores|posts|publicaciones|impresiones))|\bevolucion\b|\bcomo ha (?:evolucionado|cambiado|ido)\b/g],
      ['quarter', /\bpor trimestres?\b|\btrimestral(?:es|mente)?\b|\bcada trimestre\b|\btrimestre a trimestre\b|\b(?:que|cual|mejor|peor|en que) trimestre\b|\btrimestre (?:con|que) (?:mas|mejor|menos)\b/g],
      ['year', /\bpor anos?\b|\bano (?:contra|vs) ano\b|\bcada ano\b|\banual(?:es|mente)?\b/g],
      ['platform', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|en que|de que|en cual) (?:red|redes|plataformas?)(?: sociales?)?\b|\b(?:red|plataforma) (?:con|que) (?:mas|mejor|menos)\b|\bpor red social\b/g],
      ['format', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|en que|de que|tipo de) formatos?\b|\bformatos? (?:con|que) (?:mas|mejor|menos)\b|\bpor tipo de (?:post|publicacion)\b/g],
      ['subcampaign', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|en que|de que) subcampanas?\b|\bsubcampanas? (?:con|que) (?:mas|mejor|menos)\b/g],
      ['campaign', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|en que|de que) campanas?\b|\bcampanas? (?:con|que) (?:mas|mejor|menos)\b/g],
      ['product', /\b(?:por|cada|que|cual|cuales|mejor(?:es)?|peor(?:es)?|de que) (?:productos?|equipos?|dispositivos?|celulares?|modelos?|telefonos?)\b|\b(?:producto|equipo|modelo|celular)s? (?:con|que) (?:mas|mejor|menos)\b/g],
      ['stage', /\b(?:por|cada|que|cual|en que|mejor) etapas?\b|\betapas? (?:con|que) (?:mas|mejor)\b/g],
      ['content', /\b(?:por|que|cual) tipo de contenido\b|\blocal (?:vs|o|contra) global\b/g],
      ['influencer', /\b(?:que|cual|cuales|mejor(?:es)?|peor(?:es)?|por|top|ranking de) (?:influencers?|creadores?|creators?|talentos?)\b|\b(?:influencers?|creadores?) (?:con|que) (?:mas|mejor|menos)\b/g],
      ['objective', /\b(?:por|que|cual) objetivos?\b/g],
      ['strategy', /\bpor tipo de pauta\b/g],
    ];
const ASK_POST_NOUN = /\b(?:posts?|publicaci(?:on|ones)|contenidos?|piezas?|videos?|tiktoks?|reels?|stories|story|historias?|shorts?|carrusel(?:es)?|tweets?|tuits?|fotos?|lives?)\b|\btik ?toks\b/;
const ASK_TERMS = [
      ['er', /\ber (?:total|views|de views)\b|\bengagement total\b/],
      ['ber', /\ber basico\b|\ber\b|\bengagement(?: rate)?\b|\btasa de (?:interaccion|engagement)\b/],
      ['vtr', /\bvtr\b|\bview ?through\b|\bretencion\b/],
      ['ctr', /\bctr\b|\bclick ?through\b/],
      ['watch', /\btiempo (?:promedio )?de (?:vista|visualizacion)\b|\bwatch ?time\b/],
      ['reach', /\balcance\b|\breach\b/],
      ['impressions', /\bimpresiones\b/],
      ['views', /\breproducciones\b|\bviews\b|\bvisualizaciones\b/],
      ['inter', /\binteracciones\b/],
      ['stay', /\bstay ?(?:&|and|y|n)? ?play\b/],
      ['tend', /\btendencias?\b/],
      ['paid', /\bpauta\b|\bpaid\b|\borganico\b|\btipo pauta\b/],
      ['kpi', /\bkpis?\b/],
      ['week', /\bsemanas?\b|\bwow\b/],
      ['anom', /\banomalias?\b/],
      ['bench', /\bbenchmarks?\b/],
      ['fol', /\bseguidores\b|\bfollowers\b|\bmeta\b/],
      ['dur', /\bduracion\b/],
    ];
const ASK_DEFS = {
      er: ['ER con views', 'Interacciones totales (incluyen reproducciones) entre alcance; es la columna «ER Views %» del Sheet.', 'Suele pasar de 100 % cuando hay muchas reproducciones. El dashboard lo promedia por post y no cuenta Stories.'],
      ber: ['ER básico', 'Interacciones básicas (columna «Inter. Básicas») entre alcance; es la columna «ER Básico %» del Sheet.', 'El dashboard lo promedia por post y no cuenta Stories. KPI de cuenta: mínimo 5 % en el feed de Instagram.'],
      vtr: ['VTR', 'View Through Rate: qué porcentaje del video ve la gente en promedio; es la columna «VTR %» del Sheet.', 'El dashboard lo calcula como el promedio simple de la columna (igual que la BDD): cada video pesa lo mismo. El KPI de cuenta usa ese mismo promedio en videos de 0 a 30 s, con meta de 25 %.'],
      ctr: ['CTR', 'Clics entre alcance.', 'Solo cuenta posts con clics registrados, porque en varias plataformas y en pauta el clic no se captura y bajaría el número sin razón.'],
      watch: ['Tiempo promedio de vista', 'Segundos que la gente ve el video en promedio; es la columna «T. Prom. Vista» del Sheet.', 'Se promedia entre los posts que tienen el dato.'],
      reach: ['Alcance', 'Personas que vieron el post (columna «Alcance»).', 'Los totales suman el alcance de cada post, así que una misma persona puede contarse en varios posts.'],
      impressions: ['Impresiones', 'Veces que se mostró el post, incluidas las repeticiones a una misma persona.', 'Por eso suelen ser más que el alcance.'],
      views: ['Reproducciones', 'Views del video según la plataforma (columna «Views»).', 'Una persona puede sumar varias reproducciones.'],
      inter: ['Interacciones', '«Inter. Totales» incluye reproducciones en video; «Inter. Básicas» solo reacciones, comentarios, compartidos y similares.', 'El ER total usa las totales y el ER básico las básicas.'],
      stay: ['Stay & Play', 'Posts marcados como «Stay & Play» en Campaña o Subcampaña del Sheet.', 'El buscador y el laboratorio de TikTok lo detectan aunque esté escrito distinto («stay and play», «Stay&Play»); Calidad de datos marca esas variantes para corregirlas.'],
      tend: ['Tendencia', 'Posts marcados como «Tendencia» en Campaña o Subcampaña del Sheet.', 'Se detectan aunque estén escritos distinto; Calidad de datos marca las variantes.'],
      paid: ['Orgánico y pauta', 'Columna «Tipo Pauta» del Sheet: «Orgánico» o «Paid» (con inversión).', 'La pauta infla el alcance y suele bajar las tasas, por eso conviene compararlos por separado.'],
      kpi: ['KPIs de cuenta', 'VTR mínimo de 25 % en videos de 0 a 30 s en todas las plataformas (incluye Shorts) y ER básico mínimo de 5 % en Instagram, solo feed.', 'Ambos se calculan como promedio simple por post y no cuentan Stories.'],
      week: ['Semanas', 'Van de domingo a sábado. La semana 1 de 2026 arrancó el 28 de diciembre de 2025.', '«WoW» es el cambio contra la semana anterior.'],
      anom: ['Anomalías', `Posts cuyo alcance o ER total se aleja mucho de lo típico de su plataforma (desviación robusta de ${ANOMALY_Z_THRESHOLD} o más).`, 'Sirven para encontrar éxitos que conviene replicar o errores de captura.'],
      bench: ['Benchmark', 'Comparación contra posts de la misma plataforma, formato, tipo de pauta y tipo de contenido.', `Se necesita un mínimo de ${BENCH_MIN_N} posts comparables.`],
      fol: ['Seguidores y meta', 'Los seguidores salen de la pestaña «Followers» (total semanal por cuenta) y la meta de 2026 de «Status vs Meta 2026».', 'La proyección usa el ritmo de las últimas 4 semanas.'],
      dur: ['Duración', 'Segundos del video según la columna «Duración (seg)» del Sheet.', 'Los cortes del buscador son ≤10 s, 11–20 s, 21–30 s, 31–60 s y más de 60 s.'],
    };
const ASK_UNSUP = [
      [/\bsentimiento\b/, 'La base no tiene el sentimiento de los comentarios; eso vive en social listening (Brandwatch).'],
      [/\binversion\b|\bpresupuesto\b|\bgasto\b|\bcostos?\b|\bcpm\b|\bcpc\b|\bcpv\b|\broi\b|\broas\b|\bcuanto (?:se )?(?:invirtio|gasto|pago|pagamos|invertimos)\b/, 'La base no tiene inversión, así que no se pueden calcular CPM, CPC ni ROI. Sí puedo comparar resultados de orgánico contra pauta.'],
      [/\bcompetencia\b|\bcompetidor(?:es)?\b|\bapple\b|\biphone\b|\bmotorola\b|\bxiaomi\b|\bhuawei\b|\boppo\b|\bhonor\b/, 'La base solo tiene las cuentas de Samsung; no hay datos de la competencia.'],
      [/\bedad(?:es)?\b|\bgenero\b|\bhombres\b|\bmujeres\b|\bdemografi\w*|\bde donde (?:son|es) (?:la gente|el publico|la audiencia)\b/, 'La base no tiene datos demográficos de la audiencia (edad, género o ubicación).'],
      [/\bventas?\b|\bconversiones?\b/, 'La base no tiene ventas ni conversiones; lo más cercano son clics y CTR.'],
    ];
function askParse(q, allPosts, now = new Date()) {
      const cat = askCatalog(allPosts || []);
      const spec = { q, dims: {}, periods: [], metrics: [], mode: null, group: null, intent: null, topN: null, order: 'desc',
                     compare: false, dur: null, notices: [], chips: [], sortDate: null };
      const addDim = (dim, v, src) => { const a = spec.dims[dim] || (spec.dims[dim] = []); if (!a.includes(v)) a.push(v); };

      // 1) texto normalizado (sin acentos, sin signos)
      let raw = ' ' + askFold(q).replace(/[¿?¡!,;:"“”()\[\]{}]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
      // sinónimos que el equipo agrega en el Sheet de registro
      raw = askDurWords(raw);
      for (const [a, b] of ASK_SYN) raw = raw.replace(new RegExp('(?<![a-z0-9])' + askEscRx(a) + '(?![a-z0-9])', 'g'), b);
      /* Lo mismo dicho de otra forma, antes de que otra regla se lo lleve: «con inversión» es pauta, «alcance de no seguidores» es una columna */
      raw = raw.replace(/\b(?:con|que (?:llevan?|llevaron|tienen?|tuvieron)) inversion\b/g, 'con pauta').replace(/\b(?:sin|(?:que )?no (?:llevan?|llevaron|tienen?|tuvieron|traen?)) (?:inversion|pauta)\b/g, 'sin pauta').replace(/\bno (?:pautad[oa]s?|pagad[oa]s?|promocionad[oa]s?)\b/g, 'organicos')
        .replace(/\balcance (?:de |en |a |entre )?(?:los |quienes )?no (?:seguidores|nos siguen)\b|\bno seguidores\b/g, 'alcancenoseg').replace(/\balcance (?:de |en |a |entre )?(?:los |nuestros )?seguidores\b/g, 'alcanceseg')
        .replace(/\bentre (?:el |la )?(primer[oa]?|segund[oa]|1er|2do) y (?:el |la )?(primer[oa]?|segund[oa]|1er|2do) (semestre|trimestre)\b/g, '$1 $3 contra $2 $3').replace(/\bretien\w+(?: mejor| mas)?\b|\bretencion\b/g, ' vtr ').replace(/\b(?:genera\w* |gener[oó] |con )?(?:mas )?conversacion(?:es)?\b/g, ' comentarios ').replace(/\b(?:el|la|los|las) buen[oa]s?\b(?! fin)|\bchid[oa]s?\b/g, ' mejores ').replace(/\b(?:hech[oa]s?|producid[oa]s?) en mexico\b|\bcontenidos? mexican[oa]s?\b/g, ' contenido local ').replace(/\b(?:los |las )?me gustas?\b(?= (?:de|del|en|por|tuv\w+|total\w*|que tuv\w+)\b|\s*$)/g, ' reacciones ').replace(/\b(?:galaxy|familia|linea|gama) ([zsa])\b/g, 'famgx$1').replace(/\bserie ([zs])\b/g, 'famgx$1')
        .replace(/\b(?:tasa|porcentaje|%) de recomendacion\b/g, 'tasareco').replace(/\b(?:tasa|porcentaje|%) de conversacion\b/g, 'tasaconv').replace(/\ber lao\b|\blao\b/g, 'erlao')
        .replace(/\b(?:de |en )?(?:menos de|hasta) (?:un|1) minuto\b/g, 'de menos de 60 segundos').replace(/\b(?:de |en )?mas de (?:un|1) minuto\b/g, 'de mas de 60 segundos')
        .replace(/\b(9|16|4|1|3|2) ?[:x] ?(16|9|5|1|4|3)\b/g, 'prop$1a$2').replace(/\b(en|formato|proporcion|de) (9|16|4|1|3) (16|9|5|1|4)\b(?! (?:de|semanas?|meses|dias|posts?|publicaciones|videos?|reels?|mejores|peores)\b)/g, '$1 prop$2a$3');

      // v84 — copy: lo que dice el texto, su intención y sus rasgos
      {
        const qq = String(q).match(/[«"“]([^«»"“”]{2,50})[»"”]/);
        const copyCtx = /\bcop(?:y|ys|ies|i)\b|\btextos?\b|\bcaptions?\b|\bque (?:digan?|dice|diga|mencionen?|menciona|hablen? de|usen? (?:la palabra|el hashtag)?)\b|\bcon (?:la palabra|el hashtag)\b|#[a-z0-9]/.test(raw);
        if (qq) { addDim('copytxt', askFold(qq[1]).trim()); raw = raw.replace(askFold(qq[1]).replace(/[¿?¡!,;:"“”()\[\]{}]/g, ' ').replace(/\s+/g, ' ').trim(), ' §pc§ '); }
        raw = raw.replace(/ (?:que|donde|cuyo copy|en los que el copy|cuyo texto) (?:digan?|dice|diga|mencionen?|menciona|mencionan|hablen? de|habla de|usen? la palabra|usen? el hashtag|usen?|lleven?|incluyan?|tengan? la palabra) (?:la palabra |el hashtag |la frase )?((?:#?[a-z0-9ñ]+)(?: (?!(?:en|durante|del|de|con|vs|contra|por|y|este|esta|ese|esa|ultim[oa]s?|semanas?|mes|meses|ano|anos|20\d\d|que|cual|como|o)\b)#?[a-z0-9ñ]+){0,3})(?= |$)/, (m, w) => { addDim('copytxt', w.trim()); return ' §pc§ '; });
        raw = raw.replace(/ con (?:la palabra|el hashtag|la frase) (#?[a-z0-9ñ]+)/, (m, w) => { addDim('copytxt', w); return ' §pc§ '; });
        raw = raw.replace(/ (#[a-z0-9ñ_]{2,})(?= |$)/g, (m, w) => { addDim('copytxt', w); return ' §pc§ '; });
        /* «Texto» también es un formato (X, LinkedIn, Threads): si la frase no habla del copy, es ese */
        const txFmt = /\btextos?\b/.test(raw) && !/\bcop(?:y|ys|ies|i)\b|\bcaptions?\b|\btextos? (?:del?|de los|de las) (?:post|publicacion|video|reel|copy)|\b(?:que|como|cual) (?:dicen?|digan?|decia) (?:el|los) textos?\b|\btextos? (?:que|con (?!mas |mayor |mejor |menos |menor )|sin|largos?|cortos?)\b/.test(raw);
        if (copyCtx) {
          const F = [
            ['q', /\b(?:con|que (?:tienen|llevan|hacen)|que abren con|que empiezan con) (?:una |un )?pregunta(?:s)?\b|\bpreguntas? en el copy\b/],
            ['nohash', /\bsin hashtags?\b/], ['hash3', /\b(?:muchos|3 o mas|tres o mas|varios|demasiados) hashtags\b/],
            ['cm', /\b(?:del|firmad[oa]s? por el|que firma el|voz del) cm\b|\batte\b/], ['persona', /\bvoz (?:de )?persona\b|\ben primera persona\b/], ['marca', /\bvoz de marca\b/],
            ['link', /\b(?:con|que (?:llevan|tienen|mandan a)) (?:un |el )?link\b/], ['coment', /\bque (?:piden|invitan a) comentar\b|\b(?:piden|invitan a) comentar(?:ios)?\b/],
            ['noprod', /\b(?:sin|que no) (?:mencionar|nombrar|mencionan|nombran) (?:el |al )?producto\b/], ['remate', /\bproducto (?:como|de|al) (?:remate|final)\b/],
            ['corto', /\bcopys? cortos?\b/], ['largo', /\bcopys? largos?\b/], ['emoji', /\bcon emojis?\b/],
          ];
          for (const [k, rx] of F) if (rx.test(raw)) { addDim('copyf', k); raw = raw.replace(rx, ' §pc§ '); }
          const I = [
            ['Vender', /\b(?:de|para|que buscan) (?:venta|vender|ventas)\b|\bcomerciales\b|\bde promo(?:cion)?\b/],
            ['Vivir el momento', /\bde (?:momento|coyuntura|tendencia)s?\b|\bculturales?\b|\bque se cuelgan\b/],
            ['Entretener', /\b(?:de )?humor\b|\bchistos[oa]s\b|\bgracios[oa]s\b|\bde entretenimiento\b|\bque entretienen\b|\bentretener\b|\brelatables?\b/],
            ['Conversar', /\bde conversacion\b|\bconversacionales\b|\bque buscan conversacion\b/],
            ['Anunciar', /\bde (?:anuncio|lanzamiento)s?\b|\bque anuncian\b/],
            ['Enseñar', /\b(?:de )?tutoriales?\b|\bde tips\b|\bque ensenan\b|\bhow ?to\b/],
            ['Registrar / concursar', /\bde (?:registro|concursos?|dinamicas?)\b|\bque piden registro\b/],
            ['Explicar función', /\bque explican (?:una )?funcion(?:es)?\b|\bde (?:funciones|features|beneficios)\b/],
          ];
          for (const [k, rx] of I) if (rx.test(raw)) { addDim('copyint', k); raw = raw.replace(rx, ' §pc§ '); }
          if (!spec.dims.copytxt && !spec.dims.copyf && !spec.dims.copyint && /\bcop(?:y|ys|ies|i)\b/.test(raw)) addDim('copyf', 'any');
          if (txFmt && !spec.dims.copytxt && !spec.dims.copyf && !spec.dims.copyint) raw = raw.replace(/\b(?:(?:solo|puro|puros|formatos?(?: de)?) )?textos?\b/g, ' fmttexto ');
          raw = raw.replace(/\bcop(?:y|ys|ies|i)\b|\btextos?\b|\bcaptions?\b/g, ' copys ');
        }
        raw = raw.replace(/\s+/g, ' ');
      }

      // 2) valores reales de la base: productos, campañas, subcampañas (antes de corregir typos)
      const explicitCamp = /\bcampanas? /.test(raw), explicitSub = /\bsub ?campanas? /.test(raw);
      for (const e of cat.entries) {
        e.rx.lastIndex = 0;
        if (!e.rx.test(raw)) continue;
        e.rx.lastIndex = 0;
        let dim = e.dim;
        if (explicitSub && dim !== 'subcampaigns' && cat.subcampaigns.includes(e.value)) dim = 'subcampaigns';
        else if (explicitCamp && !explicitSub && dim === 'products' && cat.campaigns.some(c => askFold(c) === askFold(e.value))) dim = 'campaigns';
        raw = raw.replace(e.rx, ` §p${Object.keys(spec.dims).length}§ `);
        addDim(dim, dim === 'campaigns' && e.dim !== 'campaigns' ? cat.campaigns.find(c => askFold(c) === askFold(e.value)) || e.value : e.value);
      }
      // "campaña X" escrita a medias → busca la campaña más parecida
      raw = raw.replace(/\b(sub ?)?campanas? (?:de |del |de la )?([a-z0-9][a-z0-9 &]{1,40}?)(?= (?:en|de|del|por|vs|contra|y|o|con|durante|el|la|los|las)\b| $)/g, (m, sub, name) => {
        const pool = sub ? cat.subcampaigns : cat.campaigns, dim = sub ? 'subcampaigns' : 'campaigns';
        const nm = name.trim(); if (nm.length < 3 || /^(mas|con|que|cual|mejor)/.test(nm)) return m;
        const hit = pool.find(c => askFold(c) === nm) || pool.find(c => askFold(c).startsWith(nm)) || pool.find(c => askFold(c).includes(nm));
        if (!hit) return m;
        addDim(dim, hit); return ` §p9§ `;
      });

      // 3) corrección de typos token a token
      let t = ' ' + raw.trim().split(' ').map(askFix).join(' ') + ' ';
      const eat = (rx, fn) => { t = t.replace(rx, (...a) => { const r = fn(...a); return r === false ? a[0] : ' '; }); };
      const tNoDur = t.replace(/\b(?:menos|mas) de \d+/g, ' ');
      const preSuperl = /\b(?:mejor(?:es)?|peor(?:es)?|top|viral(?:es)?|record|ranking|destacad[oa]s?|ganador(?:es)?)\b/.test(tNoDur);
      const preWorst = /\b(?:peor(?:es)?)\b/.test(tNoDur);
      const preN = t.match(/\btop ?(\d{1,3})\b|\b(?:los|las) (\d{1,3}) (?!(?:semanas?|meses?|dias?|anos?|segundos?|s|seg|de|del|al|a)\b)|\b(\d{1,3}) (?:mejores|peores|posts|publicaciones|videos|tiktoks|reels|contenidos|stories|shorts|carruseles|tweets)\b/);
      if (preN) spec.topN = Math.min(200, +(preN[1] || preN[2] || preN[3]));
      const perfQ = /\b(?:funciona|funcionan|funciono|funcionaron|rinde|rinden|rindio|conviene|jala|jalan|jalaron|jalo|pega|pegan|pegaron|pego|mejor|peor)\b/.test(t);
      // v68 — temas que no son métricas de posts
      if (/\b(?:que es|que son|que significa|que quiere decir|como se calcula|como calculan|como se mide|como se obtiene|de donde sale|definicion de|que mide|a que se refiere|explicame|explica|diferencia entre)\b/.test(t)) {
        const hits = ASK_TERMS.map(([k, rx]) => { const m = t.match(rx); return m ? { k, pos: m.index } : null; }).filter(Boolean).sort((a, b) => a.pos - b.pos);
        // "er" suelto también lo atrapa "er total"/"er basico": quita el genérico si hay uno específico
        const ks = [...new Set(hits.map(h => h.k))];
        if (ks.length) { spec.intent0 = 'define'; spec.term = ks[0]; spec.terms = ks.slice(0, 3); }
      }
      if (/\b(?:que (?:puedo|le puedo|se puede|te puedo) preguntar|que sabes hacer|que puedes hacer|como (?:te )?uso|como se usa|como funciona(?:s)?(?: el buscador| este buscador)?|^ ?ayuda ?$)\b/.test(t)) spec.intent0 = 'caps';
      if (/\b(?:ultima actualizacion|cuando se actualizo|que tan actualizad[oa]s?|de cuando (?:son|es) (?:los datos|la info|la informacion|el ultimo dato)|hasta (?:que|cuando) (?:fecha |dia )?(?:hay|tenemos|llegan|llega) (?:datos|la base|info)|ultimo dato|ultima fecha (?:con datos|capturada|de la base)|datos al dia)\b/.test(t)) spec.intent0 = 'fresh';
      for (const [rx, txt] of ASK_UNSUP) if (rx.test(t)) { spec.notices.push({ k: 'unsup', txt }); spec.unsupported = true; t = t.replace(new RegExp(rx.source, 'g'), ' '); }
      const folWord = /\b(?:seguidores|followers|comunidad|suscriptores|subscribers|subs|fans)\b/.test(t);
      const goalWord = /\bmetas?\b(?! de (?:la )?cuenta)|\bobjetivo de (?:seguidores|followers|crecimiento)\b|\bllegar(?:emos|amos|ian)? a la meta\b/.test(t);
      const postLevelFol = /\bpor (?:post|publicacion|video)\b|\b(?:post|posts|publicaciones|videos|contenidos?|reels?|tiktoks?) (?:que|con) (?:mas|menos|mejor)\b|\bgeneraron\b|\btrajeron\b|\bnuevos seguidores por\b/.test(t);
      if (folWord && postLevelFol) spec.forceFolMetric = true;
      if ((folWord || goalWord) && !/\bkpis?\b/.test(t) && !postLevelFol && !spec.intent0) {
        spec.intent0 = 'fol'; spec.folGoal = goalWord || /\b(?:llegar|alcanzar|cumplir)\b/.test(t);
        spec.folGrowth = /\b(?:ganamos|ganaron|gano|ganado|crecimos|crecio|crecieron|crecimiento|crece|crecen|sumamos|nuevos|aumento|incremento|cuantos mas)\b/.test(t);
        t = t.replace(/\b(?:seguidores|followers|comunidad|suscriptores|subscribers|subs|fans|metas?|objetivo|llegar(?:emos|amos|ian)?|alcanzar|cumplir|ganamos|ganaron|gano|ganado|crecimos|crecio|crecieron|crecimiento|crece|crecen|sumamos|nuevos|aumento|incremento|tenemos|tiene|tienen|hay|llevamos)\b/g, ' ');
      }
      if (/\banomalias?\b|\batipic[oa]s?\b|\bfuera de lo (?:normal|comun)\b|\bse dispar(?:o|aron)\b|\boutliers?\b|\braros?\b|\bextran[oa]s?\b|\bsorpresas?\b|\bse salieron? de lo normal\b/.test(t) && !spec.intent0) { spec.intent0 = 'anoms'; t = t.replace(/\banomalias?\b|\batipic[oa]s?\b|\bfuera de lo (?:normal|comun)\b|\boutliers?\b|\braros?\b|\bextran[oa]s?\b|\bsorpresas?\b/g, ' '); }
      const qKind = /\bduplicad/.test(t) ? 'dup' : /\bsin metricas\b|\bsin capturar\b|\bfalta(?:n)? (?:por )?capturar\b|\bsin datos\b/.test(t) ? 'met' : /\bimposibles?\b/.test(t) ? 'imp' : /\bmal capturad|\bmal llenad|\bescrit[oa]s? (?:mal|distinto)/.test(t) ? 'campos' : null;
      if (/\bcalidad de (?:los )?datos\b|\bpendientes?\b|\bfalta(?:n)? (?:por )?capturar\b|\bsin capturar\b|\berror(?:es)? (?:en|de) (?:la base|captura|el sheet)\b|\bdatos (?:incompletos|faltantes|mal capturados)\b|\bque hay que corregir\b|\blinks? duplicados?\b|\bduplicados\b|\b(?:se puede|podemos|esta lista para|lista para) reportar\b|\bmal capturad[oa]s?\b|\bque falta (?:llenar|capturar)\b/.test(t) && !spec.intent0) {
        spec.intent0 = 'quality'; spec.qKind = qKind; t = t.replace(/\bcalidad de (?:los )?datos\b|\bpendientes?\b|\bduplicados?\b|\bmal capturad[oa]s?\b|\breportar\b|\bcorregir\b|\bcapturar\b/g, ' ');
      }
      // "vs el resto" / "contra lo demás"
      eat(/\b(?:vs|versus|contra|frente a|comparad[oa]s? con|o) (?:el |lo |todo el )?(?:resto|demas|otros|los demas|todo lo demas)(?: del contenido| de lo que publicamos)?\b/g, () => { spec.vsRest = true; spec.compare = true; });
      // pares que se comparan como grupo
      if (/\bfin(?:es)? de semana\b|\bfinde/.test(t) && /\bentre semana\b/.test(t)) { spec.group = 'daytype'; t = t.replace(/\b(?:los |en )?(?:fines? de semana|findes?|entre semana)\b/g, ' '); }
      if (/\bcon influencers?\b/.test(t) && /\bsin influencers?\b/.test(t)) { spec.group = 'inflyn'; t = t.replace(/\b(?:con|sin) influencers?\b/g, ' '); }
      if (/\bcon (?:audio|musica)\b/.test(t) && /\bsin (?:audio|musica)\b/.test(t)) { spec.group = 'audioyn'; t = t.replace(/\b(?:con|sin) (?:audio|musica)\b/g, ' '); }
      if (/\bcon subtitulos\b/.test(t) && /\bsin subtitulos\b/.test(t)) { spec.group = 'subsyn'; t = t.replace(/\b(?:con|sin) subtitulos\b/g, ' '); }
      // ritmo de publicación: "cuántos posts hacemos al mes / por semana"
      if (/\b(?:cuant[oa]s|cuanto|publicamos|subimos|hacemos|sacamos|ritmo|frecuencia)\b/.test(t)) eat(/\b(?:al|a la|por|cada|en promedio (?:al|por|a la)) (mes|semana|dia)\b/g, (m, u) => { spec.rateUnit = u; });
      // números en palabra → dígitos
      t = t.replace(/\bun par de\b/g, '2').replace(/\b(un|una|uno)\b(?= (?:semanas?|meses?|dias?|anos?)\b)/g, '1').replace(/\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cincuenta|cien)\b(?= (?:semanas?|meses?|dias?|anos?|posts?|publicaciones|videos?|mejores|peores|primer[oa]s|ultim[oa]s|tiktoks?|reels?|contenidos?|piezas?))/g, (m, w) => String(ASK_NUMW[w]));

      // 4) avisos de cosas que la base no tiene


      // 5) comparación
      if (/\b(?:vs|versus|contra|comparad[oa]s? (?:con|a|vs)|frente a|comparar|compara|comparativa|comparacion|diferencia entre|en comparacion (?:con|a))\b/.test(t)) spec.compare = true;

      // 6) filtros de duración ("videos de menos de 30 segundos")
      const UNIT = '(?: ?(s|seg|segs|segundos|min|mins|minutos))';
      const toS = (n, u) => (+n) * (/^m/.test(u || '') ? 60 : 1);
      eat(new RegExp(`\\b(?:de |con |entre )(\\d+) (?:a|y|-|al) (\\d+)${UNIT}\\b`, 'g'), (m, a, b, u) => { spec.dur = { min: toS(a, u), max: toS(b, u), incl: true }; });
      eat(new RegExp(`\\b(?:de |con )?(?:menos de|hasta|maximo|max|menores? (?:a|de)|no mas de|<=?) (\\d+)${UNIT}\\b`, 'g'), (m, a, u) => { spec.dur = { ...(spec.dur || {}), max: toS(a, u), strict: /menos|menor|</.test(m) }; });
      eat(new RegExp(`\\b(\\d+)${UNIT} o menos\\b`, 'g'), (m, a, u) => { spec.dur = { ...(spec.dur || {}), max: toS(a, u) }; });
      eat(new RegExp(`\\b(?:de |con )?(?:mas de|mayores? (?:a|de)|arriba de|>=?) (\\d+)${UNIT}\\b`, 'g'), (m, a, u) => { spec.dur = { ...(spec.dur || {}), min: toS(a, u) }; });

      if (spec.dur && spec.dur.max === 99999) spec.dur = { min: spec.dur.min, max: null, incl: true }; eat(/\bapr(\d+)\b/g, (m, a) => { if (spec.dur) spec.dur.ap = +a; });

      // 7) TIEMPO
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const curWk = askWkOf(today), curY = today.getFullYear(), curM = today.getMonth() + 1;
      const found = [];                      // {pos, p}
      const push = (pos, p) => found.push({ pos, p });
      const yOf = (s) => { if (!s) return null; s = s.replace(/^'/, ''); if (s === 'ano pasado') return curY - 1; if (s === 'este ano') return curY; const n = +s; return n < 100 ? (n >= 20 && n <= 39 ? 2000 + n : null) : n; };
      const inferY = (m) => m > curM ? curY - 1 : curY;
      const YR = `(?: (?:de |del )?(ano pasado|este ano|20\\d{2}|'?\\d{2})(?![\\d/]))?`;
      // días de la semana (antes de "semana")
      eat(/\b(?:los |en |el )?(?:fines? de semana|finde(?:s)?|weekends?)\b/g, () => { addDim('dows', 0); addDim('dows', 6); });
      eat(/\b(?:entre semana|dias habiles|de lunes a viernes)\b/g, () => { [1, 2, 3, 4, 5].forEach(d => addDim('dows', d)); });
      eat(/\b(?:dias? de la semana)\b/g, () => { spec.group = spec.group || 'dow'; });
      const DOWS = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
      eat(/\b(?:los |el |en |de )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?\b/g, (m, d) => { addDim('dows', DOWS[d]); });
      // fechas exactas dd/mm(/aaaa)
      eat(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g, (m, d, mo, y, off) => {
        const Y = y ? (+y < 100 ? 2000 + +y : +y) : inferY(+mo); const dt = new Date(Y, +mo - 1, +d); if (isNaN(dt) || +mo > 12) return false;
        push(off, askPDays(dt, dt));
      });
      // "del 1 al 15 de octubre (de 2025)"
      eat(new RegExp(`\\b(?:del |de |entre el |entre )?(\\d{1,2}) (?:al|a|y|-)(?: el)? (\\d{1,2}) de ${ASK_MES_RX}${YR}`, 'g'), (m, d1, d2, mes, y, off) => {
        const mo = ASK_MES[mes], Y = yOf(y) || inferY(mo); push(off, askPDays(new Date(Y, mo - 1, +d1), new Date(Y, mo - 1, +d2)));
      });
      // "15 de octubre"
      eat(new RegExp(`\\b(?:el )?(\\d{1,2}) de ${ASK_MES_RX}${YR}`, 'g'), (m, d, mes, y, off) => {
        if (+d > 31) return false; const mo = ASK_MES[mes], Y = yOf(y) || inferY(mo); const dt = new Date(Y, mo - 1, +d); push(off, askPDays(dt, dt));
      });
      // rangos de meses
      const monthRange = (m, a, ya, b, yb, off) => {
        const ma = ASK_MES[a], mb = ASK_MES[b];
        let Yb = yOf(yb), Ya = yOf(ya);
        if (!Yb) Yb = Ya && ma <= mb ? Ya : (Ya ? Ya + 1 : inferY(mb));
        if (!Ya) Ya = ma <= mb ? Yb : Yb - 1;
        push(off, askPMonths(Ya, ma, Yb, mb));
      };
      eat(new RegExp(`\\b(?:de|desde) ${ASK_MES_RX}${YR} (?:a|al|hasta|-) ${ASK_MES_RX}${YR}`, 'g'), monthRange);
      eat(new RegExp(`\\bentre ${ASK_MES_RX}${YR} y ${ASK_MES_RX}${YR}`, 'g'), monthRange);
      eat(new RegExp(`\\b${ASK_MES_RX}${YR} (?:a|al|hasta|-) ${ASK_MES_RX}${YR}`, 'g'), monthRange);
      // trimestres y semestres
      const QW = { primer: 1, '1er': 1, primero: 1, segundo: 2, '2do': 2, tercer: 3, '3er': 3, tercero: 3, cuarto: 4, '4to': 4 };
      eat(new RegExp(`\\b(?:el )?(?:q ?([1-4])|(primer|primero|1er|segundo|2do|tercer|tercero|3er|cuarto|4to) (?:trimestre|quarter|q))${YR}`, 'g'), (m, n, w, y, off) => {
        const qn = n ? +n : QW[w], Y = yOf(y) || inferY(qn * 3 - 2); /* sin año, un trimestre que todavía no empieza es el del año pasado, igual que los meses */ push(off, askPMonths(Y, qn * 3 - 2, Y, qn * 3));
      });
      eat(new RegExp(`\\b(?:el )?(?:(primer|1er|segundo|2do) semestre|h([12]))${YR}`, 'g'), (m, w, h, y, off) => {
        const s = h ? +h : (/^(primer|1er)$/.test(w) ? 1 : 2), Y = yOf(y) || inferY(s === 1 ? 1 : 7); push(off, askPMonths(Y, s === 1 ? 1 : 7, Y, s === 1 ? 6 : 12));
      });
      // relativos
      eat(/\bhace (\d+) (semanas?|meses?|dias?|anos?)\b/g, (m, n, u, off) => {
        n = +n;
        if (/^sem/.test(u)) push(off, askPWeek(askWkAdd(curWk, -n)));
        else if (/^mes/.test(u)) { const i = curY * 12 + curM - 1 - n; push(off, askPMonth(Math.floor(i / 12), i % 12 + 1)); }
        else if (/^dia/.test(u)) { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - n); push(off, askPDays(d, d)); }
        else push(off, askPYear(curY - n));
      });
      eat(/\b(?:en )?(?:las |los |la |el )?(?:ultim[oa]s?|pasad[oa]s) (?:(\d+) )?(semanas?|meses?|dias?|anos?)\b/g, (m, n, u, off) => {
        n = n ? +n : 1;
        if (/^sem/.test(u)) push(off, n === 1 ? askPWeek(askWkAdd(curWk, -1)) : askPWeeks(askWkAdd(curWk, -n), askWkAdd(curWk, -1)));
        else if (/^mes/.test(u)) { const i2 = curY * 12 + curM - 2, i1 = i2 - n + 1; push(off, askPMonths(Math.floor(i1 / 12), i1 % 12 + 1, Math.floor(i2 / 12), i2 % 12 + 1)); }
        else if (/^dia/.test(u)) push(off, askPDays(new Date(today.getFullYear(), today.getMonth(), today.getDate() - n + 1), today, `Últimos ${n} días`));
        else push(off, n === 1 ? askPYear(curY - 1) : { ...askPYear(curY - 1), label: `${curY - n} a ${curY - 1}`, test: (p) => { const y = perYear(p); return y >= curY - n && y <= curY - 1; }, prev: null, dash: { year: 'all' } });
      });
      eat(/\b(?:vs|versus|contra|comparad[oa]s? con|frente a) (?:el |la )?(mes|semana|ano) (?:pasad[oa]|anterior)\b/g, (m, u, off) => {
        spec.compare = true;
        if (u === 'semana') { push(off - 1, askPWeek(curWk)); push(off, askPWeek(askWkAdd(curWk, -1))); }
        else if (u === 'mes') { const i = curY * 12 + curM - 2; push(off - 1, askPMonth(curY, curM)); push(off, askPMonth(Math.floor(i / 12), i % 12 + 1)); }
        else { push(off - 1, askPYear(curY)); push(off, askPYear(curY - 1)); }
      });
      eat(/\b(?:la )?semana (?:pasada|anterior)\b|\bla pasada semana\b/g, (m, off) => push(off, askPWeek(askWkAdd(curWk, -1))));
      eat(/\b(?:la )?semana antepasada\b/g, (m, off) => push(off, askPWeek(askWkAdd(curWk, -2))));
      eat(/\b(?:esta|en esta) semana(?: actual| en curso)?\b(?! \d)|\bsemana actual\b/g, (m, off) => push(off, askPWeek(curWk)));
      eat(/\b(?:el )?mes (?:pasado|anterior)\b/g, (m, off) => { const i = curY * 12 + curM - 2; push(off, askPMonth(Math.floor(i / 12), i % 12 + 1)); });
      eat(/\b(?:este|en este) mes(?: actual| en curso)?\b(?! (?:a|con|que|de))|\bmes actual\b/g, (m, off) => push(off, askPMonth(curY, curM)));
      eat(/\bhoy\b/g, (m, off) => push(off, askPDays(today, today, 'Hoy')));
      eat(/\bantier\b|\bantes de ayer\b/g, (m, off) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2); push(off, askPDays(d, d)); });
      eat(/\bayer\b/g, (m, off) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1); push(off, askPDays(d, d, 'Ayer')); });
      // meses con año explícito
      eat(new RegExp(`\\b(?:en |de |del |durante )?${ASK_MES_RX} (?:de |del )?(ano pasado|este ano|20\\d{2}|'\\d{2}|[23]\\d)(?![\\d/])`, 'g'), (m, mes, y, off) => {
        const Y = yOf(y); if (!Y) return false; push(off, askPMonth(Y, ASK_MES[mes]));
      });
      // semanas numeradas (con año opcional)
      const weekY = (y, w) => y || (Math.floor(curWk / 100) * 100 + w > curWk ? Math.floor(curWk / 100) - 1 : Math.floor(curWk / 100));
      eat(/\b(?:la )?(?:semanas?|sem|wk|w|s) ?(\d{1,2})(?: (?:a|al|hasta|-) (?:la )?(?:semana |s ?)?(\d{1,2}))?(?: (?:de |del )?(20\d{2}))?\b/g, (m, a, b, y, off) => {
        a = +a; if (a < 1 || a > 53) return false;
        const Y = y ? +y : null;
        if (b) { b = +b; push(off, askPWeeks(weekY(Y, a) * 100 + a, weekY(Y, b) * 100 + b)); }
        else push(off, askPWeek(weekY(Y, a) * 100 + a));
      });
      // "semana 40 vs 41": el número suelto tras vs/contra/y
      if (found.some(f => f.p.kind === 'week')) eat(/\b(?:vs|contra|y|o|versus) (?:la )?(\d{1,2})\b(?! (?:de|s|seg|segundos|posts|dias))/g, (m, a, off) => {
        a = +a; if (a < 1 || a > 53) return false; push(off, askPWeek(weekY(null, a) * 100 + a));
      });
      // años sueltos y "este año"
      const looseYears = [];
      eat(/\b(?:en |del |de |durante )?(?:(?:el )?ano )?(20[12]\d)\b/g, (m, y, off) => { looseYears.push({ pos: off, y: +y }); });
      eat(/\bdel ano\b(?! (?:pasado|anterior|\d))|\b(?:este ano|en el ano|en lo que va del ano|lo que va del ano|ytd|year to date|al dia de hoy|en el ano actual|ano actual)\b/g, (m, off) => { looseYears.push({ pos: off, y: curY }); });
      eat(/\b(?:el )?ano (?:pasado|anterior)\b/g, (m, off) => { looseYears.push({ pos: off, y: curY - 1 }); });
      // meses sueltos (sin año): usa el año suelto si lo hay
      const bare = [];
      /* «nov vs oct»: dos meses abreviados frente a frente valen los dos, aunque el primero no lleve «en» o «de» */
      eat(new RegExp(`\\b${ASK_MES_RX} (?:vs|versus|contra) ${ASK_MES_RX}\\b`, 'g'), (m, a, b, off) => { bare.push({ pos: off, m: ASK_MES[a] }); bare.push({ pos: off + 1, m: ASK_MES[b] }); });
      eat(new RegExp(`(\\b(?:en|de|del|durante|vs|contra|y|o|a|mes de|el mes de)? ?)\\b${ASK_MES_RX}\\b`, 'g'), (m, pre, mes, off) => {
        const full = mes.length > 4 || mes === 'mayo' || mes === 'mar' && false;
        if (!full && !pre.trim()) return false;
        bare.push({ pos: off, m: ASK_MES[mes] });
      });
      if (bare.length) {
        const Y = looseYears.length === 1 ? looseYears[0].y : null;
        bare.forEach(b => { const pm = askPMonth(Y || inferY(b.m), b.m); if (!Y) pm.inferred = true; push(b.pos, pm); });
        if (Y) looseYears.length = 0;
      }
      looseYears.forEach(l => push(l.pos, askPYear(l.y)));
      found.sort((a, b) => a.pos - b.pos);
      const seenP = new Set();
      for (const f of found) { if (seenP.has(f.p.label)) continue; seenP.add(f.p.label); spec.periods.push(f.p); }
      if (/\b(?:todo el )?historico\b|\bdesde siempre\b|\btodo el tiempo\b|\bde siempre\b/.test(t)) spec.periods = [];

      // top N de grupos ("top 10 influencers", "los 5 mejores formatos")
      const GW = { influencers: 'influencer', influencer: 'influencer', creadores: 'influencer', campanas: 'campaign', formatos: 'format', productos: 'product',
                   plataformas: 'platform', redes: 'platform', dias: 'dow', semanas: 'week', meses: 'month', subcampanas: 'subcampaign', etapas: 'stage' };
      eat(/\b(?:top|ranking de|(?:los|las) (?:mejores|peores)?) ?(\d{1,2})? ?(?:mejores |peores )?(influencers?|creadores|campanas|formatos|productos|plataformas|redes|subcampanas|etapas)\b/g, (m, n, w) => {
        if (!/\btop|ranking|mejores|peores|\d/.test(m)) return false;
        spec.group = spec.group || GW[w]; if (n) spec.topN = +n; if (/peores/.test(m)) spec.order = 'asc';
      });
      // 9) agrupaciones (antes de métricas: "duración ideal" no es "duración")
      for (const [g, rx] of ASK_GROUP_RX) { rx.lastIndex = 0; if (rx.test(t)) { if (!spec.group) spec.group = g; rx.lastIndex = 0; t = t.replace(rx, ' '); } }
      // 8) plataformas, formatos y demás dimensiones
      eat(/\btodas las (?:redes|plataformas)\b|\ben todas partes\b/g, () => {});
      for (const [v, rx] of ASK_PLAT_RX) eat(rx, () => { addDim('platforms', v); });
      eat(/\bstay ?(?:&|and|y|n|\+|-)? ?play\b|\bstay\b|\bstaynplay\b/g, () => { addDim('special', 'stay'); });
      eat(/\btendencias?\b(?! (?:de|del) (?:la |el |los |las )?(?:alcance|vtr|er|engagement|interacciones|reproducciones|views|vistas|comentarios|seguidores|posts|publicaciones|impresiones))|\btrends?\b|\btrending\b/g, () => { addDim('special', 'tend'); });
      eat(/\bsin (?:influencers?|creadores?)\b/g, () => { addDim('flags', 'noinfl'); });
      eat(/\b(?:influencers?|influenciador(?:es|as?)?|creador(?:es|as?)?(?: de contenido)?|creators?|talentos?)\b/g, () => { addDim('flags', 'infl'); });
      eat(/\b(?:sin|que no (?:usan?|llevan?|tienen?)|no (?:hechos?|generad[oa]s?) con) (?:ia|ai|inteligencia artificial)\b/g, () => { addDim('flags', 'noai'); });
      eat(/\b(?:con|hechos? con|generad[oa]s? con|usando|que (?:usan?|llevan?|tienen?)) (?:ia|ai|inteligencia artificial)\b/g, () => { addDim('flags', 'ai'); });
      eat(/\b(?:sin|que no (?:llevan?|tienen?|traen?)) subtitulos?\b|\bno subtitulad[oa]s?\b/g, () => { addDim('flags', 'nosubs'); });
      eat(/\b(?:con|que (?:llevan?|tienen?|traen?)) subtitulos?\b|\bsubtitulad[oa]s?\b/g, () => { addDim('flags', 'subs'); });
      eat(/\bcon (?:audio|musica|sonido)\b/g, () => { addDim('flags', 'audio'); });
      eat(/\bsin (?:audio|musica|sonido)\b/g, () => { addDim('flags', 'noaudio'); });
      let videoGroup = false;
      for (const [v, rx] of ASK_FORMAT_RX) {
        rx.lastIndex = 0;
        t = t.replace(rx, (m) => { if (v === '__videos') videoGroup = true; else addDim('formats', v); return ` §p${v === '__videos' ? 'v' : 'f'}§ `; });
      }
      /* «Video, carrusel o foto»: el video también entra a la comparación, no solo los otros dos */
      const con2 = '(?: (?:o|y|e|u|ni|vs|versus|contra))?(?: (?:el|la|los|las|un|una|en|de|solo|puros?))* ', jun = new RegExp(`§pv§${con2}§pf§|§pf§${con2}§pv§`).test(t.replace(/\s+/g, ' ')) && / (?:o|y|e|u|ni|vs|versus|contra) /.test(t);
      if (videoGroup && (!(spec.dims.formats || []).length || jun && !spec.dims.formats.some(f => ASK_VIDEO_FORMATS.includes(f)))) spec.dims.formats = ['__videos', ...(spec.dims.formats || [])];
      eat(/\borganic[oa]s?\b|\bsin pauta\b|\borganic\b|\borganicamente\b|\b(?:que )?no (?:llevan?|llevaron|tienen?|tuvieron|traen?) (?:pauta|inversion)\b|\bno (?:pautad[oa]s?|pagad[oa]s?|promocionad[oa]s?)\b|\bsin (?:inversion|promocion(?:ar)?)\b/g, () => { addDim('strategies', 'Orgánico'); });
      eat(/\bcon pauta\b|\bcon inversion\b|\bque (?:llevan?|llevaron|tienen?|tuvieron) (?:pauta|inversion)\b|\bpautad[oa]s?\b|\bpauta\b|\bpagad[oa]s?\b|\bpaid\b|\bads\b|\bpromocionad[oa]s?\b|\bpatrocinad[oa]s?\b|\bboosteados?\b|\bpautamos\b|\bpublicidad\b/g, () => { addDim('strategies', 'Paid'); });
      eat(/(?<!\bnivel )(?<!\ben )\b(?:contenidos? )?(global|local|regional)(?:es)?\b/g, (m, v) => { addDim('contentTypes', v[0].toUpperCase() + v.slice(1)); });
      /* Familia de producto y proporción (columnas de 2027) */
      { const fam = (v) => (allPosts || []).some(p => p.family === v) ? v : null, FAMS = [[/\bfamgxz\b|\blos z\b/g, 'Galaxy Z'], [/\bfamgxs\b|\blos s\b/g, 'Galaxy S'], [/\bfamgxa\b|\bgama media\b/g, 'Galaxy A'], [/\bwearables?\b|\busables\b/g, 'Wearables'], [/\b(?:familia |linea |categoria )(?:de )?(?:relojes|watch)\b/g, 'Wearables'], [/\b(?:familia |linea |categoria )(?:de )?tablets?\b|\b(?:las|los|de|del|la) tabs?\b|\blas tablets\b/g, 'Tablets'], [/\b(?:familia |linea |categoria )(?:de )?(?:audio|audifonos)\b/g, 'Audio'], [/\bservicios y ecosistema\b|\becosistema\b|\bservicios\b/g, 'Servicios y ecosistema']];
        for (const [rx, v] of FAMS) if (fam(v)) eat(rx, () => { addDim('families', v); });
        const hasP = (allPosts || []).some(p => p.proportion), pr = (rx, v) => eat(rx, () => { addDim('props', v); if (!hasP && !spec.notices.some(n => n.k === 'prop')) spec.notices.push({ k: 'prop', txt: 'La proporción todavía no está llenada en la base, así que no puedo separar por ella.' }); });
        pr(/\b(?:en |de |formato )?vertical(?:es)?\b/g, 'Vertical'); pr(/\b(?:en |de |formato )?horizontal(?:es)?\b/g, 'Horizontal'); pr(/\b(?:en |de |formato )?cuadrad[oa]s?\b/g, 'Cuadrado');
        eat(/\b(?:en |de |formato )?prop(\d+)a(\d+)\b/g, (m, a, b) => { addDim('props', a + ':' + b); if (!hasP && !spec.notices.some(n => n.k === 'prop')) spec.notices.push({ k: 'prop', txt: 'La proporción todavía no está llenada en la base, así que no puedo separar por ella.' }); }); }
      const stageOf = (w) => cat.stages.find(s => askFold(s).includes(w));
      eat(/\b(?:etapa (?:de )?)?(teaser|unpacked|launch|sustain)\b/g, (m, w) => { const s = stageOf(w); if (!s) return false; addDim('stages', s); });
      eat(/\b(?:etapa (?:de )?)?sostenimiento\b/g, () => { const s = stageOf('sustain'); if (!s) return false; addDim('stages', s); });
      eat(/\betapa (?:de )?lanzamiento\b/g, () => { const s = stageOf('launch'); if (!s) return false; addDim('stages', s); });
      eat(/\b(?:objetivo (?:de )?)(awareness|oferta|pre ?order|registro|dinamica|er|invitacion|ugc|cta)\b|\b(dinamicas?|ugc)\b/g, (m, a, b) => {
        const w = askFold(a || b).replace(/s$/, '').replace(' ', ''); const o = cat.objectives.find(x => askFold(x).replace(/\s/g, '').startsWith(w)); if (!o) return false; addDim('objectives', o);
      });

      if (spec.group === 'influencer') addDim('flags', 'infl');

      // 10a) palabras de intención (antes de que las métricas se coman «más»)
      const superl = preSuperl || /\b(?:viral(?:es)?|mejor(?:es)?|peor(?:es)?|top|mas|menos|mayor(?:es)?|menor(?:es)?|maxim[oa]s?|minim[oa]s?|record|ranking|destacad[oa]s?|ganador(?:es)?|lider(?:es)?)\b/.test(t);
      const worst = preWorst || (/\b(?:peor(?:es)?|menos|menor(?:es)?|minim[oa]s?|mas bajo|mas baja)\b/.test(t) && !/\bmenos de\b/.test(t));
      if (worst) spec.order = 'asc';
      const nm = t.match(/\btop ?(\d{1,3})\b|\b(?:los|las) (\d{1,3}) (?:mejores|peores|primer[oa]s|ultim[oa]s|mas|menos|§p|posts?|publicaciones|videos?|contenidos?)|\b(\d{1,3}) (?:mejores|peores|posts|publicaciones|videos|tiktoks|reels|contenidos)\b/);
      if (nm && !spec.topN) spec.topN = Math.min(200, +(nm[1] || nm[2] || nm[3]));
      if (spec.topN) spec.topNExplicit = true;
      const postNoun = ASK_POST_NOUN.test(raw) || /§p[fv]§/.test(t);
      const latest = /\b(?:ultim[oa]s?|mas recientes?|recientes?|lo nuevo|nuev[oa]s)\b/.test(t) && !/\bultim[oa]s? \d/.test(t);
      const first = /\bprimer(?:a|o|os|as)?\b(?! (?:trimestre|semestre))/.test(t);
      const countQ = /\bcuant[oa]s\b|\bnumero de\b|\bcantidad de\b|\bvolumen\b|\bcuantas veces\b/.test(t);
      const listQ = /\b(?:ver|veo|muestra|muestrame|mostrar|ensena|ensename|lista|listado|enlista|todos|todas|dame|danos|damelos|pasame|pasanos|listame|enlistame|muestranos|ensenanos|cuales|busca|buscame|encuentra|quiero|necesito|traeme|saca|sacame)\b/.test(t);
      const kpiQ = /\bkpis?\b|\bmetas? de (?:la )?cuenta\b|\bcumpl(?:imos|e|en|iendo|io)\b|\bobjetivos? de (?:la )?cuenta\b/.test(t);
      const summaryQ = /\bcomo (?:le |nos |les )?(?:fue|va|vamos|ha ido|esta yendo|esta|estamos|salio|salieron|funciono|funcionaron|funciona|funcionan|estuvo|estuvieron|anda|andamos|le esta yendo)\b|\bresumen\b|\bdesempeno\b|\bperformance\b|\bresultados\b|\bnumeros de\b|\bque tal\b|\bmetricas\b/.test(t);
      // 10) métricas
      const mpos = [];
      for (const [k, rx] of ASK_METRIC_RX) { rx.lastIndex = 0; t = t.replace(rx, (m, ...a) => { mpos.push({ k, pos: a[a.length - 2] }); return ' '; }); }
      mpos.sort((a, b) => a.pos - b.pos).forEach(({ k }) => { if (!spec.metrics.includes(k)) spec.metrics.push(k); });
      if (spec.forceFolMetric && !spec.metrics.includes('followers')) spec.metrics.unshift('followers');
      if (/\bpublicamos mas\b|\bmas publicaciones\b|\bmas posts\b|\bmas usamos\b|\bmas usado\b|\bmas frecuente\b|\bmas seguido\b/.test(t) && !spec.metrics.length) spec.metrics.push('posts');

      // 11) modo de agregación
      if (/\bmediana\b/.test(t)) spec.mode = 'median';
      else if (/\bpromedio\b|\bpromedia\b|\bpromediando\b|\ben promedio\b|\bmedia\b|\bpor (?:post|publicacion|video|pieza|contenido|reel|tiktok)\b|\bnormalmente\b|\bsuele\b|\bsuelen\b|\btipic[oa]\b|\bnormal\b|\bregularmente\b|\bgeneralmente\b|\b(?:un|una|cada) §p|\b(?:un|una|cada) (?:post|publicacion|video|reel|tiktok|story|short|carrusel|contenido|pieza)\b/.test(t)) spec.mode = 'avg';
      else if (/\btotal(?:es)?\b|\bsuma\b|\ben total\b|\bacumulad[oa]s?\b|\bsumad[oa]s?\b|\btodo junto\b/.test(t)) spec.mode = 'total';

      const breakdownDim = Object.keys(spec.dims).find(d => d !== 'dows' && d !== 'flags' && spec.dims[d].length > 1);
      if (kpiQ && spec.intent0 !== 'fol' && spec.intent0 !== 'define') spec.intent = 'kpi';
      else if (spec.intent0) spec.intent = spec.intent0;
      else if (spec.unsupported && !spec.metrics.length && !spec.group && !superl) spec.intent = 'notice';
      else if (spec.group) spec.intent = 'group';
      else if (spec.vsRest && (Object.keys(spec.dims).some(d => ASK_SEGMENT_DIMS.includes(d)) || spec.dur)) spec.intent = 'compare';
      else if ((breakdownDim || spec.periods.length > 1) && !postNoun) spec.intent = 'compare';
      else if ((breakdownDim || spec.periods.length > 1) && (spec.compare || /\b(?:o|vs)\b/.test(t))) spec.intent = 'compare';
      else if (latest && !spec.metrics.length) { spec.intent = 'list'; spec.sortDate = 'desc'; }
      else if (first && !spec.metrics.length) { spec.intent = 'list'; spec.sortDate = 'asc'; }
      else if (superl && !countQ && !(spec.mode === 'avg')) spec.intent = 'rank';
      else if (countQ && (!spec.metrics.length || spec.metrics[0] === 'posts')) { spec.intent = 'value'; spec.metrics = ['posts', ...spec.metrics.filter(m => m !== 'posts')]; }
      else if (spec.metrics.length) spec.intent = 'value';
      else if (summaryQ) spec.intent = 'summary';
      else if (listQ || postNoun) spec.intent = 'list';
      else spec.intent = 'summary';
      if (spec.intent === 'compare' && !breakdownDim && spec.periods.length < 2 && !spec.vsRest) spec.intent = spec.metrics.length ? 'value' : 'summary';
      if (spec.intent === 'compare' && !spec.metrics.length) spec.metrics = [perfQ || spec.vsRest ? 'ber' : 'reach'];
      if (spec.intent === 'compare' && spec.vsRest && ASK_METRICS[spec.metrics[0]].kind === 'sum' && !spec.mode) spec.mode = 'avg';
      if (spec.rateUnit && (spec.intent === 'value' || spec.intent === 'summary' || spec.intent === 'list')) { spec.intent = 'value'; spec.metrics = ['posts']; }
      if (spec.intent === 'group' && !spec.metrics.length) spec.metrics = [['durb', 'hour', 'daytype', 'inflyn', 'audioyn', 'subsyn', 'copyint', 'copyhook', 'copylen', 'copyhash', 'copyvoz'].includes(spec.group) ? 'ber'
        : superl || perfQ ? (['month', 'week', 'quarter', 'year'].includes(spec.group) ? 'reach' : 'ber') : 'posts'];
      if (spec.intent === 'group' && spec.group === 'durb' && spec.metrics[0] === 'dur') spec.metrics = ['vtr', 'ber'];
      if (spec.intent === 'rank' && !spec.metrics.length) spec.metrics = [spec.dims.copyf || spec.dims.copyint || spec.dims.copytxt || /^copy/.test(spec.group || '') ? 'ber' : 'reach'];
      if (spec.intent === 'rank' && !spec.topN) spec.topN = /\b(?:el|la) (?:§p|post|publicacion|video|reel|tiktok|contenido|pieza|mejor|peor)/.test(t) && !/\b(?:los|las)\b/.test(t) && !/s\b/.test((t.match(/\b(?:mejor|peor)\b\s+(\S+)/) || ['', ''])[1]) ? 1 : 10;
      if (spec.intent === 'list' && spec.sortDate && !spec.topN) spec.topN = /\b(?:ultim[oa]|primer[oa]?)\b(?!s)/.test(t) && !/\b(?:los|las) /.test(t) ? 1 : 10;
      spec.breakdownDim = breakdownDim || null;

      // 13) lo que no se usó (para mostrar transparencia)
      const left = t.replace(/§p\w*§/g, ' ').split(' ').filter(w => w.length >= 4 && !ASK_STOP.has(w) && !ASK_VSET.has(w) && !/^\d+$/.test(w)
        && !/^(?:cual|cuanto|cuantos|cuantas|quiero|todos|todas|publicamos|publicaron|tiene|tienen|tuvo|tuvieron|fueron|estuvo|nuestros|nuestras|nuestro|nuestra|samsung|galaxy|redes|sociales|social|sobre|segun|desde|entre|durante|tambien|funciona|funcionan|funciono|funcionaron|mejores|peores|buenos|buenas|malos|mejoro|subio|bajo|rinde|rinden|rindio|generamos|generaron|logramos|lograron|obtuvimos|obtuvo|sacamos|cuantas|veces|hicimos|hicieron|hecho|hechos|publicado|publicados|subidos|subimos|dinos|digame|dime|ensename|muestrame|quisiera|podrias|puedes|favor|ayuda|necesito|traeme|ultimos|ultimas|promedio|semanas|dias|meses|anos|algun|alguna|ningun|ninguna|kpis|kpi|cumplimos|cumple|llevamos|tenemos|tuvimos|deben|debe|total|totales|calcula|calculan|calcular|diferencia|puedo|preguntar|actualizo|actualizada|actualizado|base|links|link|audiencia|jalaron|jalo|pegaron|pego|trajeron|generaron|normal|normalmente|tipico|tipica|suele|suelen|hacemos|publicar|resto|vamos|alcanzan|resultados|subido|subidos|funcionado|subimos|sacamos|metimos|hemos|fueron|cuantos|cuantas|meta|metas)$/.test(w));
      spec.unused = [...new Set(left)].slice(0, 6);
      spec._t = t;
      return spec;
    }
function askScopeTests(spec, opts = {}) {
      const tests = [];
      for (const [dim, vals] of Object.entries(spec.dims)) {
        if (opts.skipSegment && ASK_SEGMENT_DIMS.includes(dim)) continue;
        if (opts.skipDim === dim) continue;
        if (dim === 'formats' && vals.includes('__videos')) { const allow = [...new Set([...ASK_VIDEO_FORMATS, ...vals.filter(v => v !== '__videos')])]; tests.push((p) => allow.includes(p.format)); continue; }
        if (dim === 'flags' || dim === 'copyf' || dim === 'copytxt') { for (const v of vals) tests.push(askDimTest(dim, v)); continue; }   // atributos se suman (AND)
        const fs = vals.map(v => askDimTest(dim, v));
        tests.push((p) => fs.some(f => f(p)));
      }
      if (spec.dur && !opts.skipSegment) {
        const { min, max, strict, incl } = spec.dur;
        tests.push((p) => p.duration > 0 && (min == null || (incl ? p.duration >= min : p.duration > min)) && (max == null || (strict ? p.duration < max : p.duration <= max)));
      }
      if (!opts.skipPeriod && spec.periods.length) { const ps = opts.periods || spec.periods; tests.push((p) => ps.some(x => x.test(p))); }
      return (p) => tests.every(f => f(p));
    }
const askChipsOf = (spec) => {
      const chips = [];
      for (const [dim, vals] of Object.entries(spec.dims)) for (const v of vals)
        chips.push({ id: `${dim}:${v}`, label: dim === 'formats' && v === '__videos' ? 'Videos' : askShow(dim, v), kind: ASK_FDIMS[dim].label });
      if (spec.dur) { chips.push({ id: 'dur', kind: 'Duración', label: askDurSay(spec.dur).replace(/^./, c => c.toUpperCase()) }); }
      spec.periods.forEach((p, i) => chips.push({ id: `period:${i}`, kind: 'Periodo', label: p.label }));
      if (!spec.periods.length) chips.push({ id: 'period:none', kind: 'Periodo', label: 'Todo el histórico', fixed: true });
      spec.metrics.forEach((m, i) => chips.push({ id: `metric:${m}`, kind: 'Métrica', label: i === 0 && spec.mode && spec.intent === 'value' ? askModeLabel(m, spec.mode) : ASK_METRICS[m].label }));
      if (spec.group) chips.push({ id: 'group', kind: 'Agrupar por', label: ASK_GROUPS[spec.group].label });
      return chips;
    };
function askRemoveChip(spec, id) {
      const s = { ...spec, dims: { ...spec.dims }, periods: [...spec.periods], metrics: [...spec.metrics] };
      const [k, v] = id.split(/:(.*)/s);
      if (k === 'period') s.periods.splice(+v, 1);
      else if (k === 'metric') s.metrics = s.metrics.filter(m => m !== v);
      else if (k === 'group') { s.group = null; if (s.intent === 'group') s.intent = s.metrics.length ? 'value' : 'summary'; }
      else if (k === 'dur') s.dur = null;
      else if (s.dims[k]) { s.dims[k] = s.dims[k].filter(x => String(x) !== v); if (!s.dims[k].length) delete s.dims[k]; }
      if (s.intent === 'value' && !s.metrics.length) s.intent = 'summary';
      if (s.intent === 'rank' && !s.metrics.length) s.metrics = ['reach'];
      const bd = Object.keys(s.dims).find(d => d !== 'dows' && d !== 'flags' && s.dims[d].length > 1);
      s.breakdownDim = bd || null;
      if (s.intent === 'compare' && !bd && s.periods.length < 2) s.intent = s.metrics.length ? 'value' : 'summary';
      return s;
    }
const askScopeText = (spec) => {
      const bits = [];
      for (const [dim, vals] of Object.entries(spec.dims)) bits.push(vals.map(v => dim === 'formats' && v === '__videos' ? 'Videos' : askShow(dim, v)).join(' / '));
      if (spec.dur) bits.push(askChipsOf({ dims: {}, periods: [1], metrics: [], dur: spec.dur })[0].label);
      bits.push(spec.periods.length ? spec.periods.map(p => p.label).join(' / ') : 'Todo el histórico');
      return bits.join(' · ');
    };
const ASK_KPI_NOTE = (posts) => {
      const vids = posts.filter(kpiIsVid), ig = posts.filter(kpiIsIg);
      const vtr = vids.length ? vids.reduce((s, p) => s + p.vtr, 0) / vids.length : null;
      const ber = ig.length ? ig.reduce((s, p) => s + p.basic_er, 0) / ig.length : null;
      return { vtr, nV: vids.length, ber, nI: ig.length };
    };
const ASK_FOL_YEAR = 2026;
function askRunFollowers(spec, base, ctx) {
      if (!ctx.fol) return { ...base, kind: 'loading', need: 'fol', headline: { label: 'Seguidores', value: 'Leyendo la pestaña Followers…' } };
      const { press, goals } = ctx.fol;
      const plats = spec.dims.platforms || null;
      const pick = (name) => !plats || plats.includes(FOL_PLATFORM(name));
      if (!press || !press.series || !press.series.length) return { ...base, kind: 'notice', notices: [{ txt: 'No pude leer la pestaña Followers del Sheet. Revisa la sección «Followers y meta».', go: 'sec-followers' }] };
      const series = press.series.filter(x => pick(x.name));
      if (!series.length) return { ...base, kind: 'notice', notices: [{ txt: `La pestaña Followers no tiene una cuenta de ${plats.join(' / ')}.` }] };
      const nW = Math.max(...series.map(x => x.vals.length));
      const lab = (n) => FOL_LABEL(n);
      const pct = (a, b) => { if (!b || a == null) return '—'; const v = a / b * 100; const r = Math.abs(v) < 0.1 && v !== 0 ? 2 : 1; return `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('es-MX', { maximumFractionDigits: r })}%`; };
      const sgn = (v) => v == null ? '—' : `${v >= 0 ? '+' : '−'}${fmt(Math.abs(v))}`;
      // Metas
      if (spec.folGoal) {
        const gs = (goals || []).filter(g => pick(g.name));
        if (!gs.length) return { ...base, kind: 'notice', notices: [{ txt: 'No hay meta de seguidores para esa cuenta en «Status vs Meta 2026».', go: 'sec-followers' }] };
        const ST = { cumplida: 'Cumplida', en_ruta: 'En ruta', en_riesgo: 'En riesgo' };
        const rows = gs.map(g => [lab(g.name), `${g.pct.toLocaleString('es-MX', { maximumFractionDigits: 1 })}%`, `${sgn(g.gained)} de ${fmt(g.goal)}`, `${sgn(Math.round(g.pace))}/sem`, g.gap > 0 ? `${fmt(Math.ceil(g.required))}/sem` : '—', `${g.projectedPct.toLocaleString('es-MX', { maximumFractionDigits: 0 })}%`, ST[g.status] || g.status]);
        const ok = gs.filter(g => g.status !== 'en_riesgo').length;
        const one = gs.length === 1 ? gs[0] : null;
        return { ...base, kind: 'table', headline: one
            ? { label: `Meta de seguidores 2026 · ${lab(one.name)}`, value: `${one.pct.toLocaleString('es-MX', { maximumFractionDigits: 1 })}%`, sub: `${sgn(one.gained)} de ${fmt(one.goal)}. ${one.status === 'cumplida' ? 'Meta cumplida.' : one.status === 'en_ruta' ? `Al ritmo actual (${sgn(Math.round(one.pace))} por semana) llega al ${one.projectedPct.toFixed(0)}%.` : `Al ritmo actual (${sgn(Math.round(one.pace))} por semana) llegaría al ${one.projectedPct.toFixed(0)}%; necesita ${fmt(Math.ceil(one.required))} por semana.`}` }
            : { label: 'Metas de seguidores 2026', value: `${ok} de ${gs.length}`, sub: 'cuentas cumplidas o en ruta, proyectando con el ritmo de las últimas 4 semanas.' },
          table: { cols: ['Cuenta', 'Avance', 'Ganados / meta', 'Ritmo actual', 'Necesario', 'Proyección', 'Estado'], align: ['l', 'r', 'r', 'r', 'r', 'r', 'l'], rows, statusCol: 6 } };
      }
      // Semanas del periodo pedido (la pestaña Followers va por semana de 2026)
      const wkMid = (k) => { const [a] = askWkRange(ASK_FOL_YEAR * 100 + k); return new Date(a.getFullYear(), a.getMonth(), a.getDate() + 3); };
      const wkEnd = (k) => askWkRange(ASK_FOL_YEAR * 100 + k)[1];
      let wks = null;
      if (spec.periods.length) {
        wks = [];
        for (let k = 1; k <= nW; k++) { const fake = { date: wkMid(k), wk: ASK_FOL_YEAR * 100 + k, week: k, year: ASK_FOL_YEAR, _wy: ASK_FOL_YEAR }; if (spec.periods.some(pp => pp.test(fake))) wks.push(k); }
        if (!wks.length) return { ...base, kind: 'notice', notices: [{ txt: `La pestaña Followers tiene datos de la semana 1 a la ${nW} de ${ASK_FOL_YEAR}; el periodo que pediste queda fuera.` }] };
      }
      const valAt = (x, k) => (k >= 1 && k <= x.vals.length ? x.vals[k - 1] : null);
      const gainedIn = (x, k1, k2) => { const end = valAt(x, k2), start = k1 > 1 ? valAt(x, k1 - 1) : (press.goals && press.goals[x.name] && press.goals[x.name].base); return end != null && start != null ? end - start : null; };
      // Por semana / por mes
      if (spec.group === 'week' || spec.group === 'month') {
        const ks = wks || Array.from({ length: nW }, (_, i) => i + 1);
        const buckets = new Map();
        for (const k of ks) { const key = spec.group === 'week' ? k : wkEnd(k).getMonth() + 1; if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(k); }
        const rows = [...buckets].map(([key, kk]) => {
          const g = series.reduce((sm, x) => { const v = gainedIn(x, kk[0], kk[kk.length - 1]); return v == null ? sm : sm + v; }, 0);
          const tot = series.reduce((sm, x) => sm + (valAt(x, kk[kk.length - 1]) || 0), 0);
          return [spec.group === 'week' ? `S${key}` : MONTH_NAMES[key - 1], sgn(g), fmt(tot)];
        });
        return { ...base, kind: 'table', headline: { label: `Seguidores ganados por ${spec.group === 'week' ? 'semana' : 'mes'}`, value: series.length === 1 ? lab(series[0].name) : `${series.length} cuentas`, sub: 'Total de las cuentas elegidas; el «total» es el cierre de cada periodo.' },
                 table: { cols: [spec.group === 'week' ? 'Semana' : 'Mes', 'Ganados', 'Total al cierre'], align: ['l', 'r', 'r'], rows } };
      }
      // Crecimiento en un periodo (o en el año si pregunta "cuántos ganamos")
      if (wks || spec.folGrowth || spec.group === 'platform') {
        const k1 = wks ? wks[0] : 1, k2 = wks ? wks[wks.length - 1] : nW;
        const rows = series.map(x => { const g = gainedIn(x, k1, k2), end = valAt(x, k2); const start = end != null && g != null ? end - g : null; return { x, g, end, start }; })
          .sort((a, b) => (b.g ?? -1e18) - (a.g ?? -1e18));
        const tot = rows.reduce((sm, r) => sm + (r.g || 0), 0);
        const per = wks ? spec.periods.map(pp => pp.label).join(' / ') : `${ASK_FOL_YEAR} (semanas 1 a ${nW})`;
        return { ...base, kind: 'table', headline: { label: `Seguidores ganados · ${per}`, value: sgn(rows.length === 1 ? rows[0].g : tot), sub: `${rows.length === 1 ? lab(rows[0].x.name) : `${rows.length} cuentas`} · ${k1 === k2 ? `semana ${k1}` : `semanas ${k1} a ${k2}`} de la pestaña Followers.${rows.length > 1 && rows[0].g != null ? ` Mayor crecimiento: ${lab(rows[0].x.name)}.` : ''}` },
                 table: { cols: ['Cuenta', 'Ganados', 'Crecimiento', `Total S${k2}`], align: ['l', 'r', 'r', 'r'], rows: rows.map(r => [lab(r.x.name), sgn(r.g), r.start ? pct(r.g, r.start) : '—', fmt(r.end)]) } };
      }
      // Nivel actual
      const rows = series.map(x => { const n = x.vals.length, v = x.vals[n - 1], prev = n > 1 ? x.vals[n - 2] : null; const b = press.goals && press.goals[x.name] && press.goals[x.name].base;
        return [lab(x.name), fmt(v), prev != null ? sgn(v - prev) : '—', b != null ? sgn(v - b) : '—', v]; }).sort((a, b) => b[4] - a[4]);
      const total = rows.reduce((sm, r) => sm + r[4], 0);
      return { ...base, kind: 'table', headline: { label: `Seguidores · semana ${nW} de ${ASK_FOL_YEAR}`, value: fmt(rows.length === 1 ? rows[0][4] : total), sub: rows.length === 1 ? `${rows[0][0]} · ${rows[0][2]} contra la semana anterior.` : `Suma de ${rows.length} cuentas.` },
               table: { cols: ['Cuenta', 'Seguidores', 'vs semana anterior', 'Ganados en el año'], align: ['l', 'r', 'r', 'r'], rows: rows.map(r => r.slice(0, 4)) } };
    }
function askRun(spec, allPosts, opts = {}) {
      const _noFallback = !!opts.noFallback, ctx = opts.ctx || {};
      const all = allPosts || [];

      // ---------- v68 — temas fuera de los posts ----------
      const base = { spec, chips: askChipsOf(spec), scopeText: askScopeText(spec), n: 0, posts: [], notices: spec.notices || [] };
      if (spec.intent === 'define') {
        const terms = (spec.terms || [spec.term]).filter(k => ASK_DEFS[k]);
        if (terms.length > 1) {
          return { ...base, chips: [], kind: 'define', headline: { label: 'Diferencia', value: terms.map(k => ASK_DEFS[k][0]).join(' vs '), sub: '' },
                   defs: terms.map(k => ASK_DEFS[k]) };
        }
        const [name, what, how] = ASK_DEFS[terms[0]] || ['—', '', ''];
        return { ...base, chips: [], kind: 'define', headline: { label: 'Qué es', value: name, sub: what }, notes: how ? [how] : [] };
      }
      if (spec.intent === 'caps') return { ...base, chips: [], kind: 'caps' };
      if (spec.intent === 'notice') return { ...base, kind: 'notice' };
      if (spec.intent === 'fresh') {
        const last = new Map();
        for (const p of all) { const n = askD(p).n; if (n == null) continue; if (!last.has(p.platform) || n > last.get(p.platform)) last.set(p.platform, n); }
        const maxN = Math.max(...last.values());
        const toD = (n) => new Date(n * 864e5 + 432e5);
        const rows = [...last].sort((a, b) => b[1] - a[1]).map(([pl, n]) => [pl, askDL(toD(n)), fmt(all.filter(p => p.platform === pl && askD(p).n != null && askD(p).n > maxN - 7).length)]);
        return { ...base, chips: [], kind: 'table', headline: { label: 'Último post capturado en la base', value: askDL(toD(maxN)), sub: ctx.fetchedAt ? `El dashboard leyó el Sheet ${timeAgo(ctx.fetchedAt)}.` : '' },
                 table: { cols: ['Plataforma', 'Último post', 'Posts en los 7 días previos'], align: ['l', 'r', 'r'], rows } };
      }
      if (spec.intent === 'fol') return askRunFollowers(spec, base, ctx);
      // Nada reconocible → ayuda en vez de un resumen de todo
      if (!Object.keys(spec.dims).length && !spec.periods.length && !spec.metrics.length && !spec.group && !spec.dur && !spec.vsRest && spec.intent !== 'kpi'
          && !['notice', 'define', 'caps', 'fresh', 'fol', 'anoms', 'quality'].includes(spec.intent) && (spec.unused || []).length) {
        return { spec, kind: 'help', chips: [], scopeText: '', n: 0, posts: [], notices: [] };
      }
      // Mes sin año que no tiene datos → prueba el mismo mes del año anterior
      if (!_noFallback && spec.periods.some(p => p.inferred)) {
        const first = askRun(spec, all, { ...opts, noFallback: true });
        if (first.kind === 'empty' || (first.n === 0 && spec.intent !== 'compare')) {
          const alt = { ...spec, periods: spec.periods.map(p => p.inferred ? askPMonth(+p.label.slice(-4) - 1, MONTH_NAMES.indexOf(p.label.slice(0, -5)) + 1) : p) };
          const second = askRun(alt, all, { ...opts, noFallback: true });
          if (second.kind !== 'empty') { second.notices = [...(second.notices || []), { txt: `No hay publicaciones en ${spec.periods.filter(p => p.inferred).map(p => p.label).join(', ')}; te muestro el mismo mes del año anterior.` }]; return second; }
        }
        return first;
      }
      const scopeT = askScopeTests(spec);
      const scope = all.filter(scopeT);
      const out = { spec, chips: askChipsOf(spec), scopeText: askScopeText(spec), n: scope.length, posts: scope, notices: spec.notices || [] };
      const mk = spec.metrics[0];
      const dates = all.map(p => askD(p).n).filter(n => n != null);
      out.coverage = dates.length ? `${askDL(new Date(Math.min(...dates) * 864e5 + 432e5))} – ${askDL(new Date(Math.max(...dates) * 864e5 + 432e5))}` : '';
      if (!scope.length && spec.intent !== 'compare') { out.kind = 'empty'; return out; }
      const st = askStats(scope);
      out.stats = st;

      // Referencias: periodo anterior y "resto" del segmento
      const refs = (metricK, mode) => {
        const r = [];
        if (spec.periods.length === 1 && spec.periods[0].prev && spec.intent !== 'compare') {
          const pp = spec.periods[0].prev();
          const prevPosts = all.filter(askScopeTests(spec, { periods: [pp] }));
          if (prevPosts.length) { const v = askValue(prevPosts, metricK, mode); r.push({ label: pp.label, sub: `${fmt(prevPosts.length)} posts`, v: v.v, txt: ASK_METRICS[metricK].fmt(v.v), delta: askDelta(metricK, askValue(scope, metricK, mode, st).v, v.v), note: spec.periods[0].short || spec.periods[0].label }); }
        }
        const hasSeg = Object.keys(spec.dims).some(d => ASK_SEGMENT_DIMS.includes(d)) || spec.dur;
        if (hasSeg) {
          const base = all.filter(askScopeTests(spec, { skipSegment: true }));
          const segSet = new Set(scope);
          const rest = base.filter(p => !segSet.has(p));
          if (rest.length >= 3) {
            const pl = spec.dims.platforms && spec.dims.platforms.length === 1 ? spec.dims.platforms[0] : null;
            const v = askValue(rest, metricK, mode);
            const segNote = Object.entries(spec.dims).filter(([d]) => ASK_SEGMENT_DIMS.includes(d)).map(([d, vs]) => vs.map(x => d === 'formats' && x === '__videos' ? 'Videos' : askShow(d, x)).join(' / ')).join(' · ') || 'Este filtro';
            if (v.v != null) r.push({ label: pl ? `Resto de ${pl}` : 'Resto del contenido', sub: `${fmt(rest.length)} posts · mismo periodo`, v: v.v, txt: ASK_METRICS[metricK].fmt(v.v), delta: askDelta(metricK, askValue(scope, metricK, mode, st).v, v.v), invert: true, note: segNote });
          }
        }
        return r;
      };
      const rowStats = (label, posts, extra = {}, metricK = mk) => {
        const s = askStats(posts);
        const v = askValue(posts, metricK, spec.mode, s);
        return { label, n: posts.length, v: v.v, vn: v.n, s, posts, ...extra };
      };

      if (spec.intent === 'anoms') {
        const an = computeAnomalies({ allPosts: scope });
        const up = an.filter(a => a.direction === 'up').length;
        out.kind = 'anoms'; out.anoms = an; out.posts = an.map(a => a.post);
        out.headline = { label: 'Anomalías', value: an.length ? fmt(an.length) : 'Ninguna', sub: an.length ? `${up} muy por encima de lo típico y ${an.length - up} muy por debajo, comparando cada post contra su plataforma.` : 'Ningún post se sale de lo típico de su plataforma en este filtro.' };
        out.list = an.map(a => a.post);
        out.extraCol = { label: 'Qué pasó', get: (p) => { const a = an.find(x => x.post === p); if (!a) return ''; const r = a.baseline ? a.value / a.baseline : null;
          return `${a.metric === 'reach' ? 'Alcance' : 'ER total'} ${a.direction === 'up' ? '↑' : '↓'} ${a.metric === 'reach' ? fmt(a.value) : erFmt(a.value)} vs ${a.metric === 'reach' ? fmt(a.baseline) : erFmt(a.baseline)} típico${r && r >= 2 ? ` (${r.toLocaleString('es-MX', { maximumFractionDigits: 1 })}×)` : ''}`; } };
        return out;
      }
      if (spec.intent === 'quality') {
        const dq = computeDataQuality(scope, all);
        const c = dq.counts;
        const QK = { dup: (tg) => /^(Link duplicado|Mismo link)/.test(tg), met: (tg) => tg === 'Sin métricas', imp: (tg) => /^Valor imposible/.test(tg), campos: (tg) => !/^(Link duplicado|Mismo link|Sin |Valor imposible)/.test(tg) };
        if (spec.qKind) dq.issues = dq.issues.map(i => ({ ...i, tags: i.tags.filter(QK[spec.qKind]) })).filter(i => i.tags.length);
        out.kind = 'quality'; out.list = dq.issues.map(i => i.post); out.posts = out.list;
        const tagOf = new Map(dq.issues.map(i => [i.post, i.tags]));
        out.extraCol = { label: 'Qué corregir', get: (p) => (tagOf.get(p) || []).join(' · ') + (p._row ? ` · fila ${p._row} de ${p.platform}` : '') };
        const bits = [[c.duplicados, 'links duplicados'], [c.campos, 'con campos mal llenados'], [c.sinMetricas, 'sin métricas'], [c.sinPauta, 'sin Tipo Pauta'], [c.sinClasif, 'sin clasificar'], [c.imposibles, 'con valores imposibles']].filter(([n]) => n > 0);
        if (spec.qKind) { out.headline = { label: { dup: 'Links duplicados', met: 'Posts sin métricas', imp: 'Valores imposibles', campos: 'Campos mal llenados' }[spec.qKind], value: dq.issues.length ? fmt(dq.issues.length) : 'Ninguno', sub: `De ${fmt(scope.length)} posts del filtro.` }; return out; }
        out.headline = { label: 'Calidad de datos', value: dq.issues.length ? `${fmt(dq.issues.length)} con pendientes` : 'Todo en orden',
                         sub: dq.issues.length ? `De ${fmt(scope.length)} posts: ${bits.map(([n, l]) => `${fmt(n)} ${l}`).join(', ')}.` : `Los ${fmt(scope.length)} posts del filtro están completos.` };
        return out;
      }
      if (spec.intent === 'kpi' && (spec.group === 'week' || spec.group === 'month')) {
        const G = ASK_GROUPS[spec.group];
        const map = new Map(); for (const p of scope) { const k = G.key(p); if (k == null) continue; if (!map.has(k)) map.set(k, []); map.get(k).push(p); }
        const rows = [...map].sort((a, b) => a[0] - b[0]).slice(-26).map(([k, ps]) => {
          const n = ASK_KPI_NOTE(ps);
          return [G.show(k), n.nV ? `${erFmt(n.vtr)} · ${fmt(n.nV)} videos` : '—', n.nV ? (n.vtr >= KPI_VTR_MIN ? '✓' : '✗') : '', n.nI ? `${erFmt(n.ber)} · ${fmt(n.nI)} posts` : '—', n.nI ? (n.ber >= KPI_IG_ER_MIN ? '✓' : '✗') : ''];
        });
        const okV = rows.filter(r => r[2] === '✓').length, totV = rows.filter(r => r[2]).length, okI = rows.filter(r => r[4] === '✓').length, totI = rows.filter(r => r[4]).length;
        out.kind = 'table';
        out.headline = { label: `KPIs de cuenta por ${G.label.toLowerCase()}`, value: `${okV} de ${totV}`, sub: `${G.label === 'Mes' ? 'Meses' : 'Semanas'} que cumplen el VTR de 25 % en videos de 0 a 30 s. ER básico de Instagram ≥ 5 %: ${okI} de ${totI}.` };
        out.table = { cols: [G.label, 'VTR videos 0–30 s', 'Meta 25 %', 'ER básico Instagram', 'Meta 5 %'], align: ['l', 'r', 'c', 'r', 'c'], rows, okCols: [2, 4] };
        return out;
      }
      if (spec.intent === 'notice') { out.kind = 'notice'; out.headline = null; return out; }
      if (spec.intent === 'kpi') {
        out.kind = 'kpi';
        out.kpi = ASK_KPI_NOTE(scope);
        const k = out.kpi, ok = [k.nV ? k.vtr >= KPI_VTR_MIN : null, k.nI ? k.ber >= KPI_IG_ER_MIN : null].filter(x => x != null);
        out.headline = { label: 'KPIs de cuenta', value: ok.length ? (ok.every(Boolean) ? 'Se cumplen' : ok.some(Boolean) ? `Se cumple ${ok.filter(Boolean).length} de ${ok.length}` : 'No se cumplen') : 'Sin datos',
                         sub: 'VTR mínimo de 25 % en videos de 0 a 30 s (todas las plataformas) y ER básico mínimo de 5 % en el feed de Instagram.' };
        return out;
      }
      if (spec.intent === 'group') {
        const G = ASK_GROUPS[spec.group];
        const map = new Map();
        for (const p of scope) { const k = G.key(p); if (k == null || k === '') continue; if (!map.has(k)) map.set(k, []); map.get(k).push(p); }
        const M = ASK_METRICS[mk];
        let rows = [...map].map(([k, ps]) => rowStats(G.show ? G.show(k) : String(k), ps, { key: k }));
        const minN = M.kind === 'count' || M.kind === 'sum' && spec.mode !== 'avg' ? 1 : BENCH_MIN_N;
        rows.forEach(r => { r.low = r.vn < minN || r.v == null; });
        if (G.chrono || G.order && spec.group !== 'stage' && !/mejor|peor|mas|menos/.test(askFold(spec.q))) rows.sort((a, b) => (G.order || ((x) => x))(a.key) - (G.order || ((x) => x))(b.key));
        else rows.sort((a, b) => (a.low - b.low) || (spec.order === 'asc' ? (a.v ?? 1e18) - (b.v ?? 1e18) : (b.v ?? -1e18) - (a.v ?? -1e18)));
        const ranked = rows.filter(r => !r.low).sort((a, b) => spec.order === 'asc' ? a.v - b.v : b.v - a.v);
        if (spec.topN) rows = ranked.slice(0, spec.topN);
        out.kind = 'group'; out.rows = rows.slice(0, 60); out.groupLabel = G.label; out.best = ranked[0] || null; out.minN = minN;
        out.headline = { label: `${askModeLabel(mk, spec.mode)} por ${G.label.toLowerCase()}`, value: out.best ? out.best.label : '—',
                         sub: out.best ? `${M.fmt(out.best.v)} · ${fmt(out.best.n)} posts` : 'Sin grupos con suficientes posts' };
        if (spec.group === 'hour') out.notes = ['La hora sale del link del post (solo plataformas que la incluyen), en hora de CDMX.'];
        return out;
      }
      if (spec.intent === 'compare') {
        const metricK = mk || 'reach';
        let rows = [];
        if (spec.vsRest && !spec.breakdownDim) {
          const base = all.filter(askScopeTests(spec, { skipSegment: true }));
          const segSet = new Set(scope);
          const pl = spec.dims.platforms && spec.dims.platforms.length === 1 ? spec.dims.platforms[0] : null;
          const segLabel = Object.entries(spec.dims).filter(([d]) => ASK_SEGMENT_DIMS.includes(d)).map(([d, vs]) => vs.map(v => d === 'formats' && v === '__videos' ? 'Videos' : askShow(d, v)).join(' / ')).join(' · ') || 'Segmento';
          rows = [rowStats(segLabel, scope, {}, metricK), rowStats(pl ? `Resto de ${pl}` : 'Resto del contenido', base.filter(p => !segSet.has(p)), {}, metricK)];
        } else if (spec.breakdownDim) {
          const dim = spec.breakdownDim;
          const base = all.filter(askScopeTests(spec, { skipDim: dim }));
          rows = spec.dims[dim].map(v => rowStats(dim === 'formats' && v === '__videos' ? 'Videos' : askShow(dim, v), base.filter(dim === 'formats' && v === '__videos' ? (p) => ASK_VIDEO_FORMATS.includes(p.format) : askDimTest(dim, v)), {}, metricK));
        } else {
          rows = spec.periods.map(pp => rowStats(pp.label + (pp.current ? ' (en curso)' : ''), all.filter(askScopeTests(spec, { periods: [pp] })), {}, metricK));
        }
        const M = ASK_METRICS[metricK];
        const valid = rows.filter(r => r.v != null && r.n);
        const sorted = [...valid].sort((a, b) => spec.order === 'asc' ? a.v - b.v : b.v - a.v);
        out.kind = 'compare'; out.rows = rows; out.metricK = metricK;
        if (sorted.length >= 2) {
          const d = askDelta(metricK, sorted[0].v, sorted[1].v);
          out.headline = { label: `${askModeLabel(metricK, spec.mode)}${spec.order === 'asc' ? ' · el más bajo' : ''}`, value: sorted[0].label, sub: `${M.fmt(sorted[0].v)} vs ${M.fmt(sorted[1].v)} de ${sorted[1].label}${d ? ` (${d.txt})` : ''}` };
        } else out.headline = { label: askModeLabel(metricK, spec.mode), value: sorted[0] ? sorted[0].label : '—', sub: sorted[0] ? M.fmt(sorted[0].v) : 'Sin datos para comparar' };
        out.n = rows.reduce((s, r) => s + r.n, 0);
        const zero = rows.filter(r => !r.n).map(r => r.label);
        if (zero.length) out.notes = [`Sin publicaciones en la base: ${zero.join(', ')}.`];
        return out;
      }
      if (spec.intent === 'rank') {
        const M = ASK_METRICS[mk];
        let list = scope.map(p => ({ p, v: M.kind === 'count' ? null : askPV(M, p) })).filter(x => x.v != null);
        if (M.kind === 'rate') {   // tasas: exige alcance mínimo para que un post diminuto no gane con 40 %
          const reaches = scope.map(p => p.reach || 0).filter(r => r > 0); const floor = askMedian(reaches) * 0.25 || 0;
          list = list.filter(x => (x.p.reach || 0) >= floor); out.rateFloor = floor;
        }
        list.sort((a, b) => spec.order === 'asc' ? a.v - b.v : b.v - a.v);
        const top = list.slice(0, Math.max(spec.topN || 10, 10));
        out.kind = 'rank'; out.list = top.map(x => x.p); out.metricK = mk; out.topN = spec.topNExplicit ? spec.topN : 10; out.eligible = list.length;
        const w = top[0];
        out.headline = w ? { label: `${/s$/.test(M.label) ? (spec.order === 'asc' ? 'Menos' : 'Más') : (spec.order === 'asc' ? 'Menor' : 'Mayor')} ${/^[A-Z]{2}/.test(M.label) ? M.label : M.label.toLowerCase()}`, value: M.fmt(w.v),
                             sub: `${w.p.format || 'Post'} de ${w.p.platform} · ${dateShort(w.p.date)} · ${w.p.campaign || w.p.product || 'Sin campaña'}${w.p.subcampaign && !/^(n\/?a|na)$/i.test(w.p.subcampaign) ? ' / ' + w.p.subcampaign : ''}`, post: w.p }
                         : { label: M.label, value: '—', sub: 'Ningún post tiene ese dato' };
        return out;
      }
      if (spec.intent === 'value' && spec.rateUnit && mk === 'posts') {
        const unitKey = spec.rateUnit === 'mes' ? (p) => { const o = askD(p); return o.y * 100 + o.m; } : spec.rateUnit === 'semana' ? (p) => askD(p).wk : (p) => askD(p).n;
        const units = new Set(scope.map(unitKey).filter(x => x != null));
        const per = units.size ? scope.length / units.size : null;
        const word = { mes: ['mes', 'meses'], semana: ['semana', 'semanas'], dia: ['día', 'días'] }[spec.rateUnit];
        out.kind = 'value'; out.values = [{ m: 'posts', v: per, n: scope.length }]; out.metricK = 'posts';
        out.headline = { label: `Publicaciones por ${word[0]} (promedio)`, value: per == null ? '—' : per.toLocaleString('es-MX', { maximumFractionDigits: per < 10 ? 1 : 0 }),
                         sub: `${fmt(scope.length)} publicaciones en ${fmt(units.size)} ${word[1]} con actividad` };
        const G = ASK_GROUPS[spec.rateUnit === 'mes' ? 'month' : spec.rateUnit === 'semana' ? 'week' : 'dow'];
        const map = new Map(); for (const p of scope) { const k = G.key(p); if (k == null) continue; if (!map.has(k)) map.set(k, []); map.get(k).push(p); }
        if (spec.rateUnit !== 'dia') {
          out.kind = 'group'; out.groupLabel = G.label; out.minN = 1; out.best = null;
          out.rows = [...map].sort((a, b) => a[0] - b[0]).slice(-24).map(([k, ps]) => rowStats(G.show(k), ps, { key: k }, 'posts'));
          out.metricK = 'posts';
        }
        return out;
      }
      if (spec.intent === 'value') {
        const vals = spec.metrics.map(m => ({ m, ...askValue(scope, m, m === mk ? spec.mode : null, st) }));
        const v0 = vals[0], M = ASK_METRICS[mk];
        const subs = [];
        if (M.kind === 'count') subs.push(spec.periods.length ? spec.periods.map(p => p.sub).filter(Boolean).join(' / ') : '');
        else if (M.kind === 'sum') subs.push(v0.mode === 'avg' ? `${fmt(scope.length)} posts · total ${fmt(st[mk])}` : `${fmt(scope.length)} posts · ${fmt(scope.length ? st[mk] / scope.length : 0)} por post`);
        else if (M.kind === 'avg') subs.push(`${fmt(v0.n)} ${v0.n === 1 ? 'post' : 'posts'} con dato${v0.med != null ? ` · mediana ${M.fmt(v0.med)} · de ${M.fmt(v0.lo)} a ${M.fmt(v0.hi)}` : ''}`);
        else subs.push(`${M.how} · ${fmt(v0.n)} ${v0.n === 1 ? 'post' : 'posts'} con dato`);
        if (spec.periods.length === 1 && spec.periods[0].sub && M.kind !== 'count') subs.push(spec.periods[0].sub);
        out.kind = 'value'; out.values = vals; out.metricK = mk;
        if (M.kind !== 'count' && M.kind !== 'sum' && v0.n > 0 && v0.n < 5) out.notes = [`Ojo: solo ${v0.n === 1 ? '1 post tiene' : `${v0.n} posts tienen`} ${M.label} en este filtro; el número es poco representativo.`];
        out.headline = { label: askModeLabel(mk, v0.mode === 'total' || v0.mode === 'rate' ? null : v0.mode) , value: v0.v == null ? '—' : M.fmt(v0.v), sub: subs.filter(Boolean).join(' · ') };
        out.refs = v0.v != null ? refs(mk, spec.mode) : [];
        if (mk === 'vtr' || (mk === 'ber' && (spec.dims.platforms || []).includes('Instagram'))) out.kpi = ASK_KPI_NOTE(scope);
        out.list = [...scope].sort((a, b) => (askPV(M, b) ?? -1e18) - (askPV(M, a) ?? -1e18));
        if (M.kind === 'count') out.list = [...scope].sort((a, b) => (askD(b).n || 0) - (askD(a).n || 0));
        return out;
      }
      // list / summary
      out.kind = spec.intent === 'list' ? 'list' : 'summary';
      const lst = [...scope];
      if (spec.sortDate) lst.sort((a, b) => spec.sortDate === 'asc' ? (askD(a).n || 0) - (askD(b).n || 0) : (askD(b).n || 0) - (askD(a).n || 0));
      else if (out.kind === 'summary') lst.sort((a, b) => (b.reach || 0) - (a.reach || 0));
      else lst.sort((a, b) => (askD(b).n || 0) - (askD(a).n || 0));
      out.list = lst; out.topN = spec.topN;
      out.byPlat = Object.entries(scope.reduce((m, p) => (m[p.platform] = (m[p.platform] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]);
      if (out.kind === 'summary') {
        const rs = [];
        for (const m of ['ber', 'vtr']) { if (m === 'vtr' && !st.nVtr) continue; for (const r of refs(m, null)) rs.push({ ...r, label: `${ASK_METRICS[m].label} · ${r.label}` }); }
        out.refs = rs.slice(0, 4);
      }
      out.byFmt = Object.entries(scope.reduce((m, p) => (m[p.format || 'Sin formato'] = (m[p.format || 'Sin formato'] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]);
      if (spec.sortDate && spec.topN === 1 && lst[0]) {
        const p = lst[0];
        out.headline = { label: spec.sortDate === 'asc' ? 'Primera publicación' : 'Publicación más reciente', value: dateFmt(p.date), sub: `${p.format || 'Post'} de ${p.platform} · ${p.campaign || p.product || 'Sin campaña'}`, post: p };
      } else out.headline = { label: out.kind === 'list' ? 'Publicaciones' : 'Resumen', value: fmt(scope.length), sub: `${fmt(st.reach)} de alcance · ER básico ${askPct(st.ber)}${st.nVtr ? ` · VTR ${askPct(st.vtr)}` : ''}` };
      return out;
    }
function askToDashFilters(spec, allPosts) {
      const f = { ...EMPTY_FILTERS, year: 'all' }, skipped = [];
      const d = spec.dims;
      if (d.platforms) f.platforms = [...d.platforms];
      if (d.formats) f.formats = d.formats.includes('__videos') ? [...new Set([...ASK_VIDEO_FORMATS, ...d.formats.filter(x => x !== '__videos')])] : [...d.formats];
      if (d.strategies) f.strategies = [...d.strategies];
      if (d.contentTypes) f.contentTypes = [...d.contentTypes];
      if (d.stages) f.stages = [...d.stages];
      if (d.products) f.products = [...d.products];
      if (d.campaigns) f.campaigns = [...d.campaigns];
      if (d.subcampaigns) f.subcampaigns = [...d.subcampaigns];
      if (d.special) {
        const cat = askCatalog(allPosts);
        const subs = cat.subcampaigns.filter(s => d.special.some(k => (k === 'stay' ? RX_STAY : RX_TEND).test(askFold(s))));
        const camps = cat.campaigns.filter(s => d.special.some(k => (k === 'stay' ? RX_STAY : RX_TEND).test(askFold(s))));
        const nS = allPosts.filter(p => subs.includes(p.subcampaign)).length, nC = allPosts.filter(p => camps.includes(p.campaign)).length;
        if (nS >= nC && subs.length) f.subcampaigns = [...new Set([...(f.subcampaigns || []), ...subs])];
        else if (camps.length) f.campaigns = [...new Set([...(f.campaigns || []), ...camps])];
        if (subs.length && camps.length) skipped.push('Tendencia / Stay & Play (aproximado)');
      }
      if (d.objectives) skipped.push('Objetivo');
      if (d.influencers) skipped.push('Influencer');
      if (d.flags) skipped.push('Influencer / atributos');
      if (d.dows) skipped.push('Día de la semana');
      if (spec.dur) skipped.push('Duración');
      if (spec.periods.length === 1) {
        const p = spec.periods[0];
        if (p.dash) Object.assign(f, p.dash); else skipped.push('Periodo exacto');
      } else if (spec.periods.length > 1) {
        const ds = spec.periods.map(p => p.dash);
        if (ds.every(x => x && x.months && x.year === ds[0].year)) Object.assign(f, { year: ds[0].year, months: [...new Set(ds.flatMap(x => x.months))] });
        else if (ds.every(x => x && x.weeks)) Object.assign(f, { year: ds.every(x => x.year === ds[0].year) ? ds[0].year : 'all', weeks: [...new Set(ds.flatMap(x => x.weeks))] });
        else skipped.push('Periodos');
      }
      return { filters: f, skipped };
    }
function askCopyText(res) {
      const L = [`${res.spec.q.trim()}`, `→ ${res.headline ? `${res.headline.label}: ${res.headline.value}` : ''}${res.headline && res.headline.sub ? ` (${res.headline.sub})` : ''}`];
      if (res.scopeText && res.chips && res.chips.length) L.push(`Alcance de la consulta: ${res.scopeText}`);
      (res.refs || []).forEach(r => L.push(`• ${r.label}: ${r.txt}${r.delta ? ` (${r.delta.txt} ${r.invert ? 'del segmento vs resto' : 'vs periodo previo'})` : ''}`));
      (res.notes || []).forEach(n => L.push(n));
      if (res.defs) res.defs.forEach(([n, w, h]) => L.push(`• ${n}: ${w} ${h}`));
      if (res.table) res.table.rows.slice(0, 15).forEach(r => L.push('• ' + r.filter(x => x !== '').join(' · ')));
      if (res.kind === 'anoms' || res.kind === 'quality') (res.list || []).slice(0, 10).forEach(p => L.push(`• ${p.platform} · ${dateShort(p.date)} · ${p.campaign || ''} · ${res.extraCol.get(p)}${p._row ? ` · fila ${p._row}` : ''}`));
      if (res.rows) { const M = ASK_METRICS[res.metricK || res.spec.metrics[0]]; res.rows.slice(0, 12).forEach(r => L.push(`• ${r.label}: ${r.v == null ? '—' : M.fmt(r.v)} (${fmt(r.n)} posts)`)); }
      if (res.list && (res.kind === 'rank')) res.list.slice(0, res.topN || 10).forEach((p, i) => L.push(`${i + 1}. ${p.platform} · ${dateShort(p.date)} · ${p.format || ''} · ${p.campaign || ''} · ${ASK_METRICS[res.metricK].fmt(askPV(ASK_METRICS[res.metricK], p))}${p.link ? ' · ' + p.link : ''}`));
      L.push('— Samsung MX Performance Brief');
      return L.join('\n');
    }
function askCsv(posts) {
      const cols = [['Plataforma', 'platform'], ['Fecha', 'date'], ['Semana', 'week'], ['Formato', 'format'], ['Pauta', 'strategy'], ['Campaña', 'campaign'],
        ['Subcampaña', 'subcampaign'], ['Producto', 'product'], ['Duración (s)', 'duration'], ['Alcance', 'reach'], ['Reproducciones', 'views'],
        ['Interacciones', 'interactions'], ['Comentarios', 'comments'], ['Compartidos', 'shares'], ['Guardados', 'saves'], ['ER Básico %', 'basic_er'],
        ['ER Views %', 'er'], ['VTR %', 'vtr'], ['Link', 'link']];
      const esc = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      return '﻿' + [cols.map(c => c[0]).join(','), ...posts.map(p => cols.map(c => esc(p[c[1]])).join(','))].join('\n');
    }
let ASK_SYN = [];
const askEscRx = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function askAnswer(q, allPosts, now, ctx) { return askRun(askParse(q, allPosts, now), allPosts, { ctx }); }
const ASK_EXAMPLES = [
      { t: 'Para creativos', q: ['¿Cuánto dura en promedio un Stay & Play en TikTok?', '¿Qué duración funciona mejor en TikTok?', '¿Qué formato funciona mejor en Instagram?', 'Los 5 TikToks con más compartidos de este año'] },
      { t: 'Resultados', q: ['¿Cuál es el VTR de Instagram de hace 2 semanas?', 'Alcance de TikTok vs Instagram este mes', '¿Cómo le fue al Fold8 en julio?', '¿Cumplimos los KPIs la semana pasada?'] },
      { t: 'Copys', q: ['ER de los posts que digan Mundial en Threads', '¿Qué intención de copy funciona mejor en X?', 'Copys con pregunta en Threads contra el resto', 'Mejores copys firmados por el CM'] },
      { t: 'Explorar la base', q: ['Todos los TikToks de octubre 2025', '¿Cuál fue el último post de YouTube?', '¿Qué día de la semana publicamos mejor?', '¿A qué hora publicamos mejor en Instagram?'] },
    ];
const ASK_RECENT_KEY = 'smx-ask-recent';
const askRecentGet = () => { try { return JSON.parse(localStorage.getItem(ASK_RECENT_KEY) || '[]').slice(0, 6); } catch { return []; } };
const askRecentAdd = (q) => { try { const a = [q, ...askRecentGet().filter(x => x !== q)].slice(0, 6); localStorage.setItem(ASK_RECENT_KEY, JSON.stringify(a)); } catch {} };
return { askDimTest,askParse,askRun,askCatalog,askRemoveChip,askToDashFilters,askCopyText,askCsv,askModeLabel,ASK_METRICS,ASK_GROUPS,askStats,ASK_EXAMPLES,askSec,askDurSay,askDurT,askPV,askD,dateShort,erFmt,fmt,KPI_VTR_MIN,KPI_IG_ER_MIN,toNum,calYear,parseDate,askRecentGet,askRecentAdd,normalizeRow,COL_MAP };
})();
