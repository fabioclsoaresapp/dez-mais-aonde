// Camada isolada de provedor de cinemas — "Nos Cinemas — Fortaleza"
// Hoje consulta /api/cinemas (Ingresso.com no servidor) com Plano B automático via TMDB now_playing (região BR).
// Arquitetada para futura troca para The Boxoffice Company sem reescrever a tela.

export const VERIFIED_FORTALEZA_CINEMAS = [
  {
    id: 'uci-iguatemi',
    name: 'UCI Kinoplex Iguatemi Fortaleza',
    venue: 'Iguatemi Bosque, Edson Queiroz',
    features: ['IMAX', 'VIP'],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Kinoplex%20Iguatemi%20Fortaleza',
  },
  {
    id: 'uci-parangaba',
    name: 'UCI Parangaba',
    venue: 'Shopping Parangaba, Parangaba',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=UCI%20Parangaba',
  },
  {
    id: 'cinepolis-riomar-fortaleza',
    name: 'Cinépolis RioMar Fortaleza',
    venue: 'RioMar Fortaleza, Papicu',
    features: ['4DX', 'VIP'],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Fortaleza',
  },
  {
    id: 'cinepolis-riomar-kennedy',
    name: 'Cinépolis RioMar Kennedy',
    venue: 'RioMar Kennedy, Presidente Kennedy',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20RioMar%20Kennedy',
  },
  {
    id: 'cinepolis-joquei',
    name: 'Cinépolis Jóquei Fortaleza',
    venue: 'North Shopping Jóquei, Jóquei Clube',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinepolis%20Joquei%20Fortaleza',
  },
  {
    id: 'centerplex-messejana',
    name: 'Centerplex Messejana',
    venue: 'Grand Shopping Messejana, Messejana',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Messejana',
  },
  {
    id: 'centerplex-via-sul',
    name: 'Centerplex Via Sul',
    venue: 'Via Sul Shopping, Sapiranga-Coité',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Centerplex%20Via%20Sul',
  },
  {
    id: 'cinemas-benfica',
    name: 'Cinemas Benfica',
    venue: 'Shopping Benfica, Benfica',
    features: [],
    category: 'comercial',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cinemas%20Benfica',
  },
  {
    id: 'cinema-do-dragao',
    name: 'Cinema do Dragão',
    venue: 'Centro Dragão do Mar, Praia de Iracema',
    features: ['Arte'],
    category: 'arte',
    ingressoUrl: 'https://www.ingresso.com/cinema/cinema-do-dragao',
  },
  {
    id: 'cineteatro-sao-luiz',
    name: 'Cineteatro São Luiz',
    venue: 'Centro',
    features: ['Arte'],
    category: 'arte',
    ingressoUrl: 'https://www.ingresso.com/fortaleza/home/cinemas?q=Cineteatro%20Sao%20Luiz',
  },
];

export async function fetchFortalezaCinemasData(tmdbApiKey) {
  // Busca também o Top 5 em cartaz no mundo (TMDB now_playing) para o comparativo lado a lado Fortaleza/Brasil vs Mundo
  let worldNowPlaying = [];
  try {
    const worldRes = await fetch(
      `https://api.themoviedb.org/3/movie/now_playing?api_key=${tmdbApiKey}&language=pt-BR&page=1`
    );
    if (worldRes.ok) {
      const worldJson = await worldRes.json();
      worldNowPlaying = (worldJson.results || [])
        .filter((m) => m.id && m.title)
        .slice(0, 5)
        .map((m) => ({
          id: m.id,
          title: m.title,
          year: m.release_date ? Number(String(m.release_date).slice(0, 4)) : null,
        }));
    }
  } catch {}

  // 1. Chama exclusivamente /api/cinemas (nunca chama Ingresso.com direto do navegador)
  try {
    const res = await fetch('/api/cinemas');
    if (res.ok) {
      const json = await res.json();
      if (json.ok && json.mode === 'live' && Array.isArray(json.movies) && json.movies.length > 0) {
        return {
          mode: 'live',
          source: 'Ingresso.com',
          updatedAtIso: json.updatedAtIso || new Date().toISOString(),
          cinemas: VERIFIED_FORTALEZA_CINEMAS,
          movies: json.movies,
          worldMovies: worldNowPlaying,
        };
      }
    }
  } catch {}

  // 2. Plano B honesto: filmes em cartaz no Brasil via TMDB (now_playing, região BR) + 10 cinemas verificados de Fortaleza
  const tmdbRes = await fetch(
    `https://api.themoviedb.org/3/movie/now_playing?api_key=${tmdbApiKey}&region=BR&language=pt-BR&page=1`
  );
  if (!tmdbRes.ok) {
    throw new Error('Falha ao carregar filmes em cartaz');
  }
  const tmdbJson = await tmdbRes.json();
  const planBMovies = (tmdbJson.results || [])
    .filter((m) => m.id && m.title)
    .slice(0, 16)
    .map((m) => ({
      ingressoId: `tmdb-np-${m.id}`,
      tmdbId: m.id,
      title: m.title,
      originalTitle: m.original_title || m.title,
      year: m.release_date ? Number(String(m.release_date).slice(0, 4)) : null,
      ratingAge: null,
      durationMin: null,
      posterPath: m.poster_path || null,
      tmdbRating: Number(m.vote_average) > 0 ? Number(Number(m.vote_average).toFixed(1)) : null,
      synopsis: m.overview || '',
      genreIds: m.genre_ids || [],
      releaseDate: m.release_date || '',
      ingressoUrl: `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(m.title)}`,
      cinemasCount: 0,
      totalSessions: 0,
      cinemas: [],
    }));

  return {
    mode: 'plan_b',
    source: 'TMDB (now_playing BR)',
    updatedAtIso: new Date().toISOString(),
    cinemas: VERIFIED_FORTALEZA_CINEMAS,
    movies: planBMovies,
    worldMovies: worldNowPlaying,
  };
}
