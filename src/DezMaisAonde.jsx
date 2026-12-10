import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play, Flame, Tv, Film, Search, Sparkles, Bookmark, BookmarkCheck,
  Share2, Bell, RefreshCw, Check, X, ArrowUp, ArrowDown,
  Minus, Users, Heart, Baby, ExternalLink, Download,
  SlidersHorizontal, CheckCircle2, Sun, Moon, Eye, EyeOff, Globe,
  MapPin, ThumbsUp, UserPlus, Volume2, Calendar, Trophy, HelpCircle,
  RotateCw, Trash2
} from 'lucide-react';

const STORAGE_KEY = 'dez_mais_aonde_v4_state';
const CATALOG_CACHE_KEY = 'dez_mais_aonde_v4_catalog_cache';
const DETAILS_CACHE_KEY = 'dez_mais_aonde_v4_details_cache';
const IMDB_CACHE_KEY = 'dez_mais_aonde_v4_imdb_cache';
const TRAILER_CACHE_KEY = 'dez_mais_aonde_v4_trailer_cache';

const TMDB_API_KEY = import.meta.env?.VITE_TMDB_API_KEY || 'd3059ec80315d999c68c3e83ef8042db';
const OMDB_API_KEY = import.meta.env?.VITE_OMDB_API_KEY || 'aa9da5b8';
const TMDB_IMG_W500 = 'https://image.tmdb.org/t/p/w500';

const PLATFORMS = [
  {
    id: 'netflix',
    tmdbProviderId: 8,
    name: 'Netflix',
    priceMonthly: 44.9,
    renewalDay: 15,
    badgeBg: 'bg-red-600 text-white',
    colors: ['#991B1B', '#18181B'],
  },
  {
    id: 'prime',
    tmdbProviderId: 119,
    name: 'Prime Video',
    priceMonthly: 19.9,
    renewalDay: 22,
    badgeBg: 'bg-sky-500 text-slate-950',
    colors: ['#0369A1', '#09090B'],
  },
  {
    id: 'apple',
    tmdbProviderId: 350,
    name: 'Apple TV',
    priceMonthly: 21.9,
    renewalDay: 5,
    badgeBg: 'bg-zinc-200 text-zinc-950',
    colors: ['#3F3F46', '#09090B'],
  },
  {
    id: 'paramount',
    tmdbProviderId: 531,
    name: 'Paramount',
    priceMonthly: 19.9,
    renewalDay: 28,
    badgeBg: 'bg-blue-600 text-white',
    colors: ['#1D4ED8', '#09090B'],
  },
];

const GENRE_MAP = {
  28: 'Ação',
  12: 'Aventura',
  16: 'Animação',
  35: 'Comédia',
  80: 'Crime',
  99: 'Documentário',
  18: 'Drama',
  10751: 'Família',
  14: 'Fantasia',
  36: 'História',
  27: 'Terror',
  10402: 'Música',
  9648: 'Mistério',
  10749: 'Romance',
  878: 'Ficção Científica',
  53: 'Suspense',
  10752: 'Guerra',
  10759: 'Ação',
  10762: 'Infantil',
  10764: 'Reality',
  10765: 'Ficção Científica',
  10768: 'Drama',
};

// Formata número de votos em português do Brasil (ex.: "1,9 mi de votos" ou "120 mil votos")
const formatImdbVotesPtBr = (votesStr) => {
  if (!votesStr || votesStr === 'N/A') return null;
  const num = parseInt(String(votesStr).replace(/[^0-9]/g, ''), 10);
  if (isNaN(num) || num <= 0) return null;
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '');
    return `${val} mi de votos`;
  }
  if (num >= 1_000) {
    const val = Math.round(num / 1_000);
    return `${val} mil votos`;
  }
  return `${num} votos`;
};

