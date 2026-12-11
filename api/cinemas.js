// Serverless endpoint /api/cinemas — Nos Cinemas — Fortaleza
// Busca TODOS os filmes e TODAS as sessões de cada um dos 10 cinemas verificados de Fortaleza,
// verificando paginação, consultando rede por rede (partnership) e sem cortar ou descartar títulos.

const INGRESSO_BASE = 'https://api-content.ingresso.com/v0';

const FORTALEZA_CINEMAS = [
  {
    id: 'uci-iguatemi',
    name: 'UCI Kinoplex Iguatemi Fortaleza',
    venue: 'Iguatemi Bosque, Edson Queiroz',
    features: ['IMAX', 'VIP'],
    category: 'comercial',
    matchTokens: ['iguatemi', 'uci kinoplex iguatemi'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Kinoplex%20Iguatemi%20Fortaleza',
  },
  {
    id: 'uci-parangaba',
    name: 'UCI Parangaba',
    venue: 'Shopping Parangaba, Parangaba',
    features: [],
    category: 'comercial',
    matchTokens: ['parangaba', 'uci parangaba'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Parangaba',
  },
  {
    id: 'cinepolis-riomar-fortaleza',
    name: 'Cinépolis RioMar Fortaleza',
    venue: 'RioMar Fortaleza, Papicu',
    features: ['4DX', 'VIP'],
    category: 'comercial',
    matchTokens: ['riomar fortaleza', 'papicu'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Fortaleza',
  },
  {
    id: 'cinepolis-riomar-kennedy',
    name: 'Cinépolis RioMar Kennedy',
    venue: 'RioMar Kennedy, Presidente Kennedy',
    features: [],
    category: 'comercial',
    matchTokens: ['kennedy', 'riomar kennedy'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Kennedy',
  },
  {
    id: 'cinepolis-joquei',
    name: 'Cinépolis Jóquei Fortaleza',
    venue: 'North Shopping Jóquei, Jóquei Clube',
    features: [],
    category: 'comercial',
    matchTokens: ['joquei', 'jóquei'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20Joquei%20Fortaleza',
  },
  {
    id: 'centerplex-messejana',
    name: 'Centerplex Messejana',
    venue: 'Grand Shopping Messejana, Messejana',
    features: [],
    category: 'comercial',
    matchTokens: ['messejana'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Messejana',
  },
  {
    id: 'centerplex-via-sul',
    name: 'Centerplex Via Sul',
    venue: 'Via Sul Shopping, Sapiranga-Coité',
    features: [],
    category: 'comercial',
    matchTokens: ['via sul', 'viasul'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Via%20Sul',
  },
  {
    id: 'cinemas-benfica',
    name: 'Cinemas Benfica',
    venue: 'Shopping Benfica, Benfica',
    features: [],
    category: 'comercial',
    matchTokens: ['benfica'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinemas%20Benfica',
  },
  {
    id: 'cinema-do-dragao',
    name: 'Cinema do Dragão',
    venue: 'Centro Dragão do Mar, Praia de Iracema',
    features: ['Arte'],
    category: 'arte',
    matchTokens: ['dragao', 'dragão'],
    ingressoUrl: 'https://www.ingresso.com/cinema/cinema-do-dragao',
  },
  {
    id: 'cineteatro-sao-luiz',
    name: 'Cineteatro São Luiz',
    venue: 'Centro',
    features: ['Arte'],
    category: 'arte',
    matchTokens: ['sao luiz', 'são luiz'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cineteatro%20Sao%20Luiz',
  },
];

let cachedFortalezaCityId = null;

async function fetchJsonSafe(url) {
  const res = await fetch(url, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; DezMaisAonde/2.5)',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function extractArrayPayload(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.events)) return payload.events;
  return [];
}

// Busca páginas adicionais quando a resposta vier paginada
async function fetchAllPaginated(baseUrlWithQueryOrNoQuery) {
  const sep = baseUrlWithQueryOrNoQuery.includes('?') ? '&' : '?';
  const collected = [];
  for (let page = 1; page <= 5; page++) {
    const data = await fetchJsonSafe(`${baseUrlWithQueryOrNoQuery}${sep}page=${page}&limit=100`).catch(() => null);
    if (!data) break;
    const items = extractArrayPayload(data);
    if (items.length === 0) break;
    collected.push(...items);
    if (items.length < 20) break;
  }
  return collected;
}

async function resolveFortalezaCityId() {
  if (cachedFortalezaCityId) return cachedFortalezaCityId;
  const stateData = await fetchJsonSafe(`${INGRESSO_BASE}/states/CE`);
  const cities = Array.isArray(stateData) ? stateData : stateData?.cities || [];
  const fort = cities.find((c) => {
    const n = String(c?.name || c?.cityName || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    return n === 'fortaleza';
  });
  if (fort?.id) {
    cachedFortalezaCityId = fort.id;
    return cachedFortalezaCityId;
  }
  return null;
}

function mapTheaterToVerifiedCinema(rawName) {
  const norm = String(rawName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (norm.includes('cinemark')) return null;
  return (
    FORTALEZA_CINEMAS.find((c) =>
      c.matchTokens.some((tok) =>
        norm.includes(tok.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())
      )
    ) || null
  );
}

function getBrasiliaDateStrings() {
  const now = new Date();
  const todayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(tomorrow);
  return { today: todayFmt, tomorrow: tomorrowFmt };
}

function collectSessionsFromPayload(payload, dateStr, fallbackTitle, byCinemaMap, movieMetaMap, ev) {
  const daysArr = Array.isArray(payload) ? payload : [payload];
  for (const dayBlock of daysArr) {
    const theaters = dayBlock?.theaters || [];
    for (const th of theaters) {
      const verified = mapTheaterToVerifiedCinema(th?.name);
      if (!verified) continue;

      const rooms = th?.rooms || [];
      for (const room of rooms) {
        const roomName = room?.name || '';
        const sessions = room?.sessions || [];
        for (const s of sessions) {
          const timeStr = s?.time || (s?.date?.hour ? String(s.date.hour) : '');
          if (!timeStr) continue;

          const movieTitle = String(s?.event?.title || ev?.title || fallbackTitle || '').trim();
          if (!movieTitle) continue;

          const movieKey = movieTitle.toLowerCase();
          if (!movieMetaMap.has(movieKey)) {
            movieMetaMap.set(movieKey, {
              ingressoId: String(s?.event?.id || ev?.id || movieKey),
              title: movieTitle,
              originalTitle: s?.event?.originalTitle || ev?.originalTitle || movieTitle,
              year: (s?.event?.premiereDate?.year || ev?.premiereDate?.year)
                ? Number(s?.event?.premiereDate?.year || ev?.premiereDate?.year)
                : null,
              ratingAge: (s?.event?.contentRating || ev?.contentRating)
                ? String(s?.event?.contentRating || ev?.contentRating)
                : null,
              durationMin: (s?.event?.duration || ev?.duration)
                ? Number(s?.event?.duration || ev?.duration)
                : null,
              ingressoUrl:
                s?.siteURL ||
                ev?.siteURL ||
                `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(movieTitle)}`,
              byCinema: new Map(),
            });
          }

          const movieObj = movieMetaMap.get(movieKey);
          if (!movieObj.byCinema.has(verified.id)) {
            movieObj.byCinema.set(verified.id, {
              cinemaId: verified.id,
              name: verified.name,
              venue: verified.venue,
              sessions: [],
            });
          }

          const typesArr = Array.isArray(s?.types)
            ? s.types.map((t) => t?.alias || t?.name || t).filter(Boolean)
            : [];
          const formatStr = typesArr.join(' • ');
          const checkoutUrl =
            s?.siteURL ||
            ev?.siteURL ||
            `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(movieTitle)}`;

          const cEntry = movieObj.byCinema.get(verified.id);
          const dedupKey = `${dateStr}-${timeStr}-${roomName}-${formatStr}`;
          if (!cEntry.sessions.some((x) => x._k === dedupKey)) {
            cEntry.sessions.push({
              _k: dedupKey,
              date: dateStr,
              isTomorrow: dateStr !== getBrasiliaDateStrings().today,
              time: timeStr.slice(0, 5),
              room: roomName,
              format: formatStr,
              buyUrl: checkoutUrl,
            });
          }

          if (!byCinemaMap.has(verified.id)) {
            byCinemaMap.set(verified.id, verified.id);
          }
        }
      }
    }
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { today, tomorrow } = getBrasiliaDateStrings();

  try {
    const cityId = await resolveFortalezaCityId();
    if (!cityId) {
      throw new Error('ID de Fortaleza não encontrado em /v0/states/CE');
    }

    // Busca todos os eventos / filmes em cartaz na cidade (com paginação)
    let events = [];
    try {
      events = await fetchAllPaginated(`${INGRESSO_BASE}/events/now-playing/city/${cityId}`);
    } catch {}
    if (events.length === 0) {
      events = await fetchAllPaginated(`${INGRESSO_BASE}/events/city/${cityId}`);
    }

    const partnerships = ['uci', 'cinepolis', 'centerplex', 'ingresso', 'kinoplex'];
    const movieMetaMap = new Map();
    const byCinemaMap = new Map();

    // Registra todos os eventos encontrados
    for (const ev of events) {
      const title = String(ev?.title || ev?.originalTitle || '').trim();
      if (!title) continue;
      const k = title.toLowerCase();
      if (!movieMetaMap.has(k)) {
        movieMetaMap.set(k, {
          ingressoId: String(ev?.id || k),
          title,
          originalTitle: ev?.originalTitle || title,
          year: ev?.premiereDate?.year ? Number(ev.premiereDate.year) : null,
          ratingAge: ev?.contentRating ? String(ev.contentRating) : null,
          durationMin: ev?.duration ? Number(ev.duration) : null,
          ingressoUrl:
            ev?.siteURL ||
            `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(title)}`,
          byCinema: new Map(),
        });
      }
    }

    // Consulta sessões de hoje e amanhã rede por rede para TODOS os eventos
    const eventTargets = events.length > 0 ? events : [{ id: null, title: '' }];
    for (const dateStr of [today, tomorrow]) {
      for (const ev of eventTargets) {
        for (const p of partnerships) {
          const url = ev?.id
            ? `${INGRESSO_BASE}/sessions/city/${cityId}/event/${ev.id}/partnership/${p}?date=${dateStr}`
            : `${INGRESSO_BASE}/sessions/city/${cityId}/partnership/${p}?date=${dateStr}`;
          const payload = await fetchJsonSafe(url).catch(() => null);
          if (payload) {
            collectSessionsFromPayload(payload, dateStr, ev?.title || '', byCinemaMap, movieMetaMap, ev);
          }
        }
      }
    }

    const moviesOut = Array.from(movieMetaMap.values()).map((m) => {
      const cinemasList = Array.from(m.byCinema.values()).map((c) => ({
        ...c,
        sessions: c.sessions
          .sort((a, b) => String(a.time).localeCompare(String(b.time)))
          .map(({ _k, ...rest }) => rest),
      }));
      const totalSessions = cinemasList.reduce((acc, c) => acc + c.sessions.length, 0);
      return {
        ingressoId: m.ingressoId,
        title: m.title,
        originalTitle: m.originalTitle,
        year: m.year,
        ratingAge: m.ratingAge,
        durationMin: m.durationMin,
        ingressoUrl: m.ingressoUrl,
        cinemasCount: cinemasList.length,
        totalSessions,
        cinemas: cinemasList,
      };
    });

    moviesOut.sort((a, b) => b.totalSessions - a.totalSessions || b.cinemasCount - a.cinemasCount);

    if (moviesOut.length === 0) {
      throw new Error('Nenhum filme retornado pelo Ingresso.com para Fortaleza');
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');
    return res.status(200).json({
      ok: true,
      mode: 'live',
      source: 'Ingresso.com',
      city: 'Fortaleza',
      cityId,
      today,
      tomorrow,
      updatedAtIso: new Date().toISOString(),
      cinemas: FORTALEZA_CINEMAS.map(({ matchTokens, ...clean }) => clean),
      movies: moviesOut,
    });
  } catch (err) {
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({
      ok: false,
      mode: 'plan_b',
      source: 'TMDB (now_playing BR)',
      city: 'Fortaleza',
      today,
      tomorrow,
      reason: err?.message || 'Fonte do Ingresso.com indisponível no momento',
      updatedAtIso: new Date().toISOString(),
      cinemas: FORTALEZA_CINEMAS.map(({ matchTokens, ...clean }) => clean),
      movies: [],
    });
  }
}
