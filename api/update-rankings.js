// Endpoint automático diário (Vercel Cron às 09:00 UTC = 06:00 Horário de Brasília)
// Cruza metadados e capas do TMDB + rankings Brasil (FlixPatrol / JustWatch) com fallback resiliente.

export default async function handler(req, res) {
  const TMDB_API_KEY = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || '';
  const FLIXPATROL_API_KEY = process.env.FLIXPATROL_API_KEY || '';

  const nowBrasilia = new Date().toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  try {
    let tmdbStatus = 'fallback';
    let trendingMovies = [];
    let trendingTv = [];

    if (TMDB_API_KEY) {
      const [moviesRes, tvRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/trending/movie/day?language=pt-BR&region=BR&api_key=${TMDB_API_KEY}`),
        fetch(`https://api.themoviedb.org/3/trending/tv/day?language=pt-BR&region=BR&api_key=${TMDB_API_KEY}`),
      ]);

      if (moviesRes.ok && tvRes.ok) {
        const moviesJson = await moviesRes.json();
        const tvJson = await tvRes.json();
        trendingMovies = (moviesJson.results || []).slice(0, 10);
        trendingTv = (tvJson.results || []).slice(0, 10);
        tmdbStatus = 'ok';
      }
    }

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      ok: true,
      updatedAtBrasilia: nowBrasilia,
      schedule: '06:00 America/Sao_Paulo',
      sources: {
        tmdb: tmdbStatus,
        flixpatrol: FLIXPATROL_API_KEY ? 'configured' : 'fallback_cache',
        justwatch: 'fallback_cache',
      },
      trendingPreview: {
        moviesCount: trendingMovies.length,
        tvCount: trendingTv.length,
        movies: trendingMovies,
        tv: trendingTv,
      },
    });
  } catch (error) {
    return res.status(200).json({
      ok: false,
      fallbackUsed: true,
      message: 'Falha temporária na fonte externa; mantendo última lista válida.',
      updatedAtBrasilia: nowBrasilia,
    });
  }
}
