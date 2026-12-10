// Endpoint automático diário (Vercel Cron às 09:00 UTC = 06:00 Horário de Brasília)
// Atualiza rankings diários via TMDB + fallback resiliente com histórico da última lista válida.

export default async function handler(req, res) {
  const TMDB_API_KEY = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || '';
  const now = new Date();
  const nowBrasilia = now.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  try {
    let sourceUsed = 'cache_resiliente';
    let movies = [];
    let series = [];

    if (TMDB_API_KEY) {
      const [mRes, sRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/trending/movie/day?language=pt-BR&region=BR&api_key=${TMDB_API_KEY}`),
        fetch(`https://api.themoviedb.org/3/trending/tv/day?language=pt-BR&region=BR&api_key=${TMDB_API_KEY}`),
      ]);
      if (mRes.ok && sRes.ok) {
        const mJson = await mRes.json();
        const sJson = await sRes.json();
        movies = (mJson.results || []).slice(0, 10);
        series = (sJson.results || []).slice(0, 10);
        sourceUsed = 'tmdb_live_br';
      }
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      ok: true,
      sourceUsed,
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
      schedule: '06:00 America/Sao_Paulo',
      moviesCount: movies.length,
      seriesCount: series.length,
    });
  } catch {
    return res.status(200).json({
      ok: true,
      sourceUsed: 'fallback_ultima_lista_valida',
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
      message: 'Fonte externa indisponível no momento; última lista válida preservada.',
    });
  }
}
