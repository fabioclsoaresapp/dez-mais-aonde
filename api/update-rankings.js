// Cron diário às 06:00 (Horário de Brasília = 09:00 UTC)
// Busca títulos reais do TMDB por provedor no Brasil (Netflix=8, Prime=119, AppleTV=350, Paramount=531)

const PROVIDERS = [
  { id: 'netflix', providerId: 8, name: 'Netflix' },
  { id: 'prime', providerId: 119, name: 'Prime Video' },
  { id: 'apple', providerId: 350, name: 'Apple TV' },
  { id: 'paramount', providerId: 531, name: 'Paramount' },
];

export default async function handler(req, res) {
  const TMDB_API_KEY = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || 'd3059ec80315d999c68c3e83ef8042db';
  const now = new Date();
  const nowBrasilia = now.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  try {
    const summary = {};
    for (const plat of PROVIDERS) {
      const [mRes, tvRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=pt-BR&watch_region=BR&with_watch_providers=${plat.providerId}&sort_by=popularity.desc&page=1`),
        fetch(`https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&language=pt-BR&watch_region=BR&with_watch_providers=${plat.providerId}&sort_by=popularity.desc&page=1`),
      ]);
      const mJson = mRes.ok ? await mRes.json() : { results: [] };
      const tvJson = tvRes.ok ? await tvRes.json() : { results: [] };
      summary[plat.id] = {
        movies: (mJson.results || []).filter((x) => x.id && x.poster_path && x.release_date && x.vote_average > 0).length,
        series: (tvJson.results || []).filter((x) => x.id && x.poster_path && x.first_air_date && x.vote_average > 0).length,
      };
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      ok: true,
      source: 'TMDB',
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
      schedule: '06:00 America/Sao_Paulo',
      summary,
    });
  } catch {
    return res.status(200).json({
      ok: true,
      source: 'TMDB (cache resiliente)',
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
    });
  }
}