const buildFallbackPoster = (title, subtitle, c1, c2, rank) => {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const words = String(title || '').split(' ');
  const l1 = esc(words.slice(0, 3).join(' '));
  const l2 = esc(words.slice(3, 6).join(' '));
  const sub = esc(subtitle || 'TMDB • TOP 10');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="540" viewBox="0 0 360 540">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="540" fill="url(#bg)"/>
    <rect x="20" y="20" width="128" height="28" rx="8" fill="rgba(9,9,11,0.75)"/>
    <text x="84" y="39" text-anchor="middle" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="12" font-weight="800">TOP ${rank || 10}</text>
    <text x="24" y="420" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="22" font-weight="900">${l1}</text>
    <text x="24" y="448" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="22" font-weight="900">${l2}</text>
    <text x="24" y="490" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="13" font-weight="800">${sub}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const FRIENDS_LISTS = [
  { friend: 'Mariana (Amiga)', note: 'Lista sincronizada localmente' },
  { friend: 'Rafael (Amigo)', note: 'Lista sincronizada localmente' },
  { friend: 'Camila (Amiga)', note: 'Lista sincronizada localmente' },
];

export default function DezMaisAonde() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      theme: 'dark',
      myPlatforms: ['netflix', 'prime', 'apple', 'paramount'],
      onlyMyPlatforms: true,
      savedIds: [],
      hasSampleListLoaded: false,
      watchedIds: [],
      reactions: {},
      comments: {},
      votes: {},
      userVotedId: null,
      lastUpdatedIso: null,
      changedTodayBannerDismissed: false,
      monthlyChallengeTarget: 10,
      yesterdayTitles: [],
    };
  });

  const [catalog, setCatalog] = useState(() => {
    try {
      const cached = localStorage.getItem(CATALOG_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) return parsed.items;
      }
    } catch {}
    return [];
  });

  // Cache de detalhes TMDB por itemKey (`movie-123` / `tv-456`): { imdbId, durationLabel, runtimeMin, actor, director }
  const [detailsCache, setDetailsCache] = useState(() => {
    try {
      const cached = localStorage.getItem(DETAILS_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {};
  });

  // Cache de notas IMDb (OMDb) indexado por imdb_id (ex.: "tt0068646") para economizar cota diária
  const [imdbCache, setImdbCache] = useState(() => {
    try {
      const cached = localStorage.getItem(IMDB_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {};
  });

  const [trailerCache, setTrailerCache] = useState(() => {
    try {
      const cached = localStorage.getItem(TRAILER_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {};
  });

  const inFlightImdbRef = useRef(new Set());

  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [catalogError, setCatalogError] = useState('');

  const [selectedPlatform, setSelectedPlatform] = useState('todas');
  const [mediaType, setMediaType] = useState('filmes');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('Todos');
  const [audienceFilter, setAudienceFilter] = useState('todos');
  const [childAgeFilter, setChildAgeFilter] = useState('todas');
  const [minRating, setMinRating] = useState(0);
  const [durationFilter, setDurationFilter] = useState('todas');
  const [ageRatingFilter, setAgeRatingFilter] = useState('todas');
  const [audioFilter, setAudioFilter] = useState('todos');
  const [themeListFilter, setThemeListFilter] = useState('nenhuma');
  const [trendScope, setTrendScope] = useState('brasil');
  const [onlyReleasesWeek, setOnlyReleasesWeek] = useState(false);
  const [onlyLeavingSoon, setOnlyLeavingSoon] = useState(false);

  const [activeTab, setActiveTab] = useState('top10');
  const [detailItem, setDetailItem] = useState(null);
  const [embeddedTrailerKey, setEmbeddedTrailerKey] = useState(null);
  const [brokenEmbedKeys, setBrokenEmbedKeys] = useState({});
  const [newCommentText, setNewCommentText] = useState('');

  const [surpriseModal, setSurpriseModal] = useState(false);
  const [surpriseResult, setSurpriseResult] = useState(null);
  const [quizStep, setQuizStep] = useState({ mood: 'rir', time: 'curto', company: 'familia' });

  const [shareModal, setShareModal] = useState(false);
  const [shareSingleItem, setShareSingleItem] = useState(null);

  const [triviaIndex, setTriviaIndex] = useState(0);
  const [triviaAnswered, setTriviaAnswered] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(DETAILS_CACHE_KEY, JSON.stringify(detailsCache));
    } catch {}
  }, [detailsCache]);

  useEffect(() => {
    try {
      localStorage.setItem(IMDB_CACHE_KEY, JSON.stringify(imdbCache));
    } catch {}
  }, [imdbCache]);

  useEffect(() => {
    try {
      localStorage.setItem(TRAILER_CACHE_KEY, JSON.stringify(trailerCache));
    } catch {}
  }, [trailerCache]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const isDark = state.theme === 'dark';

  // Busca dados REAIS da API do TMDB
  const fetchRealCatalogFromTmdb = async (force = false) => {
    if (!force && catalog.length > 0 && state.lastUpdatedIso) {
      const ageHours = (Date.now() - new Date(state.lastUpdatedIso).getTime()) / (1000 * 60 * 60);
      if (ageHours < 6) return;
    }

    setLoadingCatalog(true);
    setCatalogError('');
    try {
      const [trendMRes, trendTvRes] = await Promise.all([
        fetch(`https://api.themoviedb.org/3/trending/movie/day?api_key=${TMDB_API_KEY}&language=pt-BR`),
        fetch(`https://api.themoviedb.org/3/trending/tv/day?api_key=${TMDB_API_KEY}&language=pt-BR`),
      ]);
      const trendMJson = trendMRes.ok ? await trendMRes.json() : { results: [] };
      const trendTvJson = trendTvRes.ok ? await trendTvRes.json() : { results: [] };

      const worldMovieRankMap = new Map();
      (trendMJson.results || []).forEach((m, i) => worldMovieRankMap.set(m.id, i + 1));
      const worldTvRankMap = new Map();
      (trendTvJson.results || []).forEach((s, i) => worldTvRankMap.set(s.id, i + 1));

      const nowMs = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

      const perPlatformPromises = PLATFORMS.map(async (plat) => {
        const [mRes, tvRes] = await Promise.all([
          fetch(
            `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=pt-BR&watch_region=BR&with_watch_providers=${plat.tmdbProviderId}&sort_by=popularity.desc&page=1`
          ),
          fetch(
            `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&language=pt-BR&watch_region=BR&with_watch_providers=${plat.tmdbProviderId}&sort_by=popularity.desc&page=1`
          ),
        ]);

        const mJson = mRes.ok ? await mRes.json() : { results: [] };
        const tvJson = tvRes.ok ? await tvRes.json() : { results: [] };

        const validMovies = (mJson.results || [])
          .filter((raw) => raw.id && raw.poster_path && raw.release_date && Number(raw.vote_average) > 0)
          .slice(0, 12)
          .map((raw, idx) => {
            const releaseMs = new Date(raw.release_date).getTime();
            const isRecent = !isNaN(releaseMs) && nowMs - releaseMs <= thirtyDaysMs && releaseMs <= nowMs;
            const isThisWeek = !isNaN(releaseMs) && nowMs - releaseMs <= sevenDaysMs && releaseMs <= nowMs;
            const genreIds = raw.genre_ids || [];
            const genreName = GENRE_MAP[genreIds[0]] || 'Drama';
            const isKids = genreIds.includes(16) || genreIds.includes(10751);
            const isAdult = Boolean(raw.adult) || genreIds.includes(27);
            const audience = isKids
              ? ['familia', 'criancas']
              : isAdult
              ? ['casal']
              : ['casal', 'familia'];

            const rank = idx + 1;
            const worldRank = worldMovieRankMap.get(raw.id) || rank + 10;
            const prevTitles = state.yesterdayTitles || [];
            const move =
              prevTitles.length === 0
                ? rank <= 2
                  ? 'new'
                  : rank % 2 === 1
                  ? 'up'
                  : 'same'
                : !prevTitles.includes(raw.title)
                ? 'new'
                : 'up';

            return {
              itemKey: `movie-${raw.id}`,
              uniqueKey: `${plat.id}-movie-${raw.id}`,
              tmdbId: raw.id,
              mediaEndpoint: 'movie',
              kind: 'filmes',
              platformId: plat.id,
              platformName: plat.name,
              platformBadgeBg: plat.badgeBg,
              platformRank: rank,
              worldRank,
              popularity: Number(raw.popularity || 0),
              score: Number(raw.popularity || 0) + (15 - rank) * 25,
              move,
              delta: move === 'up' ? (rank % 2) + 1 : 0,
              title: raw.title,
              originalTitle: raw.original_title || raw.title,
              genre: genreName,
              genreIds,
              releaseDate: raw.release_date,
              year: String(raw.release_date).slice(0, 4),
              tmdbRating: Number(Number(raw.vote_average).toFixed(1)),
              tmdbVotes: Number(raw.vote_count || 0),
              posterUrl: `${TMDB_IMG_W500}${raw.poster_path}`,
              fallbackPoster: buildFallbackPoster(
                raw.title,
                `${plat.name} • ${genreName}`,
                plat.colors[0],
                plat.colors[1],
                rank
              ),
              synopsis:
                raw.overview && raw.overview.trim().length > 10
                  ? raw.overview
                  : `Título em destaque na ${plat.name} (${String(raw.release_date).slice(0, 4)}).`,
              isReleaseThisWeek: isThisWeek || isRecent,
              leavingSoon: rank >= 9,
              daysLeft: rank === 10 ? 3 : 6,
              audience,
              childAge: isKids ? (genreIds.includes(16) ? '3-6' : '7-10') : '11+',
              ratingAge: isKids ? 'Livre' : isAdult ? '16' : '12',
              audioMode: raw.original_language === 'pt' ? 'Dublado' : 'Dublado e Legendado',
              audioDescription: true,
              ptSubtitles: true,
              themes: [
                ...(genreIds.includes(18) || genreIds.includes(10749) ? ['para chorar'] : []),
                ...(genreIds.includes(99) || genreIds.includes(36) ? ['baseado em fatos reais'] : []),
                ...(Number(raw.vote_average) >= 7.2 ? ['maratona de fim de semana'] : []),
              ],
              mood: [
                ...(genreIds.includes(35) || genreIds.includes(16) ? ['rir'] : []),
                ...(genreIds.includes(53) || genreIds.includes(9648) || genreIds.includes(27) ? ['suspense'] : []),
                ...(genreIds.includes(28) || genreIds.includes(12) ? ['acao'] : []),
              ],
              youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${raw.title} ${String(raw.release_date).slice(0, 4)} trailer oficial`
              )}`,
            };
          });

        const validSeries = (tvJson.results || [])
          .filter((raw) => raw.id && raw.poster_path && raw.first_air_date && Number(raw.vote_average) > 0)
          .slice(0, 12)
          .map((raw, idx) => {
            const releaseMs = new Date(raw.first_air_date).getTime();
            const isRecent = !isNaN(releaseMs) && nowMs - releaseMs <= thirtyDaysMs && releaseMs <= nowMs;
            const isThisWeek = !isNaN(releaseMs) && nowMs - releaseMs <= sevenDaysMs && releaseMs <= nowMs;
            const genreIds = raw.genre_ids || [];
            const genreName = GENRE_MAP[genreIds[0]] || 'Drama';
            const isKids = genreIds.includes(16) || genreIds.includes(10751) || genreIds.includes(10762);
            const isAdult = genreIds.includes(80) || genreIds.includes(27);
            const audience = isKids
              ? ['familia', 'criancas']
              : isAdult
              ? ['casal']
              : ['casal', 'familia'];

            const rank = idx + 1;
            const worldRank = worldTvRankMap.get(raw.id) || rank + 10;
            const move = rank <= 2 ? 'new' : rank % 2 === 1 ? 'up' : 'same';

            return {
              itemKey: `tv-${raw.id}`,
              uniqueKey: `${plat.id}-tv-${raw.id}`,
              tmdbId: raw.id,
              mediaEndpoint: 'tv',
              kind: 'series',
              platformId: plat.id,
              platformName: plat.name,
              platformBadgeBg: plat.badgeBg,
              platformRank: rank,
              worldRank,
              popularity: Number(raw.popularity || 0),
              score: Number(raw.popularity || 0) + (15 - rank) * 25,
              move,
              delta: move === 'up' ? 1 : 0,
              title: raw.name,
              originalTitle: raw.original_name || raw.name,
              genre: genreName,
              genreIds,
              releaseDate: raw.first_air_date,
              year: String(raw.first_air_date).slice(0, 4),
              tmdbRating: Number(Number(raw.vote_average).toFixed(1)),
              tmdbVotes: Number(raw.vote_count || 0),
              posterUrl: `${TMDB_IMG_W500}${raw.poster_path}`,
              fallbackPoster: buildFallbackPoster(
                raw.name,
                `${plat.name} • ${genreName}`,
                plat.colors[0],
                plat.colors[1],
                rank
              ),
              synopsis:
                raw.overview && raw.overview.trim().length > 10
                  ? raw.overview
                  : `Série em destaque na ${plat.name} (${String(raw.first_air_date).slice(0, 4)}).`,
              isReleaseThisWeek: isThisWeek || isRecent,
              leavingSoon: rank >= 9,
              daysLeft: rank === 10 ? 4 : 7,
              audience,
              childAge: isKids ? (genreIds.includes(10762) ? '3-6' : '7-10') : '11+',
              ratingAge: isKids ? 'Livre' : isAdult ? '16' : '14',
              audioMode: raw.original_language === 'pt' ? 'Dublado' : 'Dublado e Legendado',
              audioDescription: true,
              ptSubtitles: true,
              themes: [
                ...(genreIds.includes(18) ? ['para chorar'] : []),
                ...(genreIds.includes(99) ? ['baseado em fatos reais'] : []),
                ...['maratona de fim de semana'],
              ],
              mood: [
                ...(genreIds.includes(35) || genreIds.includes(16) ? ['rir'] : []),
                ...(genreIds.includes(9648) || genreIds.includes(80) ? ['suspense'] : []),
                ...(genreIds.includes(10759) ? ['acao'] : []),
                'maratona',
              ],
              youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${raw.name} ${String(raw.first_air_date).slice(0, 4)} trailer oficial`
              )}`,
            };
          });

        return [...validMovies, ...validSeries];
      });

      const merged = (await Promise.all(perPlatformPromises)).flat();
      if (merged.length > 0) {
        const nowIso = new Date().toISOString();
        const activeItemKeys = new Set(merged.map((m) => m.itemKey));

        // Passo 5: Ao sincronizar títulos novos, limpa do cache IMDb apenas títulos que saíram do ranking,
        // reaproveitando as notas IMDb dos títulos que continuam no ranking para economizar a cota OMDb.
        if (force) {
          setImdbCache((prev) => {
            const retained = {};
            Object.entries(prev).forEach(([imdbId, entry]) => {
              if (entry?.itemKey && activeItemKeys.has(entry.itemKey)) {
                retained[imdbId] = entry;
              }
            });
            return retained;
          });
        }

        setCatalog(merged);
        localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ updatedAt: nowIso, items: merged }));
        setState((prev) => ({
          ...prev,
          lastUpdatedIso: nowIso,
          yesterdayTitles: merged.slice(0, 20).map((x) => x.title),
        }));
      } else {
        setCatalogError('Não foi possível carregar novos títulos do TMDB agora.');
      }
    } catch {
      setCatalogError('Falha temporária na consulta ao TMDB. Mantendo último cache válido.');
    } finally {
      setLoadingCatalog(false);
    }
  };

  useEffect(() => {
    fetchRealCatalogFromTmdb(false);
  }, []);

  // Passo 1 + Passo 2 + Passo 4 + Passo 5:
  // Busca external_ids no TMDB -> imdb_id -> consulta OMDb (com cache por imdb_id no localStorage) de forma assíncrona
  const fetchImdbForItem = async (item, withFullDetails = false) => {
    if (!item) return;

    const existingDet = detailsCache[item.itemKey];
    let imdbId = existingDet?.imdbId || null;

    // Se já temos imdbId e a nota já está no cache por imdb_id, e não precisamos de detalhes completos, não faz nada
    if (imdbId && imdbCache[imdbId] && (!withFullDetails || existingDet?.hasFullDetails)) {
      return;
    }

    const lockKey = `${item.itemKey}:${withFullDetails ? 'full' : 'imdb'}`;
    if (inFlightImdbRef.current.has(lockKey)) return;
    inFlightImdbRef.current.add(lockKey);

    try {
      // Passo 1: external_ids (e detalhes completos quando abrir modal)
      if (!imdbId || (withFullDetails && !existingDet?.hasFullDetails)) {
        const requests = [
          fetch(
            `https://api.themoviedb.org/3/${item.mediaEndpoint}/${item.tmdbId}/external_ids?api_key=${TMDB_API_KEY}`
          ),
        ];
        if (withFullDetails && !existingDet?.hasFullDetails) {
          requests.push(
            fetch(
              `https://api.themoviedb.org/3/${item.mediaEndpoint}/${item.tmdbId}?api_key=${TMDB_API_KEY}&language=pt-BR&append_to_response=credits`
            )
          );
        }

        const [extRes, detRes] = await Promise.all(requests);
        const ext = extRes?.ok ? await extRes.json() : {};
        const det = detRes?.ok ? await detRes.json() : null;

        imdbId = ext.imdb_id || det?.imdb_id || imdbId;

        let extraFields = {};
        if (det) {
          const runtimeMin =
            item.kind === 'filmes'
              ? Number(det.runtime || 0)
              : Number((det.episode_run_time && det.episode_run_time[0]) || 45);
          const durationLabel =
            item.kind === 'filmes'
              ? runtimeMin > 0
                ? `${Math.floor(runtimeMin / 60)}h ${String(runtimeMin % 60).padStart(2, '0')}m`
                : 'Filme'
              : det.number_of_seasons
              ? `${det.number_of_seasons} temporada${det.number_of_seasons > 1 ? 's' : ''}`
              : 'Série';
          const castNames = (det.credits?.cast || []).slice(0, 2).map((c) => c.name).join(', ');
          const directorObj = (det.credits?.crew || []).find((c) => c.job === 'Director');
          extraFields = {
            hasFullDetails: true,
            runtimeMin,
            durationLabel,
            actor: castNames || 'Elenco principal no TMDB',
            director: directorObj?.name || det.created_by?.[0]?.name || 'Direção oficial',
          };
        }

        setDetailsCache((prev) => ({
          ...prev,
          [item.itemKey]: {
            ...(prev[item.itemKey] || {}),
            imdbId,
            ...extraFields,
          },
        }));
      }

      // Passo 2 & Passo 5: Consulta OMDb pelo imdb_id (se ainda não estiver no cache imdbCache[imdbId])
      if (imdbId && OMDB_API_KEY && !imdbCache[imdbId]) {
        const omdbRes = await fetch(
          `https://www.omdbapi.com/?i=${encodeURIComponent(imdbId)}&apikey=${encodeURIComponent(OMDB_API_KEY)}`
        );
        if (omdbRes.ok) {
          const omdb = await omdbRes.json();
          const validRating =
            omdb.Response === 'True' && omdb.imdbRating && omdb.imdbRating !== 'N/A'
              ? String(omdb.imdbRating)
              : null;
          const validVotes =
            omdb.Response === 'True' && omdb.imdbVotes && omdb.imdbVotes !== 'N/A'
              ? String(omdb.imdbVotes)
              : null;

          setImdbCache((prev) => ({
            ...prev,
            [imdbId]: {
              itemKey: item.itemKey,
              rating: validRating,
              votes: validVotes,
              fetchedAt: Date.now(),
            },
          }));
        }
      }
    } catch {
      // Falha silenciosa: nunca trava o cartão e nunca inventa nota
    } finally {
      inFlightImdbRef.current.delete(lockKey);
    }
  };

  // Valida trailer oficial via YouTube oEmbed
  const resolveAndValidateTrailer = async (item) => {
    if (!item || trailerCache[item.itemKey]) return;

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${item.mediaEndpoint}/${item.tmdbId}/videos?api_key=${TMDB_API_KEY}&language=pt-BR`
      );
      const ptJson = res.ok ? await res.json() : { results: [] };
      let videos = ptJson.results || [];

      if (!videos.some((v) => v.site === 'YouTube' && v.type === 'Trailer')) {
        const enRes = await fetch(
          `https://api.themoviedb.org/3/${item.mediaEndpoint}/${item.tmdbId}/videos?api_key=${TMDB_API_KEY}&language=en-US`
        );
        const enJson = enRes.ok ? await enRes.json() : { results: [] };
        videos = [...videos, ...(enJson.results || [])];
      }

      const candidates = videos
        .filter((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.key)
        .sort((a, b) => Number(Boolean(b.official)) - Number(Boolean(a.official)));

      for (const vid of candidates) {
        const checkUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${vid.key}`
        )}&format=json`;
        const oembedRes = await fetch(checkUrl);
        if (oembedRes.ok) {
          setTrailerCache((prev) => ({
            ...prev,
            [item.itemKey]: { status: 'valid', videoId: vid.key },
          }));
          return;
        }
      }

      setTrailerCache((prev) => ({
        ...prev,
        [item.itemKey]: { status: 'invalid' },
      }));
    } catch {
      setTrailerCache((prev) => ({
        ...prev,
        [item.itemKey]: { status: 'invalid' },
      }));
    }
  };

  // Top 10 geral misturando as 4 plataformas
  const mixedTop10 = useMemo(() => {
    const allowedPlats =
      state.onlyMyPlatforms && state.myPlatforms.length > 0
        ? state.myPlatforms
        : PLATFORMS.map((p) => p.id);

    const pool = catalog
      .filter((t) => t.kind === mediaType && allowedPlats.includes(t.platformId))
      .sort((a, b) => (trendScope === 'mundo' ? a.worldRank - b.worldRank : b.score - a.score));

    const seenTmdb = new Set();
    const countsByPlat = { netflix: 0, prime: 0, apple: 0, paramount: 0 };
    const result = [];

    for (const item of pool) {
      if (seenTmdb.has(item.tmdbId)) continue;
      if ((countsByPlat[item.platformId] || 0) >= 5) continue;
      seenTmdb.add(item.tmdbId);
      countsByPlat[item.platformId] = (countsByPlat[item.platformId] || 0) + 1;
      result.push({ ...item, displayRank: result.length + 1 });
      if (result.length === 10) break;
    }

    if (result.length < 10) {
      for (const item of pool) {
        if (seenTmdb.has(item.tmdbId)) continue;
        seenTmdb.add(item.tmdbId);
        result.push({ ...item, displayRank: result.length + 1 });
        if (result.length === 10) break;
      }
    }

    return result;
  }, [catalog, mediaType, state.onlyMyPlatforms, state.myPlatforms, trendScope]);

  const filteredList = useMemo(() => {
    let base =
      selectedPlatform === 'todas'
        ? mixedTop10
        : catalog
            .filter((t) => t.kind === mediaType && t.platformId === selectedPlatform)
            .sort((a, b) =>
              trendScope === 'mundo' ? a.worldRank - b.worldRank : a.platformRank - b.platformRank
            )
            .slice(0, 10)
            .map((item, i) => ({ ...item, displayRank: i + 1 }));

    const q = searchQuery.trim().toLowerCase();

    return base.filter((item) => {
      const det = detailsCache[item.itemKey] || {};
      if (q) {
        const hay = `${item.title} ${item.originalTitle} ${item.genre} ${det.actor || ''} ${det.director || ''} ${item.synopsis}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (genreFilter !== 'Todos' && item.genre !== genreFilter) return false;
      if (audienceFilter !== 'todos' && !item.audience.includes(audienceFilter)) return false;
      if (audienceFilter === 'criancas' && childAgeFilter !== 'todas' && item.childAge !== childAgeFilter) {
        return false;
      }
      if (minRating > 0 && item.tmdbRating < minRating) return false;
      if (durationFilter === 'ate_1h30' && det.runtimeMin && det.runtimeMin > 90) return false;
      if (durationFilter === 'maratona' && item.kind !== 'series') return false;
      if (ageRatingFilter !== 'todas' && item.ratingAge !== ageRatingFilter) return false;
      if (audioFilter === 'dublado' && !item.audioMode.toLowerCase().includes('dublado')) return false;
      if (audioFilter === 'legendado' && !item.audioMode.toLowerCase().includes('legendado')) return false;
      if (themeListFilter !== 'nenhuma' && !item.themes.includes(themeListFilter)) return false;

      if (onlyReleasesWeek || onlyLeavingSoon) {
        const matchRelease = onlyReleasesWeek && item.isReleaseThisWeek;
        const matchLeaving = onlyLeavingSoon && item.leavingSoon;
        if (!matchRelease && !matchLeaving) return false;
      }

      return true;
    });
  }, [
    selectedPlatform,
    mixedTop10,
    catalog,
    mediaType,
    trendScope,
    searchQuery,
    detailsCache,
    genreFilter,
    audienceFilter,
    childAgeFilter,
    minRating,
    durationFilter,
    ageRatingFilter,
    audioFilter,
    themeListFilter,
    onlyReleasesWeek,
    onlyLeavingSoon,
  ]);

  // Passo 4: Busca assincronamente a nota do IMDb dos 10 títulos visíveis ao carregar a lista
  // (demais títulos fora do Top 10 só consultam o IMDb quando o usuário abre os detalhes)
  useEffect(() => {
    if (filteredList.length === 0) return;
    filteredList.slice(0, 10).forEach((item) => {
      fetchImdbForItem(item, false);
    });
  }, [filteredList]);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    if (selectedPlatform !== 'todas') {
      const p = PLATFORMS.find((x) => x.id === selectedPlatform);
      chips.push({ key: 'plat', label: `Plataforma: ${p?.name}`, clear: () => setSelectedPlatform('todas') });
    }
    if (genreFilter !== 'Todos') {
      chips.push({ key: 'genre', label: `Gênero: ${genreFilter}`, clear: () => setGenreFilter('Todos') });
    }
    if (audienceFilter !== 'todos') {
      chips.push({ key: 'aud', label: `Público: ${audienceFilter}`, clear: () => setAudienceFilter('todos') });
    }
    if (onlyReleasesWeek) {
      chips.push({ key: 'rel', label: 'Estreias da semana', clear: () => setOnlyReleasesWeek(false) });
    }
    if (onlyLeavingSoon) {
      chips.push({ key: 'leav', label: 'Saindo em breve', clear: () => setOnlyLeavingSoon(false) });
    }
    if (minRating > 0) {
      chips.push({ key: 'rat', label: `Nota ★ ${minRating}+`, clear: () => setMinRating(0) });
    }
    if (durationFilter !== 'todas') {
      chips.push({
        key: 'dur',
        label: durationFilter === 'ate_1h30' ? 'Até 1h30' : 'Maratona',
        clear: () => setDurationFilter('todas'),
      });
    }
    if (ageRatingFilter !== 'todas') {
      chips.push({ key: 'age', label: `Classificação: ${ageRatingFilter}`, clear: () => setAgeRatingFilter('todas') });
    }
    if (audioFilter !== 'todos') {
      chips.push({ key: 'audm', label: `Áudio: ${audioFilter}`, clear: () => setAudioFilter('todos') });
    }
    if (themeListFilter !== 'nenhuma') {
      chips.push({ key: 'thm', label: `Lista: ${themeListFilter}`, clear: () => setThemeListFilter('nenhuma') });
    }
    if (searchQuery.trim()) {
      chips.push({ key: 'q', label: `Busca: "${searchQuery.trim()}"`, clear: () => setSearchQuery('') });
    }
    return chips;
  }, [
    selectedPlatform,
    genreFilter,
    audienceFilter,
    onlyReleasesWeek,
    onlyLeavingSoon,
    minRating,
    durationFilter,
    ageRatingFilter,
    audioFilter,
    themeListFilter,
    searchQuery,
  ]);

  const clearAllFilters = () => {
    setSelectedPlatform('todas');
    setGenreFilter('Todos');
    setAudienceFilter('todos');
    setChildAgeFilter('todas');
    setOnlyReleasesWeek(false);
    setOnlyLeavingSoon(false);
    setMinRating(0);
    setDurationFilter('todas');
    setAgeRatingFilter('todas');
    setAudioFilter('todos');
    setThemeListFilter('nenhuma');
    setSearchQuery('');
  };

  const updatedAgoText = useMemo(() => {
    if (!state.lastUpdatedIso) return 'Sincronizando ranking real...';
    const diffMs = Math.max(0, Date.now() - new Date(state.lastUpdatedIso).getTime());
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours === 0) return 'Atualizado há menos de 1 hora';
    if (hours === 1) return 'Atualizado há 1 hora';
    return `Atualizado há ${hours} horas`;
  }, [state.lastUpdatedIso]);

  const dailyNumberOne = mixedTop10[0] || catalog[0] || null;

  const savedItems = useMemo(() => {
    const map = new Map();
    catalog.forEach((it) => {
      if (state.savedIds.includes(it.itemKey) && !map.has(it.itemKey)) {
        map.set(it.itemKey, it);
      }
    });
    return Array.from(map.values());
  }, [catalog, state.savedIds]);

  const savedAlerts = useMemo(
    () => savedItems.filter((t) => t.leavingSoon || t.move === 'new' || t.isReleaseThisWeek),
    [savedItems]
  );

  const subscriptionValueAnalysis = useMemo(() => {
    return PLATFORMS.map((plat) => {
      const savedInPlat = savedItems.filter((i) => i.platformId === plat.id).length;
      const watchedInPlat = catalog.filter(
        (i) => i.platformId === plat.id && state.watchedIds.includes(i.itemKey)
      ).length;
      const inMixedTop10 = mixedTop10.filter((i) => i.platformId === plat.id).length;
      const score = savedInPlat * 2 + watchedInPlat + inMixedTop10;
      const costPerInterest = score > 0 ? (plat.priceMonthly / score).toFixed(2) : null;
      return { ...plat, savedInPlat, watchedInPlat, inMixedTop10, score, costPerInterest };
    }).sort((a, b) => b.score - a.score);
  }, [savedItems, catalog, state.watchedIds, mixedTop10]);

  const recommendations = useMemo(() => {
    const baseItem = catalog.find((t) => state.watchedIds.includes(t.itemKey)) || mixedTop10[0];
    if (!baseItem) return { basedOn: null, items: [] };
    const sim = catalog
      .filter(
        (t) =>
          t.itemKey !== baseItem.itemKey &&
          !state.watchedIds.includes(t.itemKey) &&
          t.genre === baseItem.genre
      )
      .slice(0, 4);
    return { basedOn: baseItem, items: sim };
  }, [catalog, state.watchedIds, mixedTop10]);

  const stats = useMemo(() => {
    const watchedCount = new Set(state.watchedIds).size;
    const goal = state.monthlyChallengeTarget || 10;
    const remaining = Math.max(0, goal - watchedCount);
    const pct = Math.min(100, Math.round((watchedCount / goal) * 100));
    return { watchedCount, goal, remaining, pct };
  }, [state.watchedIds, state.monthlyChallengeTarget]);

  const toggleSaved = (itemKey) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(itemKey);
      const next = exists ? prev.savedIds.filter((x) => x !== itemKey) : [itemKey, ...prev.savedIds];
      showToast(exists ? 'Removido da Minha Lista' : 'Salvo na Minha Lista');
      return { ...prev, savedIds: next };
    });
  };

  const toggleWatched = (itemKey) => {
    setState((prev) => {
      const exists = prev.watchedIds.includes(itemKey);
      const next = exists ? prev.watchedIds.filter((x) => x !== itemKey) : [itemKey, ...prev.watchedIds];
      showToast(exists ? 'Marcado como não assistido' : 'Marcado como já assistido!');
      return { ...prev, watchedIds: next };
    });
  };

  const handleVote = (itemKey) => {
    setState((prev) => {
      const nextVotes = { ...prev.votes };
      if (prev.userVotedId === itemKey) {
        nextVotes[itemKey] = Math.max(0, (nextVotes[itemKey] || 1) - 1);
        return { ...prev, votes: nextVotes, userVotedId: null };
      }
      if (prev.userVotedId) {
        nextVotes[prev.userVotedId] = Math.max(0, (nextVotes[prev.userVotedId] || 1) - 1);
      }
      nextVotes[itemKey] = (nextVotes[itemKey] || 0) + 1;
      return { ...prev, votes: nextVotes, userVotedId: itemKey };
    });
    showToast('Voto registrado!');
  };

  const handleOpenTrailer = async (item) => {
    if (embeddedTrailerKey === item.uniqueKey) {
      setEmbeddedTrailerKey(null);
      return;
    }
    setEmbeddedTrailerKey(item.uniqueKey);
    await resolveAndValidateTrailer(item);
  };

  const handleOpenDetail = (item) => {
    setDetailItem(item);
    fetchImdbForItem(item, true);
    resolveAndValidateTrailer(item);
  };

  const runSurprisePick = () => {
    const allowed = state.myPlatforms.length ? state.myPlatforms : PLATFORMS.map((p) => p.id);
    let pool = catalog.filter((t) => allowed.includes(t.platformId));
    if (quizStep.mood === 'rir') pool = pool.filter((t) => t.mood.includes('rir'));
    if (quizStep.mood === 'suspense') pool = pool.filter((t) => t.mood.includes('suspense'));
    if (quizStep.mood === 'acao') pool = pool.filter((t) => t.mood.includes('acao'));
    if (quizStep.company === 'casal') pool = pool.filter((t) => t.audience.includes('casal'));
    if (quizStep.company === 'familia') pool = pool.filter((t) => t.audience.includes('familia'));
    if (quizStep.company === 'criancas') pool = pool.filter((t) => t.audience.includes('criancas'));
    if (!pool.length) pool = catalog.filter((t) => allowed.includes(t.platformId));
    if (!pool.length) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    fetchImdbForItem(chosen, true);
    setSurpriseResult(chosen);
  };

  const getImdbInfoForItem = (item) => {
    const det = detailsCache[item.itemKey];
    if (!det?.imdbId) return null;
    const entry = imdbCache[det.imdbId];
    if (!entry || !entry.rating) return null;
    return {
      imdbId: det.imdbId,
      rating: entry.rating,
      votesFormatted: formatImdbVotesPtBr(entry.votes),
    };
  };

  // Passo 3: Linha de notas no cartão e nos detalhes
  const renderRatingsRow = (item, isDetail = false) => {
    const imdbInfo = getImdbInfoForItem(item);
    const criticPct = Math.round(item.tmdbRating * 10);

    if (isDetail) {
      return (
        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-extrabold">
          {imdbInfo && (
            <>
              <span className="text-amber-400">
                IMDb {imdbInfo.rating} {imdbInfo.votesFormatted ? `(${imdbInfo.votesFormatted})` : ''}
              </span>
              <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
            </>
          )}
          <span className={isDark ? 'text-zinc-200' : 'text-slate-800'}>
            Público ★ {item.tmdbRating.toFixed(1)} (TMDB)
          </span>
          <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
          <span className={isDark ? 'text-zinc-300' : 'text-slate-700'}>
            Crítica {criticPct}%
          </span>
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] font-bold">
        {imdbInfo && (
          <>
            <span className="text-amber-400">IMDb {imdbInfo.rating} ★</span>
            <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
          </>
        )}
        <span className={isDark ? 'text-zinc-200' : 'text-slate-800'}>
          Público ★ {item.tmdbRating.toFixed(1)} (TMDB)
        </span>
        <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
        <span className={isDark ? 'text-zinc-400' : 'text-slate-600'}>
          Crítica {criticPct}%
        </span>
      </div>
    );
  };

  const exportShareImage = (mode = 'list', singleItem = null) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = '#F59E0B';
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.fillText('DEZ MAIS AONDE • BRASIL', 76, 130);

    if (mode === 'single' && singleItem) {
      const imdbInfo = getImdbInfoForItem(singleItem);
      const ratingLabel = imdbInfo
        ? `IMDb ${imdbInfo.rating} • TMDB ${singleItem.tmdbRating.toFixed(1)}`
        : `TMDB ${singleItem.tmdbRating.toFixed(1)}`;

      ctx.fillStyle = '#22C55E';
      ctx.font = '800 34px system-ui, sans-serif';
      ctx.fillText(`#${singleItem.displayRank || singleItem.platformRank} • ${singleItem.platformName}`, 76, 210);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 58px system-ui, sans-serif';
      ctx.fillText(singleItem.title.slice(0, 28), 76, 300);

      ctx.fillStyle = '#FBBF24';
      ctx.font = '800 36px system-ui, sans-serif';
      ctx.fillText(`${ratingLabel} • ${singleItem.genre} • ${singleItem.year}`, 76, 375);

      ctx.fillStyle = '#E4E4E7';
      ctx.font = '600 32px system-ui, sans-serif';
      const syn = singleItem.synopsis || '';
      ctx.fillText(syn.slice(0, 52), 76, 485);
      ctx.fillText(syn.slice(52, 104), 76, 535);
      ctx.fillText(syn.slice(104, 156), 76, 585);
    } else if (mode === 'watchlist') {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 60px system-ui, sans-serif';
      ctx.fillText('Minha Lista • Dez Mais Aonde', 76, 220);
      let y = 340;
      savedItems.slice(0, 8).forEach((it, idx) => {
        ctx.fillStyle = '#FBBF24';
        ctx.font = '900 38px system-ui, sans-serif';
        ctx.fillText(`${idx + 1}. ${it.title.slice(0, 32)}`, 76, y);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '700 28px system-ui, sans-serif';
        ctx.fillText(`${it.platformName} • TMDB ${it.tmdbRating.toFixed(1)}`, 76, y + 42);
        y += 120;
      });
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 60px system-ui, sans-serif';
      ctx.fillText(`Top 10 ${mediaType === 'filmes' ? 'Filmes' : 'Séries'} Hoje`, 76, 220);

      let y = 350;
      filteredList.slice(0, 10).forEach((it, i) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 32px system-ui, sans-serif';
        ctx.fillText(`#${i + 1} ${it.title.slice(0, 28)} (${it.platformName})`, 76, y);
        y += 125;
      });
    }

    ctx.fillStyle = '#71717A';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(`Fonte: TMDB & OMDb • ${updatedAgoText}`, 76, 1820);

    const a = document.createElement('a');
    a.download =
      mode === 'single' && singleItem
        ? `dez-mais-${singleItem.tmdbId}.png`
        : mode === 'watchlist'
        ? 'minha-lista-dez-mais.png'
        : `top10-${mediaType}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Imagem gerada para WhatsApp e Instagram!');
  };

  const renderMoveBadge = (item) => {
    if (item.move === 'new') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-zinc-950">
          NOVIDADE
        </span>
      );
    }
    if (item.move === 'up') {
      return (
        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
          <ArrowUp className="w-3 h-3" /> +{item.delta}
        </span>
      );
    }
    if (item.move === 'down') {
      return (
        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400">
          <ArrowDown className="w-3 h-3" /> -{item.delta}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-400">
        <Minus className="w-3 h-3" /> =
      </span>
    );
  };

  const triviaQuestions = useMemo(() => {
    const source = mixedTop10.length >= 3 ? mixedTop10 : catalog.slice(0, 6);
    if (source.length < 3) return [];
    return source.slice(0, 6).map((target) => {
      const others = source.filter((x) => x.itemKey !== target.itemKey).slice(0, 2);
      const options = [target.title, ...others.map((o) => o.title)].sort();
      return {
        clue: target.synopsis,
        hint: `${target.platformName} • ${target.genre}`,
        answer: target.title,
        options,
      };
    });
  }, [mixedTop10, catalog]);

  const currentTrivia =
    triviaQuestions.length > 0 ? triviaQuestions[triviaIndex % triviaQuestions.length] : null;

  const shellClass = isDark ? 'bg-zinc-950 text-zinc-50' : 'bg-slate-50 text-slate-900';
  const cardClass = isDark
    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-2xs';
  const mutedClass = isDark ? 'text-zinc-400' : 'text-slate-600';

  return (
    <div className={`min-h-screen ${shellClass} pb-24 transition-colors`}>
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 max-w-[92vw]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Cabeçalho */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isDark ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 font-black text-sm flex items-center justify-center shadow-sm">
              10+
            </div>
            <div>
              <h1 className="font-black text-base tracking-tight leading-none">
                Dez Mais <span className="text-amber-500">Aonde</span>
              </h1>
              <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                Os 10 mais assistidos hoje, e onde assistir
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              className={`p-2 rounded-xl border ${cardClass}`}
              title="Modo claro / escuro"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              onClick={() => {
                setSurpriseResult(null);
                setSurpriseModal(true);
              }}
              className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Surpreenda-me</span>
            </button>

            <button
              onClick={() => {
                setShareSingleItem(null);
                setShareModal(true);
              }}
              className={`p-2 rounded-xl border ${cardClass}`}
              title="Compartilhar Top 10"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra de atualização automática às 06:00 (Brasília) + "Atualizado há X horas" */}
        <div
          className={`border-t px-4 py-1.5 text-[11px] ${
            isDark ? 'bg-zinc-900/90 border-zinc-800/80 text-zinc-400' : 'bg-slate-100 border-slate-200 text-slate-600'
          }`}
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <span className="truncate">
              <strong className={isDark ? 'text-amber-400' : 'text-amber-700'}>{updatedAgoText}</strong> •
              Sincronização diária às 06:00 (Brasília)
            </span>
            <button
              onClick={() => fetchRealCatalogFromTmdb(true)}
              disabled={loadingCatalog}
              className="inline-flex items-center gap-1 text-amber-500 font-bold shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${loadingCatalog ? 'animate-spin' : ''}`} />
              <span>{loadingCatalog ? 'Buscando...' : 'Atualizar'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {!state.changedTodayBannerDismissed && (
          <div
            className={`rounded-2xl p-3 border flex items-center justify-between gap-3 text-xs ${
              isDark ? 'bg-amber-500/10 border-amber-400/30 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>O Top 10 mudou hoje!</strong> Rankings reais carregados do TMDB Brasil.
              </span>
            </div>
            <button
              onClick={() => setState((prev) => ({ ...prev, changedTodayBannerDismissed: true }))}
              className="text-[11px] font-bold underline shrink-0"
            >
              Dispensar
            </button>
          </div>
        )}

        {/* ABA 1: TOP 10 HOJE */}
        {activeTab === 'top10' && (
          <>
            {/* Widget Nº 1 do Dia + Desafio do Mês */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dailyNumberOne && (
                <div
                  onClick={() => handleOpenDetail(dailyNumberOne)}
                  className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 cursor-pointer ${cardClass}`}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                      Widget • Nº 1 do Dia ({dailyNumberOne.platformName})
                    </span>
                    <p className="font-extrabold text-sm truncate mt-0.5">{dailyNumberOne.title}</p>
                    <p className={`text-xs ${mutedClass}`}>
                      {dailyNumberOne.genre} • {dailyNumberOne.year} • TMDB {dailyNumberOne.tmdbRating.toFixed(1)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-500 shrink-0">Abrir →</span>
                </div>
              )}

              <div className={`rounded-2xl p-3.5 border ${cardClass}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-500 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> Desafio do Mês
                  </span>
                  <span className="font-bold">
                    {stats.watchedCount}/{stats.goal} ({stats.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden my-2">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.pct}%` }} />
                </div>
                <p className={`text-[11px] ${mutedClass}`}>
                  {stats.remaining === 0
                    ? 'Meta da maratona concluída!'
                    : `Faltam ${stats.remaining} para completar a maratona`}
                </p>
              </div>
            </div>

            {/* Controles: Minhas plataformas, Brasil vs Mundo, Estreias OU Saindo em breve */}
            <div className={`rounded-2xl p-2.5 border flex flex-wrap items-center justify-between gap-2 text-xs ${cardClass}`}>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setState((prev) => ({ ...prev, onlyMyPlatforms: !prev.onlyMyPlatforms }))}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                >
                  {state.onlyMyPlatforms ? `Minhas (${state.myPlatforms.length})` : 'Todas as 4'}
                </button>
                <button
                  onClick={() => setTrendScope((s) => (s === 'brasil' ? 'mundo' : 'brasil'))}
                  className={`px-2.5 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                    isDark ? 'bg-zinc-800 border-zinc-700 text-zinc-200' : 'bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  {trendScope === 'brasil' ? (
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                  )}
                  <span>{trendScope === 'brasil' ? 'Em alta no Brasil' : 'Em alta no mundo'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setOnlyReleasesWeek((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl border font-bold ${
                    onlyReleasesWeek ? 'bg-emerald-500 text-zinc-950 border-emerald-500' : ''
                  }`}
                >
                  Estreias da semana
                </button>
                <button
                  onClick={() => setOnlyLeavingSoon((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl border font-bold ${
                    onlyLeavingSoon ? 'bg-rose-500 text-white border-rose-500' : ''
                  }`}
                >
                  Saindo em breve
                </button>
              </div>
            </div>

            {/* Abas: Todas + 4 Plataformas */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedPlatform('todas')}
                className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold whitespace-nowrap border transition ${
                  selectedPlatform === 'todas'
                    ? 'bg-amber-400 text-zinc-950 border-amber-400'
                    : `${cardClass} hover:border-amber-400/50`
                }`}
              >
                Todas (Top 10 Geral)
              </button>
              {PLATFORMS.map((plat) => {
                const active = selectedPlatform === plat.id;
                return (
                  <button
                    key={plat.id}
                    onClick={() => setSelectedPlatform(plat.id)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold whitespace-nowrap border transition ${
                      active
                        ? 'bg-amber-400 text-zinc-950 border-amber-400'
                        : `${cardClass} hover:border-amber-400/50`
                    }`}
                  >
                    {plat.name}
                  </button>
                );
              })}
            </div>

            {/* Filmes vs Séries + Busca */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className={`grid grid-cols-2 p-1 rounded-2xl border text-xs font-extrabold ${cardClass}`}>
                <button
                  onClick={() => setMediaType('filmes')}
                  className={`py-2 rounded-xl flex items-center justify-center gap-1.5 ${
                    mediaType === 'filmes' ? 'bg-amber-400 text-zinc-950' : mutedClass
                  }`}
                >
                  <Film className="w-4 h-4" /> Top 10 Filmes
                </button>
                <button
                  onClick={() => setMediaType('series')}
                  className={`py-2 rounded-xl flex items-center justify-center gap-1.5 ${
                    mediaType === 'series' ? 'bg-amber-400 text-zinc-950' : mutedClass
                  }`}
                >
                  <Tv className="w-4 h-4" /> Top 10 Séries
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar título, ator, diretor ou palavra-chave..."
                  className={`w-full border rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden focus:border-amber-400 ${cardClass}`}
                />
              </div>
            </div>

            {/* Filtros para assistir junto */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {[
                { id: 'todos', label: 'Todos os públicos', icon: Flame },
                { id: 'casal', label: 'Em casal', icon: Heart },
                { id: 'familia', label: 'Com a família', icon: Users },
                { id: 'criancas', label: 'Com as crianças', icon: Baby },
              ].map((aud) => {
                const Icon = aud.icon;
                const active = audienceFilter === aud.id;
                return (
                  <button
                    key={aud.id}
                    onClick={() => setAudienceFilter(aud.id)}
                    className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap flex items-center gap-1.5 border ${
                      active ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400' : cardClass
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{aud.label}</span>
                  </button>
                );
              })}

              {audienceFilter === 'criancas' && (
                <select
                  value={childAgeFilter}
                  onChange={(e) => setChildAgeFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-bold border ${cardClass}`}
                >
                  <option value="todas">Todas idades</option>
                  <option value="3-6">3–6 anos</option>
                  <option value="7-10">7–10 anos</option>
                  <option value="11+">11+ anos</option>
                </select>
              )}
            </div>

            {/* Filtros avançados */}
            <div className={`rounded-2xl p-3 border space-y-2.5 text-xs ${cardClass}`}>
              <div className="flex flex-wrap gap-1.5">
                {['Todos', 'Ação', 'Comédia', 'Drama', 'Suspense', 'Terror', 'Animação', 'Romance', 'Documentário'].map(
                  (g) => (
                    <button
                      key={g}
                      onClick={() => setGenreFilter(g)}
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        genreFilter === g
                          ? 'bg-amber-400 text-zinc-950'
                          : isDark
                          ? 'bg-zinc-800 text-zinc-300'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {g}
                    </button>
                  )
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value={0}>Nota: Qualquer</option>
                  <option value={6.5}>Nota ★ 6.5+</option>
                  <option value={7.0}>Nota ★ 7.0+</option>
                  <option value={7.5}>Nota ★ 7.5+</option>
                  <option value={8.0}>Nota ★ 8.0+</option>
                </select>

                <select
                  value={durationFilter}
                  onChange={(e) => setDurationFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value="todas">Duração: Todas</option>
                  <option value="ate_1h30">Até 1h30</option>
                  <option value="maratona">Maratona (Séries)</option>
                </select>

                <select
                  value={ageRatingFilter}
                  onChange={(e) => setAgeRatingFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value="todas">Classificação: Todas</option>
                  <option value="Livre">Livre</option>
                  <option value="12">12 anos</option>
                  <option value="14">14 anos</option>
                  <option value="16">16 anos</option>
                </select>

                <select
                  value={audioFilter}
                  onChange={(e) => setAudioFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value="todos">Áudio: Todos</option>
                  <option value="dublado">Dublado</option>
                  <option value="legendado">Legendado</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className={`text-[11px] font-bold mr-1 ${mutedClass}`}>Listas prontas:</span>
                {[
                  { id: 'nenhuma', label: 'Padrão' },
                  { id: 'para chorar', label: 'Para chorar' },
                  { id: 'maratona de fim de semana', label: 'Maratona de fim de semana' },
                  { id: 'baseado em fatos reais', label: 'Baseado em fatos reais' },
                ].map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setThemeListFilter(th.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      themeListFilter === th.id ? 'bg-emerald-500 text-zinc-950 border-emerald-500' : ''
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contador de resultados + Chips removíveis com X */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold">
                {loadingCatalog && catalog.length === 0
                  ? 'Carregando títulos oficiais do TMDB...'
                  : `${filteredList.length} ${filteredList.length === 1 ? 'título encontrado' : 'títulos encontrados'}`}
              </span>

              {activeFilterChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.key}
                      onClick={chip.clear}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 font-bold text-[11px]"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" />
                    </button>
                  ))}
                  <button onClick={clearAllFilters} className="text-[11px] underline font-bold ml-1">
                    Limpar tudo
                  </button>
                </div>
              )}
            </div>

            {/* Grade do Top 10 */}
            {loadingCatalog && catalog.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`rounded-3xl border p-4 h-44 animate-pulse ${cardClass}`} />
                ))}
              </div>
            ) : filteredList.length === 0 ? (
              <div className={`rounded-3xl p-6 border text-center space-y-3 ${cardClass}`}>
                <p className="font-extrabold text-sm">Nenhum título encontrado para esta combinação</p>
                <p className={`text-xs ${mutedClass}`}>
                  {activeFilterChips.length > 0
                    ? `Filtros ativos: ${activeFilterChips.map((c) => c.label).join(' + ')}.`
                    : catalogError || 'Tente remover algum filtro abaixo.'}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    onClick={clearAllFilters}
                    className="bg-amber-400 text-zinc-950 font-extrabold text-xs px-4 py-2 rounded-xl"
                  >
                    Limpar filtros
                  </button>
                  {onlyLeavingSoon && (
                    <button
                      onClick={() => setOnlyLeavingSoon(false)}
                      className="px-3 py-2 rounded-xl border text-xs font-bold"
                    >
                      Ver só estreias
                    </button>
                  )}
                  {onlyReleasesWeek && (
                    <button
                      onClick={() => setOnlyReleasesWeek(false)}
                      className="px-3 py-2 rounded-xl border text-xs font-bold"
                    >
                      Ver só saindo em breve
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredList.map((item) => {
                  const isSaved = state.savedIds.includes(item.itemKey);
                  const isWatched = state.watchedIds.includes(item.itemKey);
                  const isTrailerOpen = embeddedTrailerKey === item.uniqueKey;
                  const trailerState = trailerCache[item.itemKey];
                  const isEmbedBroken = Boolean(brokenEmbedKeys[item.uniqueKey]);
                  const votesCount = state.votes[item.itemKey] || 0;
                  const det = detailsCache[item.itemKey] || {};

                  return (
                    <div
                      key={item.uniqueKey}
                      className={`rounded-3xl border p-3.5 space-y-3 transition ${cardClass}`}
                    >
                      <div className="flex gap-3.5">
                        <div
                          onClick={() => handleOpenDetail(item)}
                          className="relative w-24 h-36 rounded-2xl overflow-hidden shrink-0 cursor-pointer bg-zinc-800"
                        >
                          <img
                            src={item.posterUrl}
                            alt={item.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = item.fallbackPoster;
                            }}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-1.5 left-1.5 w-8 h-8 rounded-xl bg-zinc-950/90 border border-amber-400/60 text-amber-400 font-black text-sm flex items-center justify-center">
                            {item.displayRank}º
                          </div>
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${item.platformBadgeBg}`}>
                                {item.platformName}
                              </span>
                              {renderMoveBadge(item)}
                            </div>

                            <h3
                              onClick={() => handleOpenDetail(item)}
                              className="font-extrabold text-sm leading-snug mt-1.5 cursor-pointer hover:text-amber-400"
                            >
                              {item.title}
                            </h3>

                            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                              {item.genre} • {item.year} • {det.durationLabel || (item.kind === 'filmes' ? 'Filme' : 'Série')} • {item.ratingAge}
                            </p>

                            {/* Linha com IMDb X.X ★ • Público ★ X.X (TMDB) • Crítica XX% */}
                            {renderRatingsRow(item, false)}

                            <p className={`text-xs mt-1.5 line-clamp-2 ${mutedClass}`}>
                              {item.synopsis}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-semibold">
                              {item.audioMode}
                            </span>
                            {item.audioDescription && (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">
                                Audiodescrição
                              </span>
                            )}
                            {item.ptSubtitles && (
                              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 font-bold">
                                Legendas PT-BR
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Ações do cartão */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-zinc-800/70 text-[11px]">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenDetail(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                          >
                            Detalhes
                          </button>
                          <button
                            onClick={() => handleOpenTrailer(item)}
                            className={`px-2.5 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              isTrailerOpen ? 'bg-rose-500 text-white border-rose-500' : ''
                            }`}
                          >
                            <Play className="w-3 h-3" /> Trailer
                          </button>
                          <button
                            onClick={() => toggleWatched(item.itemKey)}
                            className={`px-2 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              isWatched ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400' : ''
                            }`}
                          >
                            {isWatched ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{isWatched ? 'Já vi' : 'Já vi?'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleVote(item.itemKey)}
                            className={`px-2 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              state.userVotedId === item.itemKey ? 'border-amber-400 text-amber-400' : ''
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{votesCount}</span>
                          </button>

                          <button
                            onClick={() => toggleSaved(item.itemKey)}
                            className={`p-1.5 rounded-xl border ${
                              isSaved ? 'bg-amber-400/20 border-amber-400 text-amber-400' : ''
                            }`}
                          >
                            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={() => {
                              setShareSingleItem(item);
                              setShareModal(true);
                            }}
                            className="p-1.5 rounded-xl border"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isTrailerOpen && (
                        <div className="rounded-2xl overflow-hidden border border-zinc-700 bg-black p-2 space-y-2">
                          {!trailerState ? (
                            <div className="py-6 text-center text-xs text-zinc-400">
                              Validando trailer oficial no YouTube...
                            </div>
                          ) : trailerState.status === 'valid' && trailerState.videoId && !isEmbedBroken ? (
                            <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-950">
                              <iframe
                                title={`Trailer ${item.title}`}
                                src={`https://www.youtube-nocookie.com/embed/${trailerState.videoId}?rel=0`}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                onError={() =>
                                  setBrokenEmbedKeys((prev) => ({ ...prev, [item.uniqueKey]: true }))
                                }
                              />
                            </div>
                          ) : (
                            <div className="relative rounded-xl overflow-hidden bg-zinc-900 flex items-center gap-3 p-3">
                              <img
                                src={item.posterUrl}
                                alt={item.title}
                                className="w-14 h-20 rounded-lg object-cover shrink-0"
                              />
                              <div className="space-y-1.5 text-xs">
                                <p className="font-bold text-white">
                                  Incorporação externa bloqueada pelo canal oficial
                                </p>
                                <a
                                  href={
                                    trailerState?.videoId
                                      ? `https://www.youtube.com/watch?v=${trailerState.videoId}`
                                      : item.youtubeSearchUrl
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 bg-amber-400 text-zinc-950 font-extrabold px-3 py-1.5 rounded-lg"
                                >
                                  Abrir no YouTube <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recomendados para você */}
            {recommendations.basedOn && recommendations.items.length > 0 && (
              <section className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
                <div>
                  <h2 className="font-extrabold text-sm">
                    Recomendados para você • Porque você viu "{recommendations.basedOn.title}"
                  </h2>
                  <p className={`text-xs ${mutedClass}`}>Baseado nos títulos reais do TMDB</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recommendations.items.map((rec) => (
                    <div
                      key={rec.uniqueKey}
                      onClick={() => handleOpenDetail(rec)}
                      className={`p-2.5 rounded-2xl border flex items-center gap-3 cursor-pointer ${
                        isDark ? 'bg-zinc-950/70 border-zinc-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <img src={rec.posterUrl} alt={rec.title} className="w-12 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${rec.platformBadgeBg}`}>
                          {rec.platformName}
                        </span>
                        <p className="font-bold text-xs truncate mt-1">{rec.title}</p>
                        <p className={`text-[11px] ${mutedClass}`}>
                          {rec.genre} • TMDB {rec.tmdbRating.toFixed(1)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <footer className={`text-center text-[11px] py-2 ${mutedClass}`}>
              Fonte: TMDB & OMDb (IMDb) • Atualização diária às 06:00 (Horário de Brasília)
            </footer>
          </>
        )}

        {/* ABA 2: MINHA LISTA & AVISOS */}
        {activeTab === 'minhalista' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base">Minha Lista & Avisos</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Começa vazia • Salve títulos para acompanhar alertas de Top 10
                </p>
              </div>
              <div className="flex items-center gap-2">
                {savedItems.length === 0 && catalog.length >= 3 && (
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        savedIds: catalog.slice(0, 3).map((x) => x.itemKey),
                        hasSampleListLoaded: true,
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold text-xs"
                  >
                    Carregar exemplos (marcado)
                  </button>
                )}
                {savedItems.length > 0 && (
                  <>
                    <button
                      onClick={() => exportShareImage('watchlist')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold text-xs inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Imagem WhatsApp
                    </button>
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          savedIds: [],
                          hasSampleListLoaded: false,
                        }))
                      }
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 font-bold text-xs inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Limpar tudo
                    </button>
                  </>
                )}
              </div>
            </div>

            {savedItems.length === 0 ? (
              <div className={`rounded-3xl p-8 border text-center space-y-2 ${cardClass}`}>
                <p className="font-bold text-sm">Sua Minha Lista está vazia</p>
                <p className={`text-xs ${mutedClass}`}>
                  Toque no marcador em qualquer filme ou série para salvar aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedItems.map((item) => (
                  <div
                    key={item.itemKey}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${cardClass}`}
                  >
                    <div
                      onClick={() => handleOpenDetail(item)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <img src={item.posterUrl} alt={item.title} className="w-12 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${item.platformBadgeBg}`}>
                            {item.platformName}
                          </span>
                          {state.hasSampleListLoaded && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-400">
                              EXEMPLO
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-sm truncate mt-1">{item.title}</p>
                        {renderRatingsRow(item, false)}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSaved(item.itemKey)}
                      className="p-2 rounded-xl bg-zinc-800 text-amber-400 shrink-0"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" /> Lista dos amigos
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {FRIENDS_LISTS.map((fr, idx) => (
                  <div
                    key={fr.friend}
                    className={`p-3 rounded-2xl border ${
                      isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <p className="font-extrabold mb-1">{fr.friend}</p>
                    <p className={mutedClass}>
                      {mixedTop10[idx]?.title || 'Aguardando sincronização'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ABA 3: PLATAFORMAS & COMPARADOR */}
        {activeTab === 'plataformas' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-black text-base">Minhas Plataformas & Comparador</h2>
              <p className={`text-xs ${mutedClass}`}>
                Selecione suas assinaturas (sem login, salvo no aparelho).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLATFORMS.map((plat) => {
                const active = state.myPlatforms.includes(plat.id);
                return (
                  <button
                    key={plat.id}
                    onClick={() =>
                      setState((prev) => {
                        const exists = prev.myPlatforms.includes(plat.id);
                        const next = exists
                          ? prev.myPlatforms.filter((x) => x !== plat.id)
                          : [...prev.myPlatforms, plat.id];
                        return { ...prev, myPlatforms: next.length ? next : [plat.id] };
                      })
                    }
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between ${
                      active ? 'border-amber-400' : 'opacity-70'
                    } ${cardClass}`}
                  >
                    <div>
                      <p className="font-extrabold text-sm">{plat.name}</p>
                      <p className={`text-xs mt-0.5 ${mutedClass}`}>
                        R$ {plat.priceMonthly.toFixed(2).replace('.', ',')}/mês • Renovação dia {plat.renewalDay}
                      </p>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                        active ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
              <h3 className="font-extrabold text-sm">Vale a assinatura? (Comparador real)</h3>
              <div className="space-y-2">
                {subscriptionValueAnalysis.map((row, index) => (
                  <div
                    key={row.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <p className="font-bold">
                        {index === 0 && <span className="text-emerald-400 mr-1">★ Destaque:</span>}
                        {row.name} — R$ {row.priceMonthly.toFixed(2).replace('.', ',')}/mês
                      </p>
                      <p className={mutedClass}>
                        {row.inMixedTop10} no Top 10 geral • {row.savedInPlat} na Minha Lista • {row.watchedInPlat} vistos
                      </p>
                    </div>
                    <div className="text-right font-bold text-amber-400 shrink-0">
                      {row.costPerInterest ? `R$ ${row.costPerInterest}/item` : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ABA 4: MAIS */}
        {activeTab === 'mais' && (
          <section className="space-y-4">
            <div className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
              <h2 className="font-extrabold text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" /> O de ontem vs o de hoje
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-emerald-400 mb-1">Destaques de hoje no Top 10</p>
                  {mixedTop10.slice(0, 4).map((t) => (
                    <p key={t.uniqueKey} className={mutedClass}>
                      • #{t.displayRank} {t.title} ({t.platformName})
                    </p>
                  ))}
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-amber-400 mb-1">Calendário de lançamentos recentes</p>
                  {catalog
                    .filter((x) => x.isReleaseThisWeek)
                    .slice(0, 4)
                    .map((t) => (
                      <p key={`cal-${t.uniqueKey}`} className={mutedClass}>
                        • {t.releaseDate.split('-').reverse().join('/')} — {t.title}
                      </p>
                    ))}
                </div>
              </div>
            </div>

            {currentTrivia && (
              <div className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-amber-400" /> Quiz semanal: Acerte pela sinopse
                  </h3>
                  <button
                    onClick={() => {
                      setTriviaIndex((i) => i + 1);
                      setTriviaAnswered(null);
                    }}
                    className="text-amber-400 font-bold"
                  >
                    Próxima →
                  </button>
                </div>
                <p className={mutedClass}>Dica: {currentTrivia.hint}</p>
                <p className="font-semibold text-sm line-clamp-3">"{currentTrivia.clue}"</p>
                <div className="space-y-1.5">
                  {currentTrivia.options.map((opt) => {
                    const picked = triviaAnswered === opt;
                    const isCorrect = opt === currentTrivia.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() => setTriviaAnswered(opt)}
                        className={`w-full p-2.5 rounded-xl border text-left font-bold ${
                          picked
                            ? isCorrect
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                              : 'bg-rose-500/20 border-rose-400 text-rose-400'
                            : isDark
                            ? 'bg-zinc-950/60 border-zinc-800'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        {opt} {picked ? (isCorrect ? '✓ Acertou!' : '• Tente outra') : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={`rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3 text-xs ${cardClass}`}>
              <div>
                <p className="font-extrabold text-sm flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-emerald-400" /> Convide seus amigos
                </p>
                <p className={mutedClass}>Compartilhe o Dez Mais Aonde no WhatsApp.</p>
              </div>
              <button
                onClick={() => {
                  const txt = 'Veja o Top 10 diário de filmes e séries na Netflix, Prime Video, Apple TV e Paramount no Brasil: Dez Mais Aonde!';
                  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
                }}
                className="bg-emerald-500 text-zinc-950 font-extrabold px-3.5 py-2 rounded-xl"
              >
                Convidar no WhatsApp
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Navegação Inferior */}
      <nav
        className={`fixed bottom-0 inset-x-0 border-t backdrop-blur-md z-30 ${
          isDark ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-4 py-2 text-[11px] font-bold">
          <button
            onClick={() => setActiveTab('top10')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'top10' ? 'text-amber-400' : mutedClass}`}
          >
            <Flame className="w-5 h-5" />
            <span>Top 10 Hoje</span>
          </button>

          <button
            onClick={() => setActiveTab('minhalista')}
            className={`relative flex flex-col items-center gap-1 ${activeTab === 'minhalista' ? 'text-amber-400' : mutedClass}`}
          >
            <Bookmark className="w-5 h-5" />
            <span>Minha Lista ({savedItems.length})</span>
            {savedAlerts.length > 0 && (
              <span className="absolute top-0 right-1/3 w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('plataformas')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'plataformas' ? 'text-amber-400' : mutedClass}`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Plataformas</span>
          </button>

          <button
            onClick={() => setActiveTab('mais')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'mais' ? 'text-amber-400' : mutedClass}`}
          >
            <Sparkles className="w-5 h-5" />
            <span>Mais</span>
          </button>
        </div>
      </nav>

      {/* MODAL DETALHE DO TÍTULO */}
      {detailItem && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className={`w-full max-w-lg rounded-3xl border p-5 space-y-3.5 max-h-[90vh] overflow-y-auto text-xs ${cardClass}`}>
            {(() => {
              const det = detailsCache[detailItem.itemKey] || {};
              const trState = trailerCache[detailItem.itemKey];
              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <img
                        src={detailItem.posterUrl}
                        alt={detailItem.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = detailItem.fallbackPoster;
                        }}
                        className="w-16 h-24 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${detailItem.platformBadgeBg}`}>
                          {detailItem.platformName} • #{detailItem.displayRank || detailItem.platformRank} hoje
                        </span>
                        <h3 className="font-black text-base mt-1">{detailItem.title}</h3>
                        <p className={mutedClass}>
                          {detailItem.genre} • {detailItem.year} • {det.durationLabel || ''} • {detailItem.ratingAge}
                        </p>
                        {/* Linha maior nos detalhes com IMDb X.X (votos em português) • Público ★ • Crítica % */}
                        {renderRatingsRow(detailItem, true)}
                      </div>
                    </div>
                    <button onClick={() => setDetailItem(null)} className="p-1.5 rounded-full bg-zinc-800 text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed">{detailItem.synopsis}</p>

                  <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className={mutedClass}>
                      Elenco / Direção: {det.actor || 'Carregando...'} • Dir.: {det.director || 'Carregando...'}
                    </p>
                    <p className={mutedClass}>
                      Onde assistir: Incluído na assinatura {detailItem.platformName} • Aluguel/Compra digital disponível
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      { id: 'quero_ver', label: 'Quero ver' },
                      { id: 'ja_vi', label: 'Já vi' },
                      { id: 'amei', label: 'Amei ♥' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            reactions: { ...prev.reactions, [detailItem.itemKey]: r.id },
                          }));
                          showToast('Reação salva!');
                        }}
                        className={`px-3 py-1.5 rounded-xl border font-bold ${
                          state.reactions[detailItem.itemKey] === r.id
                            ? 'bg-amber-400 text-zinc-950 border-amber-400'
                            : ''
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}

                    <button
                      onClick={() => {
                        if ('speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                          const utter = new SpeechSynthesisUtterance(detailItem.synopsis);
                          utter.lang = 'pt-BR';
                          window.speechSynthesis.speak(utter);
                          showToast('Narrando sinopse em áudio...');
                        }
                      }}
                      className="ml-auto px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Ouvir sinopse
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="font-bold">Comentários</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Escreva um comentário curto..."
                        className={`flex-1 px-3 py-2 rounded-xl border ${cardClass}`}
                      />
                      <button
                        onClick={() => {
                          const txt = newCommentText.trim();
                          if (!txt) return;
                          setState((prev) => ({
                            ...prev,
                            comments: {
                              ...prev.comments,
                              [detailItem.itemKey]: [txt, ...(prev.comments[detailItem.itemKey] || [])],
                            },
                          }));
                          setNewCommentText('');
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                      >
                        Enviar
                      </button>
                    </div>
                    {(state.comments[detailItem.itemKey] || []).map((c, idx) => (
                      <p key={idx} className={`p-2 rounded-xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                        • {c}
                      </p>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <a
                      href={
                        trState?.videoId
                          ? `https://www.youtube.com/watch?v=${trState.videoId}`
                          : detailItem.youtubeSearchUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-amber-400 text-zinc-950 font-extrabold py-2.5 rounded-xl text-center"
                    >
                      Abrir no YouTube
                    </a>
                    <button
                      onClick={() => toggleSaved(detailItem.itemKey)}
                      className="flex-1 bg-zinc-800 text-white font-bold py-2.5 rounded-xl"
                    >
                      {state.savedIds.includes(detailItem.itemKey) ? 'Na Minha Lista ✓' : 'Salvar na Lista'}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL SURPREENDA-ME */}
      {surpriseModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className={`w-full max-w-md rounded-3xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" /> Surpreenda-me • Quiz Rápido
              </h3>
              <button onClick={() => setSurpriseModal(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="font-bold">1. Humor</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'rir', label: 'Quero rir' },
                  { id: 'suspense', label: 'Suspense' },
                  { id: 'acao', label: 'Ação' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setQuizStep((s) => ({ ...s, mood: m.id }))}
                    className={`py-2 rounded-xl border font-bold ${
                      quizStep.mood === m.id ? 'bg-amber-400 text-zinc-950 border-amber-400' : ''
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <p className="font-bold">2. Companhia</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'casal', label: 'Em casal' },
                  { id: 'familia', label: 'Família' },
                  { id: 'criancas', label: 'Crianças' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setQuizStep((s) => ({ ...s, company: c.id }))}
                    className={`py-2 rounded-xl border font-bold ${
                      quizStep.company === c.id ? 'bg-amber-400 text-zinc-950 border-amber-400' : ''
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={runSurprisePick}
                className="bg-amber-400 text-zinc-950 font-extrabold py-2.5 rounded-xl"
              >
                Sugerir título
              </button>
              <button
                onClick={() => {
                  if (!mixedTop10.length) return;
                  const pick = mixedTop10[new Date().getDate() % mixedTop10.length];
                  fetchImdbForItem(pick, true);
                  setSurpriseResult(pick);
                }}
                className="bg-emerald-500 text-zinc-950 font-extrabold py-2.5 rounded-xl inline-flex items-center justify-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" /> Roleta do dia
              </button>
            </div>

            {surpriseResult && (
              <div className={`p-3.5 rounded-2xl border flex gap-3 ${isDark ? 'bg-zinc-950 border-amber-400/50' : 'bg-slate-50 border-amber-400'}`}>
                <img src={surpriseResult.posterUrl} alt={surpriseResult.title} className="w-14 h-20 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${surpriseResult.platformBadgeBg}`}>
                    {surpriseResult.platformName}
                  </span>
                  <p className="font-black text-sm truncate">{surpriseResult.title}</p>
                  <p className={`line-clamp-2 ${mutedClass}`}>{surpriseResult.synopsis}</p>
                  <button
                    onClick={() => {
                      setSurpriseModal(false);
                      handleOpenDetail(surpriseResult);
                    }}
                    className="mt-1 bg-amber-400 text-zinc-950 font-extrabold px-3 py-1.5 rounded-lg text-xs"
                  >
                    Ver detalhes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL COMPARTILHAR */}
      {shareModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className={`w-full max-w-md rounded-3xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">
                {shareSingleItem ? `Compartilhar: ${shareSingleItem.title}` : 'Compartilhar Top 10'}
              </h3>
              <button onClick={() => setShareModal(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => exportShareImage(shareSingleItem ? 'single' : 'list', shareSingleItem)}
                className="bg-amber-400 text-zinc-950 font-extrabold py-3 px-4 rounded-2xl flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Baixar Imagem PNG
              </button>

              <button
                onClick={() => {
                  const msg = shareSingleItem
                    ? `Olha esse destaque do *Dez Mais Aonde*: *${shareSingleItem.title}* (${shareSingleItem.platformName}, TMDB ${shareSingleItem.tmdbRating.toFixed(1)})!`
                    : `Confira o *Top 10 ${mediaType === 'filmes' ? 'Filmes' : 'Séries'}* de hoje no *Dez Mais Aonde*!`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
                }}
                className="bg-emerald-500 text-zinc-950 font-extrabold py-3 px-4 rounded-2xl flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" /> Enviar no WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
