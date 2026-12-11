// Serverless endpoint /api/cinemas — Nos Cinemas — Fortaleza
// Consulta a API de conteúdo pública do Ingresso.com (v0) no servidor (sem CORS no navegador),
// mapeando exclusivamente para os 10 cinemas verificados de Fortaleza (8 comerciais + 2 de arte).
// Arquitetura preparada para futura troca para The Boxoffice Company sem reescrever o frontend.

const INGRESSO_BASE = 'https://api-content.ingresso.com/v0';

// Lista verificada em 11/12/2026 — 8 complexos comerciais + 2 salas de arte (nenhuma rede fora desta lista)
const FORTALEZA_CINEMAS = [
  {
    id: 'uci-iguatemi',
    name: 'UCI Kinoplex Iguatemi Fortaleza',
    venue: 'Iguatemi Bosque, Edson Queiroz',
    features: ['IMAX', 'VIP'],
    category: 'comercial',
    partnerships: ['uci'],
    matchTokens: ['iguatemi', 'uci kinoplex iguatemi'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Kinoplex%20Iguatemi%20Fortaleza',
  },
  {
    id: 'uci-parangaba',
    name: 'UCI Parangaba',
    venue: 'Shopping Parangaba, Parangaba',
    features: [],
    category: 'comercial',
    partnerships: ['uci'],
    matchTokens: ['parangaba', 'uci parangaba'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Parangaba',
  },
  {
    id: 'cinepolis-riomar-fortaleza',
    name: 'Cinépolis RioMar Fortaleza',
    venue: 'RioMar Fortaleza, Papicu',
    features: ['4DX', 'VIP'],
    category: 'comercial',
    partnerships: ['cinepolis'],
    matchTokens: ['riomar fortaleza', 'papicu'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Fortaleza',
  },
  {
    id: 'cinepolis-riomar-kennedy',
    name: 'Cinépolis RioMar Kennedy',
    venue: 'RioMar Kennedy, Presidente Kennedy',
    features: [],
    category: 'comercial',
    partnerships: ['cinepolis'],
    matchTokens: ['kennedy', 'riomar kennedy'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Kennedy',
  },
  {
    id: 'cinepolis-joquei',
    name: 'Cinépolis Jóquei Fortaleza',
    venue: 'North Shopping Jóquei, Jóquei Clube',
    features: [],
    category: 'comercial',
    partnerships: ['cinepolis'],
    matchTokens: ['joquei', 'jóquei'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20Joquei%20Fortaleza',
  },
  {
    id: 'centerplex-messejana',
    name: 'Centerplex Messejana',
    venue: 'Grand Shopping Messejana, Messejana',
    features: [],
    category: 'comercial',
    partnerships: ['centerplex'],
    matchTokens: ['messejana'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Messejana',
  },
  {
    id: 'centerplex-via-sul',
    name: 'Centerplex Via Sul',
    venue: 'Via Sul Shopping, Sapiranga-Coité',
    features: [],
    category: 'comercial',
    partnerships: ['centerplex'],
    matchTokens: ['via sul', 'viasul'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Via%20Sul',
  },
  {
    id: 'cinemas-benfica',
    name: 'Cinemas Benfica',
    venue: 'Shopping Benfica, Benfica',
    features: [],
    category: 'comercial',
    partnerships: ['ingresso', 'benfica'],
    matchTokens: ['benfica'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinemas%20Benfica',
  },
  {
    id: 'cinema-do-dragao',
    name: 'Cinema do Dragão',
    venue: 'Centro Dragão do Mar, Praia de Iracema',
    features: ['Arte'],
    category: 'arte',
    partnerships: ['ingresso', 'dragao'],
    matchTokens: ['dragao', 'dragão'],
    ingressoUrl: 'https://www.ingresso.com/cinema/cinema-do-dragao',
  },
  {
    id: 'cineteatro-sao-luiz',
    name: 'Cineteatro São Luiz',
    venue: 'Centro',
    features: ['Arte'],
    category: 'arte',
    partnerships: [],
    matchTokens: ['sao luiz', 'são luiz'],
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cineteatro%20Sao%20Luiz',
  },
];

let cachedFortalezaCityId = null;

async function fetchJsonSafe(url) {
  const res = await fetch(url, {
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; DezMaisAonde/2.4)',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Descobre o cityId oficial de Fortaleza em /v0/states/CE sem chutar número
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
  if (norm.includes('cinemark')) return null; // Regra explícita: não há Cinemark em Fortaleza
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

    // Busca filmes em cartaz / destaques da cidade
    let events = [];
    try {
      const nowPlaying = await fetchJsonSafe(`${INGRESSO_BASE}/events/now-playing/city/${cityId}`);
      events = Array.isArray(nowPlaying) ? nowPlaying : nowPlaying?.items || [];
    } catch {
      const cityEvents = await fetchJsonSafe(`${INGRESSO_BASE}/events/city/${cityId}`);
      events = Array.isArray(cityEvents) ? cityEvents : cityEvents?.items || [];
    }

    if (!Array.isArray(events) || events.length === 0) {
      throw new Error('Lista de eventos vazia no Ingresso.com');
    }

    const partnerships = ['uci', 'cinepolis', 'centerplex', 'ingresso'];
    const moviesOut = [];

    // Limita a 14 filmes principais em cartaz para manter poucas chamadas e evitar rate limit
    for (const ev of events.slice(0, 14)) {
      const eventId = ev?.id;
      const title = ev?.title || ev?.originalTitle;
      if (!eventId || !title) continue;

      const byCinema = new Map();

      // Consulta sessões de hoje (e amanhã quando disponível) nas parcerias ativas
      for (const dateStr of [today, tomorrow]) {
        const partnerResults = await Promise.all(
          partnerships.map((p) =>
            fetchJsonSafe(
              `${INGRESSO_BASE}/sessions/city/${cityId}/event/${eventId}/partnership/${p}?date=${dateStr}`
            ).catch(() => null)
          )
        );

        for (const payload of partnerResults) {
          if (!payload) continue;
          const daysArr = Array.isArray(payload) ? payload : [payload];
          for (const dayBlock of daysArr) {
            const theaters = dayBlock?.theaters || [];
            for (const th of theaters) {
              const verified = mapTheaterToVerifiedCinema(th?.name);
              if (!verified) continue;

              if (!byCinema.has(verified.id)) {
                byCinema.set(verified.id, {
                  cinemaId: verified.id,
                  name: verified.name,
                  venue: verified.venue,
                  sessions: [],
                });
              }

              const rooms = th?.rooms || [];
              for (const room of rooms) {
                const roomName = room?.name || '';
                const sessions = room?.sessions || [];
                for (const s of sessions) {
                  const timeStr = s?.time || (s?.date?.hour ? String(s.date.hour) : '');
                  if (!timeStr) continue;
                  const typesArr = Array.isArray(s?.types)
                    ? s.types.map((t) => t?.alias || t?.name || t).filter(Boolean)
                    : [];
                  const formatStr = typesArr.join(' • ');
                  const checkoutUrl =
                    s?.siteURL ||
                    ev?.siteURL ||
                    `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(title)}`;

                  const entry = byCinema.get(verified.id);
                  const dedupKey = `${dateStr}-${timeStr}-${roomName}-${formatStr}`;
                  if (!entry.sessions.some((x) => x._k === dedupKey)) {
                    entry.sessions.push({
                      _k: dedupKey,
                      date: dateStr,
                      isTomorrow: dateStr === tomorrow,
                      time: timeStr.slice(0, 5),
                      room: roomName,
                      format: formatStr,
                      buyUrl: checkoutUrl,
                    });
                  }
                }
              }
            }
          }
        }
      }

      const cinemasList = Array.from(byCinema.values()).map((c) => ({
        ...c,
        sessions: c.sessions.map(({ _k, ...rest }) => rest),
      }));

      const totalSessions = cinemasList.reduce((acc, c) => acc + c.sessions.length, 0);

      moviesOut.push({
        ingressoId: String(eventId),
        title: String(title),
        originalTitle: ev?.originalTitle || String(title),
        year: ev?.premiereDate?.year ? Number(ev.premiereDate.year) : null,
        ratingAge: ev?.contentRating ? String(ev.contentRating) : null,
        durationMin: ev?.duration ? Number(ev.duration) : null,
        ingressoUrl:
          ev?.siteURL ||
          `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(String(title))}`,
        cinemasCount: cinemasList.length,
        totalSessions,
        cinemas: cinemasList,
      });
    }

    // Ordenação padrão: filmes com mais sessões/cinemas primeiro
    moviesOut.sort((a, b) => b.totalSessions - a.totalSessions || b.cinemasCount - a.cinemasCount);

    if (moviesOut.length === 0) {
      throw new Error('Nenhum filme mapeado para Fortaleza');
    }

    res.setHeader('Cache-Control', 's-maxage=7200, stale-while-revalidate=14400');
    return res.status(200).json({
      ok: true,
      mode: 'live',
      source: 'Ingresso.com',
      city: 'Fortaleza',
      cityId,
      today,
      tomorrow,
      updatedAtIso: new Date().toISOString(),
      cinemas: FORTALEZA_CINEMAS.map(({ matchTokens, partnerships: _p, ...clean }) => clean),
      movies: moviesOut,
    });
  } catch (err) {
    // Plano B automático: devolve lista oficial dos 10 cinemas de Fortaleza com links verificados
    // para o frontend combinar com TMDB now_playing (região BR)
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({
      ok: false,
      mode: 'plan_b',
      source: 'TMDB (now_playing BR)',
      city: 'Fortaleza',
      today,
      tomorrow,
      reason: err?.message || 'API do Ingresso.com indisponível',
      updatedAtIso: new Date().toISOString(),
      cinemas: FORTALEZA_CINEMAS.map(({ matchTokens, partnerships: _p, ...clean }) => clean),
      movies: [],
    });
  }
}
