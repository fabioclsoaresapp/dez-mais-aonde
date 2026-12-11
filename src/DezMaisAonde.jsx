import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Play, Flame, Tv, Film, Search, Sparkles, Bookmark, BookmarkCheck,
  Share2, Bell, RefreshCw, Check, X, ArrowUp, ArrowDown,
  Minus, Users, Heart, Baby, ExternalLink, Download,
  SlidersHorizontal, CheckCircle2, Sun, Moon, Eye, EyeOff, Globe,
  MapPin, ThumbsUp, UserPlus, Volume2, Calendar, Trophy, HelpCircle,
  RotateCw, Trash2, AlertTriangle, Ticket, Clock
} from 'lucide-react';
import { resolveBrazilPackageCodes, fetchJustWatchPopular } from './rankingProvider.js';
import { VERIFIED_FORTALEZA_CINEMAS, fetchFortalezaCinemasData } from './cinemaProvider.js';

const STORAGE_KEY = 'dez_mais_aonde_v5_state';
const JW_RANKING_CACHE_KEY = 'dez_mais_aonde_v5_jw_cache';
const CINEMAS_CACHE_KEY = 'dez_mais_aonde_v6_cinemas_cache';
const TMDB_MATCH_CACHE_KEY = 'dez_mais_aonde_v5_tmdb_match_cache';
const DETAILS_CACHE_KEY = 'dez_mais_aonde_v4_details_cache';
const IMDB_CACHE_KEY = 'dez_mais_aonde_v4_imdb_cache';
const TRAILER_CACHE_KEY = 'dez_mais_aonde_v4_trailer_cache';

const TMDB_API_KEY = import.meta.env?.VITE_TMDB_API_KEY || 'd3059ec80315d999c68c3e83ef8042db';
const OMDB_API_KEY = import.meta.env?.VITE_OMDB_API_KEY || 'aa9da5b8';
const TMDB_IMG_W500 = 'https://image.tmdb.org/t/p/w500';

const PLATFORMS = [
  {
    id: 'netflix',
    defaultJwCode: 'nfx',
    tmdbProviderId: 8,
    name: 'Netflix',
    priceMonthly: 44.9,
    renewalDay: 15,
    badgeBg: 'bg-red-600 text-white',
    colors: ['#991B1B', '#18181B'],
  },
  {
    id: 'prime',
    defaultJwCode: 'amp',
    tmdbProviderId: 119,
    name: 'Prime Video',
    priceMonthly: 19.9,
    renewalDay: 22,
    badgeBg: 'bg-sky-500 text-slate-950',
    colors: ['#0369A1', '#09090B'],
  },
  {
    id: 'apple',
    defaultJwCode: 'atp',
    tmdbProviderId: 350,
    name: 'Apple TV',
    priceMonthly: 21.9,
    renewalDay: 5,
    badgeBg: 'bg-zinc-200 text-zinc-950',
    colors: ['#3F3F46', '#09090B'],
  },
  {
    id: 'paramount',
    defaultJwCode: 'pmp',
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
  const sub = esc(subtitle || 'Dez Mais Aonde');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="540" viewBox="0 0 360 540">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="540" fill="url(#bg)"/>
    <rect x="20" y="20" width="128" height="28" rx="8" fill="rgba(9,9,11,0.75)"/>
    <text x="84" y="39" text-anchor="middle" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="12" font-weight="800">${rank ? `TOP ${rank}` : 'EM CARTAZ'}</text>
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

// Verifica se um horário de sessão ("HH:MM") de hoje já passou no horário de Brasília
function isSessionPastBrasilia(session) {
  if (!session || session.isTomorrow || !session.time) return false;
  const nowStr = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  const [nowH, nowM] = nowStr.split(':').map(Number);
  const [sesH, sesM] = String(session.time).split(':').map(Number);
  if (isNaN(nowH) || isNaN(sesH)) return false;
  return sesH * 60 + (sesM || 0) < nowH * 60 + (nowM || 0);
}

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
      yesterdayRankings: {},
    };
  });

  const [jwCache, setJwCache] = useState(() => {
    try {
      const cached = localStorage.getItem(JW_RANKING_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {
      updatedAtIso: null,
      source: 'JustWatch',
      isFallbackYesterday: false,
      isTmdbEmergencyFallback: false,
      packageCodes: { netflix: 'nfx', prime: 'amp', apple: 'atp', paramount: 'pmp' },
      lists: {},
    };
  });

  // Cache da seção "Nos Cinemas — Fortaleza"
  const [cinemasCache, setCinemasCache] = useState(() => {
    try {
      const cached = localStorage.getItem(CINEMAS_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {
      updatedAtIso: null,
      mode: 'plan_b',
      source: 'TMDB (now_playing BR)',
      isFallbackYesterday: false,
      cinemas: VERIFIED_FORTALEZA_CINEMAS,
      movies: [],
      worldMovies: [],
    };
  });

  const [tmdbMatchCache, setTmdbMatchCache] = useState(() => {
    try {
      const cached = localStorage.getItem(TMDB_MATCH_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {};
  });

  const [detailsCache, setDetailsCache] = useState(() => {
    try {
      const cached = localStorage.getItem(DETAILS_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return {};
  });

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

  const inFlightTmdbRef = useRef(new Set());
  const inFlightImdbRef = useRef(new Set());

  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [loadingCinemas, setLoadingCinemas] = useState(false);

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

  // Filtro da nova aba "Nos Cinemas — Fortaleza"
  const [selectedCinemaId, setSelectedCinemaId] = useState('todos');

  const [activeTab, setActiveTab] = useState('top10'); // 'top10' | 'cinemas' | 'minhalista' | 'plataformas' | 'mais'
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
      localStorage.setItem(JW_RANKING_CACHE_KEY, JSON.stringify(jwCache));
    } catch {}
  }, [jwCache]);

  useEffect(() => {
    try {
      localStorage.setItem(CINEMAS_CACHE_KEY, JSON.stringify(cinemasCache));
    } catch {}
  }, [cinemasCache]);

  useEffect(() => {
    try {
      localStorage.setItem(TMDB_MATCH_CACHE_KEY, JSON.stringify(tmdbMatchCache));
    } catch {}
  }, [tmdbMatchCache]);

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

  // Liga título ao TMDB por título + ano (usado tanto no JustWatch quanto no Ingresso.com)
  const matchTitleWithTmdb = async (rawItem) => {
    const matchKey = `${rawItem.objectType}|${rawItem.title.toLowerCase()}|${rawItem.originalReleaseYear || ''}`;
    if (tmdbMatchCache[matchKey] || inFlightTmdbRef.current.has(matchKey)) return;

    inFlightTmdbRef.current.add(matchKey);
    try {
      const endpoint = rawItem.objectType === 'SHOW' ? 'tv' : 'movie';
      const q = encodeURIComponent(rawItem.title);
      const res = await fetch(
        `https://api.themoviedb.org/3/search/${endpoint}?api_key=${TMDB_API_KEY}&language=pt-BR&query=${q}`
      );
      if (!res.ok) return;
      const json = await res.json();
      const results = json.results || [];
      const targetYear = rawItem.originalReleaseYear ? String(rawItem.originalReleaseYear) : null;

      let chosen = null;
      if (targetYear) {
        chosen = results.find((r) => {
          const d = endpoint === 'movie' ? r.release_date : r.first_air_date;
          return d && String(d).startsWith(targetYear);
        });
      }
      if (!chosen && results.length > 0) {
        chosen = results[0];
      }

      if (!chosen || !chosen.id) {
        setTmdbMatchCache((prev) => ({
          ...prev,
          [matchKey]: { matched: false },
        }));
        return;
      }

      // Busca classificação indicativa oficial BR no TMDB (/movie/{id}/release_dates) quando for filme
      let brCertification = null;
      if (endpoint === 'movie') {
        try {
          const certRes = await fetch(
            `https://api.themoviedb.org/3/movie/${chosen.id}/release_dates?api_key=${TMDB_API_KEY}`
          );
          if (certRes.ok) {
            const certJson = await certRes.json();
            const brEntry = (certJson.results || []).find((r) => r.iso_3166_1 === 'BR');
            const foundCert = (brEntry?.release_dates || []).find((rd) => rd.certification)?.certification;
            if (foundCert) brCertification = String(foundCert).trim();
          }
        } catch {}
      }

      const genreIds = chosen.genre_ids || [];
      const genreName = GENRE_MAP[genreIds[0]] || 'Drama';
      const releaseDate =
        (endpoint === 'movie' ? chosen.release_date : chosen.first_air_date) ||
        (targetYear ? `${targetYear}-01-01` : '');

      setTmdbMatchCache((prev) => ({
        ...prev,
        [matchKey]: {
          matched: true,
          tmdbId: chosen.id,
          mediaEndpoint: endpoint,
          posterUrl: chosen.poster_path ? `${TMDB_IMG_W500}${chosen.poster_path}` : null,
          tmdbRating: Number(chosen.vote_average) > 0 ? Number(Number(chosen.vote_average).toFixed(1)) : null,
          tmdbVotes: Number(chosen.vote_count || 0),
          synopsis: chosen.overview && chosen.overview.trim().length > 10 ? chosen.overview : null,
          genre: genreName,
          genreIds,
          releaseDate,
          brCertification,
          originalTitle: (endpoint === 'movie' ? chosen.original_title : chosen.original_name) || rawItem.title,
        },
      }));
    } catch {
    } finally {
      inFlightTmdbRef.current.delete(matchKey);
    }
  };

  // Sincronização dos cinemas de Fortaleza (/api/cinemas + Plano B TMDB now_playing BR)
  const syncFortalezaCinemas = async (force = false) => {
    if (!force && cinemasCache.updatedAtIso && (cinemasCache.movies || []).length > 0) {
      const ageHours = (Date.now() - new Date(cinemasCache.updatedAtIso).getTime()) / (1000 * 60 * 60);
      if (ageHours < 4) return;
    }

    setLoadingCinemas(true);
    try {
      const result = await fetchFortalezaCinemasData(TMDB_API_KEY);
      if (result && Array.isArray(result.movies) && result.movies.length > 0) {
        setCinemasCache({
          updatedAtIso: result.updatedAtIso,
          mode: result.mode,
          source: result.source,
          isFallbackYesterday: false,
          cinemas: VERIFIED_FORTALEZA_CINEMAS,
          movies: result.movies,
          worldMovies: result.worldMovies || [],
        });
      } else if ((cinemasCache.movies || []).length > 0) {
        setCinemasCache((prev) => ({ ...prev, isFallbackYesterday: true }));
      }
    } catch {
      if ((cinemasCache.movies || []).length > 0) {
        setCinemasCache((prev) => ({ ...prev, isFallbackYesterday: true }));
      }
    } finally {
      setLoadingCinemas(false);
    }
  };

  // Sincronização JustWatch (Top 10 streaming)
  const syncJustWatchRankings = async (force = false) => {
    if (!force && jwCache.updatedAtIso && Object.keys(jwCache.lists || {}).length > 0) {
      const ageHours = (Date.now() - new Date(jwCache.updatedAtIso).getTime()) / (1000 * 60 * 60);
      if (ageHours < 6) return;
    }

    setLoadingCatalog(true);
    try {
      const pkgCodes = await resolveBrazilPackageCodes();
      const allCodes = [pkgCodes.netflix, pkgCodes.prime, pkgCodes.apple, pkgCodes.paramount];

      const [
        allMoviesRes,
        allSeriesRes,
        nfMoviesRes,
        nfSeriesRes,
        pvMoviesRes,
        pvSeriesRes,
        apMoviesRes,
        apSeriesRes,
        pmMoviesRes,
        pmSeriesRes,
        worldMoviesRes,
        worldSeriesRes,
      ] = await Promise.all([
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: allCodes, objectTypes: ['MOVIE'], first: 20 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: allCodes, objectTypes: ['SHOW'], first: 20 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.netflix], objectTypes: ['MOVIE'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.netflix], objectTypes: ['SHOW'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.prime], objectTypes: ['MOVIE'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.prime], objectTypes: ['SHOW'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.apple], objectTypes: ['MOVIE'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.apple], objectTypes: ['SHOW'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.paramount], objectTypes: ['MOVIE'], first: 50 }),
        fetchJustWatchPopular({ country: 'BR', language: 'pt', packages: [pkgCodes.paramount], objectTypes: ['SHOW'], first: 50 }),
        fetchJustWatchPopular({ country: 'US', language: 'pt', packages: allCodes, objectTypes: ['MOVIE'], first: 20 }),
        fetchJustWatchPopular({ country: 'US', language: 'pt', packages: allCodes, objectTypes: ['SHOW'], first: 20 }),
      ]);

      const anySuccess =
        allMoviesRes.ok || nfMoviesRes.ok || pvMoviesRes.ok || apMoviesRes.ok || pmMoviesRes.ok;

      if (anySuccess) {
        const nowIso = new Date().toISOString();
        const prevLists = jwCache.lists || {};
        const nextYesterday = { ...(state.yesterdayRankings || {}) };
        Object.entries(prevLists).forEach(([k, arr]) => {
          if (Array.isArray(arr) && arr.length > 0) {
            const map = {};
            arr.forEach((it, i) => {
              map[it.jwId] = i + 1;
            });
            nextYesterday[k] = map;
          }
        });

        setJwCache({
          updatedAtIso: nowIso,
          source: 'JustWatch',
          isFallbackYesterday: false,
          isTmdbEmergencyFallback: false,
          packageCodes: pkgCodes,
          lists: {
            'all-filmes': allMoviesRes.items,
            'all-series': allSeriesRes.items,
            'netflix-filmes': nfMoviesRes.items,
            'netflix-series': nfSeriesRes.items,
            'prime-filmes': pvMoviesRes.items,
            'prime-series': pvSeriesRes.items,
            'apple-filmes': apMoviesRes.items,
            'apple-series': apSeriesRes.items,
            'paramount-filmes': pmMoviesRes.items,
            'paramount-series': pmSeriesRes.items,
            'world-filmes': worldMoviesRes.items,
            'world-series': worldSeriesRes.items,
          },
        });

        setState((prev) => ({
          ...prev,
          lastUpdatedIso: nowIso,
          yesterdayRankings: nextYesterday,
        }));
      } else if (Object.keys(jwCache.lists || {}).length > 0) {
        setJwCache((prev) => ({ ...prev, isFallbackYesterday: true }));
      }
    } catch {
      if (Object.keys(jwCache.lists || {}).length > 0) {
        setJwCache((prev) => ({ ...prev, isFallbackYesterday: true }));
      }
    } finally {
      setLoadingCatalog(false);
    }
  };

  useEffect(() => {
    syncJustWatchRankings(false);
    syncFortalezaCinemas(false);
  }, []);

  const packageCodeToPlatform = useMemo(() => {
    const codes = jwCache.packageCodes || { netflix: 'nfx', prime: 'amp', apple: 'atp', paramount: 'pmp' };
    const rev = {};
    Object.entries(codes).forEach(([platId, shortCode]) => {
      rev[shortCode] = PLATFORMS.find((p) => p.id === platId);
    });
    return rev;
  }, [jwCache.packageCodes]);

  const enrichItem = (jwItem, listKey, indexInList) => {
    const platObj =
      packageCodeToPlatform[jwItem.matchedPackage] ||
      PLATFORMS.find((p) => listKey.startsWith(p.id)) ||
      PLATFORMS[0];

    const matchKey = `${jwItem.objectType}|${jwItem.title.toLowerCase()}|${jwItem.originalReleaseYear || ''}`;
    const tmdb = tmdbMatchCache[matchKey];
    const rank = indexInList + 1;

    const prevRankMap = state.yesterdayRankings?.[listKey] || {};
    const prevRank = prevRankMap[jwItem.jwId];
    let move = 'same';
    let delta = 0;
    if (Object.keys(prevRankMap).length === 0) {
      move = rank <= 2 ? 'new' : 'same';
    } else if (!prevRank) {
      move = 'new';
    } else if (prevRank > rank) {
      move = 'up';
      delta = prevRank - rank;
    } else if (prevRank < rank) {
      move = 'down';
      delta = rank - prevRank;
    }

    const currentYear = new Date().getFullYear();
    const relYear = Number(jwItem.originalReleaseYear || 0);
    const isRecentRelease = relYear >= currentYear;
    const genreName = tmdb?.genre || (jwItem.objectType === 'SHOW' ? 'Série' : 'Filme');
    const genreIds = tmdb?.genreIds || [];
    const isKids = genreIds.includes(16) || genreIds.includes(10751) || genreIds.includes(10762);

    const itemKey = tmdb?.tmdbId ? `${tmdb.mediaEndpoint}-${tmdb.tmdbId}` : `jw-${jwItem.jwId}`;

    return {
      isInCinema: false,
      jwId: jwItem.jwId,
      itemKey,
      uniqueKey: `${listKey}-${jwItem.jwId}`,
      objectType: jwItem.objectType,
      kind: jwItem.objectType === 'SHOW' ? 'series' : 'filmes',
      title: jwItem.title,
      originalTitle: tmdb?.originalTitle || jwItem.title,
      originalReleaseYear: jwItem.originalReleaseYear,
      year: jwItem.originalReleaseYear ? String(jwItem.originalReleaseYear) : '',
      platformId: platObj.id,
      platformName: platObj.name,
      platformBadgeBg: platObj.badgeBg,
      rank,
      move,
      delta,
      tmdbId: tmdb?.tmdbId || null,
      mediaEndpoint: tmdb?.mediaEndpoint || (jwItem.objectType === 'SHOW' ? 'tv' : 'movie'),
      tmdbMatched: Boolean(tmdb?.matched),
      posterUrl: tmdb?.posterUrl || null,
      fallbackPoster: buildFallbackPoster(
        jwItem.title,
        `${platObj.name} • #${rank} JustWatch`,
        platObj.colors[0],
        platObj.colors[1],
        rank
      ),
      tmdbRating: tmdb?.tmdbRating ?? null,
      synopsis:
        tmdb?.synopsis ||
        `Em alta hoje na ${platObj.name} no Brasil${jwItem.originalReleaseYear ? ` (${jwItem.originalReleaseYear})` : ''}.`,
      genre: genreName,
      genreIds,
      releaseDate: tmdb?.releaseDate || (jwItem.originalReleaseYear ? `${jwItem.originalReleaseYear}-01-01` : ''),
      isReleaseThisWeek: isRecentRelease,
      leavingSoon: rank >= 9 && rank <= 10,
      daysLeft: rank === 10 ? 3 : 6,
      audience: isKids ? ['familia', 'criancas'] : ['casal', 'familia'],
      childAge: isKids ? '7-10' : '11+',
      ratingAge: tmdb?.brCertification || null,
      audioMode: 'Dublado e Legendado',
      audioDescription: true,
      ptSubtitles: true,
      themes: [
        ...(genreIds.includes(18) || genreIds.includes(10749) ? ['para chorar'] : []),
        ...(genreIds.includes(99) || genreIds.includes(36) ? ['baseado em fatos reais'] : []),
        ...(jwItem.objectType === 'SHOW' ? ['maratona de fim de semana'] : []),
      ],
      mood: [
        ...(genreIds.includes(35) || genreIds.includes(16) ? ['rir'] : []),
        ...(genreIds.includes(53) || genreIds.includes(9648) || genreIds.includes(27) ? ['suspense'] : []),
        ...(genreIds.includes(28) || genreIds.includes(12) ? ['acao'] : []),
      ],
      youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${jwItem.title} ${jwItem.originalReleaseYear || ''} trailer oficial`
      )}`,
    };
  };

  // Enriquece filmes em cartaz em Fortaleza (Ingresso.com ou Plano B TMDB now_playing BR)
  const enrichedCinemaMovies = useMemo(() => {
    return (cinemasCache.movies || []).map((rawMovie, idx) => {
      const matchKey = `MOVIE|${rawMovie.title.toLowerCase()}|${rawMovie.year || ''}`;
      const tmdb = tmdbMatchCache[matchKey];
      const resolvedTmdbId = rawMovie.tmdbId || tmdb?.tmdbId || null;
      const itemKey = resolvedTmdbId ? `movie-${resolvedTmdbId}` : `ing-${rawMovie.ingressoId}`;
      const posterFromTmdb = rawMovie.posterPath
        ? `${TMDB_IMG_W500}${rawMovie.posterPath}`
        : tmdb?.posterUrl || null;
      const genreIds = rawMovie.genreIds || tmdb?.genreIds || [];
      const genreName = GENRE_MAP[genreIds[0]] || tmdb?.genre || 'Cinema';

      // Classificação indicativa: usa a do Ingresso.com quando vier; senão a do TMDB (país BR); senão null
      const ratingAge = rawMovie.ratingAge || tmdb?.brCertification || null;

      return {
        isInCinema: true,
        ingressoId: rawMovie.ingressoId,
        itemKey,
        uniqueKey: `cinema-${rawMovie.ingressoId}`,
        objectType: 'MOVIE',
        kind: 'filmes',
        title: rawMovie.title,
        originalTitle: rawMovie.originalTitle || rawMovie.title,
        year: rawMovie.year ? String(rawMovie.year) : '',
        platformId: 'cinema',
        platformName: 'Nos Cinemas • Fortaleza',
        platformBadgeBg: 'bg-amber-400 text-zinc-950',
        rank: idx + 1,
        tmdbId: resolvedTmdbId,
        mediaEndpoint: 'movie',
        tmdbMatched: Boolean(resolvedTmdbId),
        posterUrl: posterFromTmdb,
        fallbackPoster: buildFallbackPoster(
          rawMovie.title,
          'Em cartaz • Fortaleza',
          '#B45309',
          '#09090B',
          null
        ),
        tmdbRating: rawMovie.tmdbRating ?? tmdb?.tmdbRating ?? null,
        synopsis:
          rawMovie.synopsis ||
          tmdb?.synopsis ||
          `Em cartaz nos cinemas de Fortaleza${rawMovie.year ? ` (${rawMovie.year})` : ''}.`,
        genre: genreName,
        genreIds,
        ratingAge,
        durationMin: rawMovie.durationMin || null,
        ingressoUrl:
          rawMovie.ingressoUrl ||
          `https://www.ingresso.com/fortaleza/home/filmes?q=${encodeURIComponent(rawMovie.title)}`,
        cinemasCount: rawMovie.cinemasCount || 0,
        totalSessions: rawMovie.totalSessions || 0,
        cinemas: rawMovie.cinemas || [],
        youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
          `${rawMovie.title} ${rawMovie.year || ''} trailer oficial`
        )}`,
      };
    });
  }, [cinemasCache.movies, tmdbMatchCache]);

  // Liga filmes em cartaz ao TMDB quando vierem do Ingresso.com
  useEffect(() => {
    (cinemasCache.movies || []).forEach((m) => {
      if (!m.tmdbId) {
        matchTitleWithTmdb({
          objectType: 'MOVIE',
          title: m.title,
          originalReleaseYear: m.year || null,
        });
      }
    });
  }, [cinemasCache.movies]);

  const activeListKey = useMemo(() => {
    if (trendScope === 'mundo') return `world-${mediaType}`;
    if (selectedPlatform === 'todas') return `all-${mediaType}`;
    return `${selectedPlatform}-${mediaType}`;
  }, [trendScope, selectedPlatform, mediaType]);

  const activeTop10 = useMemo(() => {
    const rawArr = jwCache.lists?.[activeListKey] || [];
    let filteredByMyPlats = rawArr;
    if (selectedPlatform === 'todas' && state.onlyMyPlatforms && state.myPlatforms.length > 0) {
      const allowedCodes = new Set(
        state.myPlatforms.map((pid) => jwCache.packageCodes?.[pid]).filter(Boolean)
      );
      const subset = rawArr.filter((it) => allowedCodes.has(it.matchedPackage));
      if (subset.length > 0) filteredByMyPlats = subset;
    }
    return filteredByMyPlats.slice(0, 10).map((it, idx) => enrichItem(it, activeListKey, idx));
  }, [jwCache, activeListKey, selectedPlatform, state.onlyMyPlatforms, state.myPlatforms, tmdbMatchCache, state.yesterdayRankings]);

  const fullExpandedCatalog = useMemo(() => {
    const seen = new Set();
    const out = [];
    const keys = [
      'netflix-filmes',
      'netflix-series',
      'prime-filmes',
      'prime-series',
      'apple-filmes',
      'apple-series',
      'paramount-filmes',
      'paramount-series',
    ];
    keys.forEach((k) => {
      const arr = jwCache.lists?.[k] || [];
      arr.forEach((raw, idx) => {
        const key = `${k}-${raw.jwId}`;
        if (!seen.has(key)) {
          seen.add(key);
          out.push(enrichItem(raw, k, idx));
        }
      });
    });
    return out;
  }, [jwCache, tmdbMatchCache, state.yesterdayRankings]);

  const hasActiveSearchOrFilter = useMemo(() => {
    return (
      Boolean(searchQuery.trim()) ||
      genreFilter !== 'Todos' ||
      audienceFilter !== 'todos' ||
      minRating > 0 ||
      durationFilter !== 'todas' ||
      ageRatingFilter !== 'todas' ||
      audioFilter !== 'todos' ||
      themeListFilter !== 'nenhuma' ||
      onlyReleasesWeek ||
      onlyLeavingSoon
    );
  }, [
    searchQuery,
    genreFilter,
    audienceFilter,
    minRating,
    durationFilter,
    ageRatingFilter,
    audioFilter,
    themeListFilter,
    onlyReleasesWeek,
    onlyLeavingSoon,
  ]);

  // Busca também encontra os filmes em cartaz nos cinemas de Fortaleza marcados com selo "Nos cinemas"
  const displayedList = useMemo(() => {
    if (!hasActiveSearchOrFilter) {
      return activeTop10;
    }

    const q = searchQuery.trim().toLowerCase();
    const streamingMatches = fullExpandedCatalog.filter((item) => {
      if (item.kind !== mediaType) return false;
      if (selectedPlatform !== 'todas' && item.platformId !== selectedPlatform) return false;
      if (selectedPlatform === 'todas' && state.onlyMyPlatforms && !state.myPlatforms.includes(item.platformId)) {
        return false;
      }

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
      if (minRating > 0 && (!item.tmdbRating || item.tmdbRating < minRating)) return false;
      if (durationFilter === 'ate_1h30' && det.runtimeMin && det.runtimeMin > 90) return false;
      if (durationFilter === 'maratona' && item.kind !== 'series') return false;
      if (ageRatingFilter !== 'todas' && item.ratingAge !== ageRatingFilter) return false;
      if (audioFilter === 'dublado' && !item.audioMode.toLowerCase().includes('dublado')) return false;
      if (audioFilter === 'legendado' && !item.audioMode.toLowerCase().includes('legendado')) return false;
      if (themeListFilter !== 'nenhuma' && !item.themes.includes(themeListFilter)) return false;

      if (onlyReleasesWeek || onlyLeavingSoon) {
        const matchRel = onlyReleasesWeek && item.isReleaseThisWeek;
        const matchLeav = onlyLeavingSoon && item.leavingSoon;
        if (!matchRel && !matchLeav) return false;
      }

      return true;
    });

    // Quando o usuário digita uma busca textual na aba de Filmes, inclui resultados em cartaz nos cinemas com selo "Nos cinemas"
    let cinemaMatches = [];
    if (q && mediaType === 'filmes' && selectedPlatform === 'todas') {
      cinemaMatches = enrichedCinemaMovies.filter((cm) => {
        const hay = `${cm.title} ${cm.originalTitle} ${cm.genre} ${cm.synopsis}`.toLowerCase();
        return hay.includes(q);
      });
    }

    return [...cinemaMatches, ...streamingMatches].slice(0, 30);
  }, [
    hasActiveSearchOrFilter,
    activeTop10,
    fullExpandedCatalog,
    enrichedCinemaMovies,
    mediaType,
    selectedPlatform,
    state.onlyMyPlatforms,
    state.myPlatforms,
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

  // Filmes filtrados na aba "Nos Cinemas — Fortaleza"
  const filteredCinemaMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedCinemaMovies
      .filter((movie) => {
        if (q) {
          const hay = `${movie.title} ${movie.originalTitle} ${movie.genre} ${movie.synopsis}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (selectedCinemaId !== 'todos' && cinemasCache.mode === 'live') {
          return movie.cinemas.some((c) => c.cinemaId === selectedCinemaId);
        }
        return true;
      })
      .map((movie) => {
        const selectedCinemaEntry =
          selectedCinemaId !== 'todos'
            ? movie.cinemas.find((c) => c.cinemaId === selectedCinemaId) || null
            : null;
        return { ...movie, selectedCinemaEntry };
      });
  }, [enrichedCinemaMovies, searchQuery, selectedCinemaId, cinemasCache.mode]);

  useEffect(() => {
    const rawList = jwCache.lists?.[activeListKey] || [];
    rawList.slice(0, 15).forEach((jwItem) => {
      matchTitleWithTmdb(jwItem);
    });
  }, [jwCache.lists, activeListKey]);

  useEffect(() => {
    const k = selectedPlatform === 'todas' ? `netflix-${mediaType}` : `${selectedPlatform}-${mediaType}`;
    const rawList = jwCache.lists?.[k] || [];
    rawList.slice(10, 35).forEach((jwItem) => {
      matchTitleWithTmdb(jwItem);
    });
  }, [jwCache.lists, selectedPlatform, mediaType]);

  // Busca external_ids no TMDB -> OMDb (IMDb) + detalhes (duração/elenco)
  const fetchImdbForItem = async (item, withFullDetails = false) => {
    if (!item || !item.tmdbId) return;

    const existingDet = detailsCache[item.itemKey];
    let imdbId = existingDet?.imdbId || null;

    if (imdbId && imdbCache[imdbId] && (!withFullDetails || existingDet?.hasFullDetails)) {
      return;
    }

    const lockKey = `${item.itemKey}:${withFullDetails ? 'full' : 'imdb'}`;
    if (inFlightImdbRef.current.has(lockKey)) return;
    inFlightImdbRef.current.add(lockKey);

    try {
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
              ? Number(det.runtime || item.durationMin || 0)
              : Number((det.episode_run_time && det.episode_run_time[0]) || 45);
          const durationLabel =
            item.kind === 'filmes'
              ? runtimeMin > 0
                ? `${Math.floor(runtimeMin / 60)}h ${String(runtimeMin % 60).padStart(2, '0')}m`
                : null
              : det.number_of_seasons
              ? `${det.number_of_seasons} temporada${det.number_of_seasons > 1 ? 's' : ''}`
              : null;
          const castNames = (det.credits?.cast || []).slice(0, 2).map((c) => c.name).join(', ');
          const directorObj = (det.credits?.crew || []).find((c) => c.job === 'Director');
          extraFields = {
            hasFullDetails: true,
            runtimeMin,
            durationLabel,
            actor: castNames || 'Elenco principal',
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
    } finally {
      inFlightImdbRef.current.delete(lockKey);
    }
  };

  useEffect(() => {
    const visibleSlice = activeTab === 'cinemas' ? filteredCinemaMovies.slice(0, 10) : displayedList.slice(0, 10);
    visibleSlice.forEach((item) => {
      if (item.tmdbId) fetchImdbForItem(item, activeTab === 'cinemas');
    });
  }, [displayedList, filteredCinemaMovies, activeTab]);

  // Validação de trailer via YouTube oEmbed
  const resolveAndValidateTrailer = async (item) => {
    if (!item || !item.tmdbId || trailerCache[item.itemKey]) return;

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

  const honestListHeader = useMemo(() => {
    if (jwCache.isTmdbEmergencyFallback) {
      return 'Contingência temporária (JustWatch indisponível) — fonte: TMDB';
    }
    const suffix = jwCache.isFallbackYesterday ? ' • última atualização de ontem' : '';
    if (trendScope === 'mundo') {
      return `Populares no mundo (${mediaType === 'filmes' ? 'Filmes' : 'Séries'}) — fonte: JustWatch${suffix}`;
    }
    if (selectedPlatform === 'todas') {
      return `Populares no Brasil nas suas plataformas — fonte: JustWatch${suffix}`;
    }
    const platName = PLATFORMS.find((p) => p.id === selectedPlatform)?.name || 'Streaming';
    return `Populares na ${platName} no Brasil — fonte: JustWatch${suffix}`;
  }, [jwCache.isTmdbEmergencyFallback, jwCache.isFallbackYesterday, trendScope, mediaType, selectedPlatform]);

  const brVsWorldSideBySide = useMemo(() => {
    const brList = (jwCache.lists?.[`all-${mediaType}`] || []).slice(0, 5);
    const worldList = (jwCache.lists?.[`world-${mediaType}`] || []).slice(0, 5);
    return { brList, worldList };
  }, [jwCache.lists, mediaType]);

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
      chips.push({ key: 'rel', label: 'Estreias / Recentes', clear: () => setOnlyReleasesWeek(false) });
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

  const formatHoursAgo = (iso) => {
    if (!iso) return 'Atualizado recentemente';
    const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours === 0) return 'Atualizado há menos de 1 hora';
    if (hours === 1) return 'Atualizado há 1 hora';
    return `Atualizado há ${hours} horas`;
  };

  const updatedAgoText = useMemo(
    () => formatHoursAgo(jwCache.updatedAtIso || state.lastUpdatedIso),
    [jwCache.updatedAtIso, state.lastUpdatedIso]
  );

  const cinemasUpdatedAgoText = useMemo(
    () => formatHoursAgo(cinemasCache.updatedAtIso),
    [cinemasCache.updatedAtIso]
  );

  const todayFortalezaFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  const dailyNumberOne = activeTop10[0] || fullExpandedCatalog[0] || null;

  const savedItems = useMemo(() => {
    const map = new Map();
    [...fullExpandedCatalog, ...enrichedCinemaMovies].forEach((it) => {
      if (state.savedIds.includes(it.itemKey) && !map.has(it.itemKey)) {
        map.set(it.itemKey, it);
      }
    });
    return Array.from(map.values());
  }, [fullExpandedCatalog, enrichedCinemaMovies, state.savedIds]);

  const savedAlerts = useMemo(
    () => savedItems.filter((t) => t.leavingSoon || t.move === 'new' || t.isReleaseThisWeek),
    [savedItems]
  );

  const subscriptionValueAnalysis = useMemo(() => {
    return PLATFORMS.map((plat) => {
      const savedInPlat = savedItems.filter((i) => i.platformId === plat.id).length;
      const watchedInPlat = fullExpandedCatalog.filter(
        (i) => i.platformId === plat.id && state.watchedIds.includes(i.itemKey)
      ).length;
      const platListCount = (jwCache.lists?.[`${plat.id}-${mediaType}`] || []).length;
      const score = savedInPlat * 2 + watchedInPlat + Math.min(10, platListCount);
      const costPerInterest = score > 0 ? (plat.priceMonthly / score).toFixed(2) : null;
      return { ...plat, savedInPlat, watchedInPlat, platListCount, score, costPerInterest };
    }).sort((a, b) => b.score - a.score);
  }, [savedItems, fullExpandedCatalog, state.watchedIds, jwCache.lists, mediaType]);

  const recommendations = useMemo(() => {
    const baseItem = fullExpandedCatalog.find((t) => state.watchedIds.includes(t.itemKey)) || activeTop10[0];
    if (!baseItem) return { basedOn: null, items: [] };
    const sim = fullExpandedCatalog
      .filter(
        (t) =>
          t.itemKey !== baseItem.itemKey &&
          !state.watchedIds.includes(t.itemKey) &&
          t.genre === baseItem.genre
      )
      .slice(0, 4);
    return { basedOn: baseItem, items: sim };
  }, [fullExpandedCatalog, state.watchedIds, activeTop10]);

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
    let pool = fullExpandedCatalog.filter((t) => allowed.includes(t.platformId));
    if (quizStep.mood === 'rir') pool = pool.filter((t) => t.mood.includes('rir'));
    if (quizStep.mood === 'suspense') pool = pool.filter((t) => t.mood.includes('suspense'));
    if (quizStep.mood === 'acao') pool = pool.filter((t) => t.mood.includes('acao'));
    if (quizStep.company === 'casal') pool = pool.filter((t) => t.audience.includes('casal'));
    if (quizStep.company === 'familia') pool = pool.filter((t) => t.audience.includes('familia'));
    if (quizStep.company === 'criancas') pool = pool.filter((t) => t.audience.includes('criancas'));
    if (!pool.length) pool = fullExpandedCatalog.filter((t) => allowed.includes(t.platformId));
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

  const renderRatingsRow = (item, isDetail = false) => {
    const imdbInfo = getImdbInfoForItem(item);
    const hasTmdbRating = typeof item.tmdbRating === 'number' && item.tmdbRating > 0;
    const criticPct = hasTmdbRating ? Math.round(item.tmdbRating * 10) : null;

    if (!imdbInfo && !hasTmdbRating) {
      return (
        <div className={`mt-1 text-[11px] font-semibold ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
          {item.isInCinema ? 'Em cartaz em Fortaleza' : 'JustWatch Brasil'} • Sem nota cadastrada
        </div>
      );
    }

    if (isDetail) {
      return (
        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-extrabold">
          {imdbInfo && (
            <>
              <span className="text-amber-400">
                IMDb {imdbInfo.rating} {imdbInfo.votesFormatted ? `(${imdbInfo.votesFormatted})` : ''}
              </span>
              {hasTmdbRating && <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>}
            </>
          )}
          {hasTmdbRating && (
            <>
              <span className={isDark ? 'text-zinc-200' : 'text-slate-800'}>
                Público ★ {item.tmdbRating.toFixed(1)} (TMDB)
              </span>
              <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
              <span className={isDark ? 'text-zinc-300' : 'text-slate-700'}>
                Crítica {criticPct}%
              </span>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] font-bold">
        {imdbInfo && (
          <>
            <span className="text-amber-400">IMDb {imdbInfo.rating} ★</span>
            {hasTmdbRating && <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>}
          </>
        )}
        {hasTmdbRating && (
          <>
            <span className={isDark ? 'text-zinc-200' : 'text-slate-800'}>
              Público ★ {item.tmdbRating.toFixed(1)} (TMDB)
            </span>
            <span className={isDark ? 'text-zinc-500' : 'text-slate-400'}>•</span>
            <span className={isDark ? 'text-zinc-400' : 'text-slate-600'}>
              Crítica {criticPct}%
            </span>
          </>
        )}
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
    ctx.fillText('DEZ MAIS AONDE • FORTALEZA / BR', 76, 130);

    if (mode === 'single' && singleItem) {
      const imdbInfo = getImdbInfoForItem(singleItem);
      const ratingLabel = imdbInfo
        ? `IMDb ${imdbInfo.rating}${singleItem.tmdbRating ? ` • TMDB ${singleItem.tmdbRating.toFixed(1)}` : ''}`
        : singleItem.tmdbRating
        ? `TMDB ${singleItem.tmdbRating.toFixed(1)}`
        : singleItem.platformName;

      ctx.fillStyle = '#22C55E';
      ctx.font = '800 34px system-ui, sans-serif';
      ctx.fillText(
        singleItem.isInCinema ? 'NOS CINEMAS • FORTALEZA' : `#${singleItem.rank} • ${singleItem.platformName}`,
        76,
        210
      );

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
        ctx.fillText(`${it.platformName}${it.year ? ` • ${it.year}` : ''}`, 76, y + 42);
        y += 120;
      });
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 56px system-ui, sans-serif';
      ctx.fillText(`Populares ${mediaType === 'filmes' ? 'Filmes' : 'Séries'} (BR)`, 76, 220);

      let y = 350;
      displayedList.slice(0, 10).forEach((it, i) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 32px system-ui, sans-serif';
        ctx.fillText(`#${i + 1} ${it.title.slice(0, 28)} (${it.platformName})`, 76, y);
        y += 125;
      });
    }

    ctx.fillStyle = '#71717A';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(`Ranking: JustWatch • Cinemas: Ingresso.com • Pôsteres/Notas: TMDB & OMDb`, 76, 1820);

    const a = document.createElement('a');
    a.download =
      mode === 'single' && singleItem
        ? `dez-mais-${singleItem.jwId || singleItem.ingressoId}.png`
        : mode === 'watchlist'
        ? 'minha-lista-dez-mais.png'
        : `populares-${mediaType}-br.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Imagem gerada para WhatsApp e Instagram!');
  };

  const renderMoveBadge = (item) => {
    if (item.isInCinema) {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-zinc-950">
          NOS CINEMAS
        </span>
      );
    }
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
    const source = activeTop10.filter((x) => x.tmdbMatched);
    if (source.length < 3) return [];
    return source.slice(0, 6).map((target) => {
      const others = source.filter((x) => x.jwId !== target.jwId).slice(0, 2);
      const options = [target.title, ...others.map((o) => o.title)].sort();
      return {
        clue: target.synopsis,
        hint: `${target.platformName} • ${target.genre}`,
        answer: target.title,
        options,
      };
    });
  }, [activeTop10]);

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
                Populares no Brasil hoje, e onde assistir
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
              title="Compartilhar ranking"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra de status */}
        <div
          className={`border-t px-4 py-1.5 text-[11px] ${
            isDark ? 'bg-zinc-900/90 border-zinc-800/80 text-zinc-400' : 'bg-slate-100 border-slate-200 text-slate-600'
          }`}
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <span className="truncate">
              <strong className={isDark ? 'text-amber-400' : 'text-amber-700'}>
                {activeTab === 'cinemas' ? cinemasUpdatedAgoText : updatedAgoText}
              </strong>{' '}
              • {activeTab === 'cinemas' ? 'Fortaleza / CE' : 'Sincronização diária às 06:00 (Brasília)'}
            </span>
            <button
              onClick={() => {
                syncJustWatchRankings(true);
                syncFortalezaCinemas(true);
              }}
              disabled={loadingCatalog || loadingCinemas}
              className="inline-flex items-center gap-1 text-amber-500 font-bold shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${loadingCatalog || loadingCinemas ? 'animate-spin' : ''}`} />
              <span>{loadingCatalog || loadingCinemas ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* ============================================================
            ABA 1: TOP 10 HOJE (STREAMING)
           ============================================================ */}
        {activeTab === 'top10' && (
          <>
            {jwCache.isFallbackYesterday && (
              <div className="rounded-2xl p-3 border border-amber-400/40 bg-amber-500/10 text-amber-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Última atualização de ontem:</strong> o JustWatch não respondeu agora; exibindo a última lista salva.
                </span>
              </div>
            )}

            {!state.changedTodayBannerDismissed && !jwCache.isFallbackYesterday && (
              <div
                className={`rounded-2xl p-3 border flex items-center justify-between gap-3 text-xs ${
                  isDark ? 'bg-amber-500/10 border-amber-400/30 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>O ranking mudou hoje!</strong> Populares no Brasil atualizados via JustWatch.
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

            {/* 1. Destaque Nº 1 do Dia + Desafio do Mês */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dailyNumberOne && (
                <div
                  onClick={() => handleOpenDetail(dailyNumberOne)}
                  className={`rounded-3xl p-4 border flex items-center justify-between gap-3 cursor-pointer transition hover:border-amber-400/60 ${cardClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={dailyNumberOne.posterUrl || dailyNumberOne.fallbackPoster}
                      alt={dailyNumberOne.title}
                      className="w-11 h-16 rounded-xl object-cover shrink-0 bg-zinc-800"
                    />
                    <div className="min-w-0">
                      <span className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${dailyNumberOne.platformBadgeBg}`}>
                        Nº 1 Hoje • {dailyNumberOne.platformName}
                      </span>
                      <p className="font-extrabold text-sm truncate mt-1">{dailyNumberOne.title}</p>
                      <p className={`text-[11px] ${mutedClass}`}>
                        {dailyNumberOne.year || dailyNumberOne.genre}
                        {dailyNumberOne.tmdbRating ? ` • ★ ${dailyNumberOne.tmdbRating.toFixed(1)}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-amber-400 shrink-0">Ver →</span>
                </div>
              )}

              <div className={`rounded-3xl p-4 border flex flex-col justify-between ${cardClass}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4" /> Desafio do Mês
                  </span>
                  <span className="font-extrabold">
                    {stats.watchedCount}/{stats.goal} ({stats.pct}%)
                  </span>
                </div>
                <div className={`w-full h-2.5 rounded-full overflow-hidden my-2.5 ${isDark ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${stats.pct}%` }} />
                </div>
                <p className={`text-[11px] ${mutedClass}`}>
                  {stats.remaining === 0
                    ? 'Meta da maratona concluída!'
                    : `Faltam ${stats.remaining} para completar a maratona`}
                </p>
              </div>
            </div>

            {/* 2. Central de Descoberta: Plataformas, Tipo, Busca e Atalhos Rápidos */}
            <div className={`rounded-3xl p-4 border space-y-3.5 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setState((prev) => ({ ...prev, onlyMyPlatforms: !prev.onlyMyPlatforms }))}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold text-[11px]"
                  >
                    {state.onlyMyPlatforms ? `Minhas assinaturas (${state.myPlatforms.length})` : 'Todas as 4'}
                  </button>
                  <button
                    onClick={() => setTrendScope((s) => (s === 'brasil' ? 'mundo' : 'brasil'))}
                    className={`px-3 py-1.5 rounded-xl border font-bold text-[11px] inline-flex items-center gap-1 ${
                      isDark ? 'bg-zinc-800/90 border-zinc-700 text-zinc-200' : 'bg-slate-100 border-slate-300 text-slate-800'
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
                    className={`px-3 py-1.5 rounded-xl border font-bold text-[11px] transition ${
                      onlyReleasesWeek ? 'bg-emerald-500 text-zinc-950 border-emerald-500' : ''
                    }`}
                  >
                    Estreias / Recentes
                  </button>
                  <button
                    onClick={() => setOnlyLeavingSoon((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl border font-bold text-[11px] transition ${
                      onlyLeavingSoon ? 'bg-rose-500 text-white border-rose-500' : ''
                    }`}
                  >
                    Saindo em breve
                  </button>
                </div>
              </div>

              {/* Seletor de Plataforma */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedPlatform('todas')}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border transition ${
                    selectedPlatform === 'todas'
                      ? 'bg-amber-400 text-zinc-950 border-amber-400'
                      : isDark
                      ? 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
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
                      className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border transition ${
                        active
                          ? 'bg-amber-400 text-zinc-950 border-amber-400'
                          : isDark
                          ? 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {plat.name}
                    </button>
                  );
                })}
              </div>

              {/* Filmes vs Séries + Campo de Busca */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className={`grid grid-cols-2 p-1 rounded-2xl border text-xs font-extrabold ${isDark ? 'bg-zinc-950/70 border-zinc-800' : 'bg-slate-100 border-slate-200'}`}>
                  <button
                    onClick={() => setMediaType('filmes')}
                    className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
                      mediaType === 'filmes' ? 'bg-amber-400 text-zinc-950' : mutedClass
                    }`}
                  >
                    <Film className="w-4 h-4" /> Top 10 Filmes
                  </button>
                  <button
                    onClick={() => setMediaType('series')}
                    className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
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
                    placeholder="Buscar no streaming e nos cinemas de Fortaleza..."
                    className={`w-full border rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden focus:border-amber-400 ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Faixa de Público */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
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
                      className={`px-3 py-1.5 rounded-full font-bold text-[11px] flex items-center gap-1.5 border transition ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                          : isDark
                          ? 'bg-zinc-950/50 border-zinc-800 text-zinc-400'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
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
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border ${cardClass}`}
                  >
                    <option value="todas">Todas idades</option>
                    <option value="3-6">3–6 anos</option>
                    <option value="7-10">7–10 anos</option>
                    <option value="11+">11+ anos</option>
                  </select>
                )}
              </div>

              {/* Divisória sutil + Gêneros, Selects e Listas Prontas */}
              <div className={`pt-3 border-t space-y-2.5 text-xs ${isDark ? 'border-zinc-800/80' : 'border-slate-200/80'}`}>
                <div className="flex flex-wrap gap-1.5">
                  {['Todos', 'Ação', 'Comédia', 'Drama', 'Suspense', 'Terror', 'Animação', 'Romance', 'Documentário'].map(
                    (g) => (
                      <button
                        key={g}
                        onClick={() => setGenreFilter(g)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition ${
                          genreFilter === g
                            ? 'bg-amber-400 text-zinc-950'
                            : isDark
                            ? 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
                    className={`px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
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
                    className={`px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <option value="todas">Duração: Todas</option>
                    <option value="ate_1h30">Até 1h30</option>
                    <option value="maratona">Maratona (Séries)</option>
                  </select>

                  <select
                    value={ageRatingFilter}
                    onChange={(e) => setAgeRatingFilter(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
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
                    className={`px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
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
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                        themeListFilter === th.id
                          ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                          : isDark
                          ? 'border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Barra de contexto da lista ativa */}
            <div className={`rounded-2xl px-4 py-2.5 border text-xs font-bold flex items-center justify-between gap-2 ${cardClass}`}>
              <span>{honestListHeader}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-400 text-[11px] font-extrabold shrink-0">
                {displayedList.length} {displayedList.length === 1 ? 'título' : 'títulos'}
              </span>
            </div>

            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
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

            {/* Grade do Top 10 / Resultados */}
            {loadingCatalog && displayedList.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`rounded-3xl border p-4 h-44 animate-pulse ${cardClass}`} />
                ))}
              </div>
            ) : displayedList.length === 0 ? (
              <div className={`rounded-3xl p-6 border text-center space-y-3 ${cardClass}`}>
                <p className="font-extrabold text-sm">Nenhum título encontrado para esta combinação</p>
                <button
                  onClick={clearAllFilters}
                  className="bg-amber-400 text-zinc-950 font-extrabold text-xs px-4 py-2 rounded-xl"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayedList.map((item, idx) => {
                  const isSaved = state.savedIds.includes(item.itemKey);
                  const isWatched = state.watchedIds.includes(item.itemKey);
                  const isTrailerOpen = embeddedTrailerKey === item.uniqueKey;
                  const trailerState = trailerCache[item.itemKey];
                  const isEmbedBroken = Boolean(brokenEmbedKeys[item.uniqueKey]);
                  const votesCount = state.votes[item.itemKey] || 0;
                  const det = detailsCache[item.itemKey] || {};
                  const positionNumber = hasActiveSearchOrFilter ? item.rank : idx + 1;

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
                            src={item.posterUrl || item.fallbackPoster}
                            alt={item.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = item.fallbackPoster;
                            }}
                            className="w-full h-full object-cover"
                          />
                          {!item.isInCinema && (
                            <div className="absolute top-1.5 left-1.5 w-8 h-8 rounded-xl bg-zinc-950/90 border border-amber-400/60 text-amber-400 font-black text-sm flex items-center justify-center">
                              {positionNumber}º
                            </div>
                          )}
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
                              {item.genre}
                              {item.year ? ` • ${item.year}` : ''}
                              {det.durationLabel ? ` • ${det.durationLabel}` : ''}
                            </p>

                            {renderRatingsRow(item, false)}

                            <p className={`text-xs mt-1.5 line-clamp-2 ${mutedClass}`}>
                              {item.synopsis}
                            </p>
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
                            {item.isInCinema ? 'Sessões' : 'Detalhes'}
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
                          {!item.tmdbId ? (
                            <div className="p-3 flex items-center justify-between gap-2 text-xs">
                              <span>Buscar trailer oficial no YouTube:</span>
                              <a
                                href={item.youtubeSearchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 bg-amber-400 text-zinc-950 font-extrabold px-3 py-1.5 rounded-lg"
                              >
                                Abrir no YouTube <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          ) : !trailerState ? (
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
                                src={item.posterUrl || item.fallbackPoster}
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

            {/* Comparação lado a lado: Em alta no Brasil vs no mundo */}
            {brVsWorldSideBySide.brList.length > 0 && brVsWorldSideBySide.worldList.length > 0 && (
              <section className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
                <h2 className="font-extrabold text-sm">
                  Em alta no Brasil vs no mundo ({mediaType === 'filmes' ? 'Filmes' : 'Séries'} — fonte: JustWatch)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="font-extrabold text-emerald-400 mb-1.5">🇧🇷 Top 5 Brasil hoje</p>
                    {brVsWorldSideBySide.brList.map((it, i) => (
                      <p key={`br-${it.jwId}`} className={`py-0.5 ${mutedClass}`}>
                        <strong>#{i + 1}</strong> {it.title} {it.originalReleaseYear ? `(${it.originalReleaseYear})` : ''}
                      </p>
                    ))}
                  </div>
                  <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="font-extrabold text-sky-400 mb-1.5">🌎 Top 5 Mundo hoje</p>
                    {brVsWorldSideBySide.worldList.map((it, i) => (
                      <p key={`wd-${it.jwId}`} className={`py-0.5 ${mutedClass}`}>
                        <strong>#{i + 1}</strong> {it.title} {it.originalReleaseYear ? `(${it.originalReleaseYear})` : ''}
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Recomendados para você */}
            {recommendations.basedOn && recommendations.items.length > 0 && (
              <section className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
                <div>
                  <h2 className="font-extrabold text-sm">
                    Recomendados para você • Porque você viu "{recommendations.basedOn.title}"
                  </h2>
                  <p className={`text-xs ${mutedClass}`}>Sugestões do catálogo atualizado</p>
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
                      <img
                        src={rec.posterUrl || rec.fallbackPoster}
                        alt={rec.title}
                        className="w-12 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${rec.platformBadgeBg}`}>
                          {rec.platformName}
                        </span>
                        <p className="font-bold text-xs truncate mt-1">{rec.title}</p>
                        <p className={`text-[11px] ${mutedClass}`}>
                          {rec.genre}{rec.year ? ` • ${rec.year}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <footer className={`text-center text-[11px] py-3 font-semibold ${mutedClass}`}>
              Ranking: JustWatch • Pôsteres e notas: TMDB • Nota IMDb: OMDb
            </footer>
          </>
        )}

        {/* ============================================================
            NOVA SEÇÃO: "NOS CINEMAS — FORTALEZA"
           ============================================================ */}
        {activeTab === 'cinemas' && (
          <section className="space-y-4">
            {/* Topo da seção: "Em cartaz em Fortaleza" + data de hoje + "Atualizado há X horas" */}
            <div className={`rounded-3xl p-4 border space-y-2 ${cardClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-black text-base flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-amber-400" />
                    <span>Em cartaz em Fortaleza</span>
                  </h2>
                  <p className={`text-xs mt-0.5 ${mutedClass}`}>
                    Hoje ({todayFortalezaFormatted}) • {cinemasUpdatedAgoText}
                  </p>
                </div>

                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-400/20 text-amber-400 border border-amber-400/40">
                  {cinemasCache.mode === 'live'
                    ? 'Em cartaz hoje em Fortaleza — fonte: Ingresso.com'
                    : 'Em cartaz no Brasil — fonte: TMDB'}
                </span>
              </div>

              {cinemasCache.isFallbackYesterday && (
                <p className="text-xs text-amber-400 font-bold">
                  Aviso: última atualização de ontem exibida do cache local.
                </p>
              )}

              {/* Aviso do Plano B quando a API do Ingresso.com não responder */}
              {cinemasCache.mode === 'plan_b' && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/40 text-amber-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>Horários ao vivo indisponíveis no momento — confira no Ingresso.com.</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Busca rápida dentro de Nos Cinemas */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar filme em cartaz em Fortaleza..."
                className={`w-full border rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:outline-hidden focus:border-amber-400 ${cardClass}`}
              />
            </div>

            {/* Filtro por cinema: todas as opções visíveis de uma vez sem barra de rolagem horizontal */}
            <div className="space-y-2">
              <p className={`text-[11px] font-bold ${mutedClass}`}>
                Filtrar por cinema de Fortaleza (8 comerciais + 2 salas de arte):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCinemaId('todos')}
                  className={`px-3 py-2 rounded-2xl text-xs font-extrabold border transition ${
                    selectedCinemaId === 'todos'
                      ? 'bg-amber-400 text-zinc-950 border-amber-400'
                      : `${cardClass} hover:border-amber-400/50`
                  }`}
                >
                  Todos (10 cinemas)
                </button>
                {VERIFIED_FORTALEZA_CINEMAS.map((cin) => {
                  const active = selectedCinemaId === cin.id;
                  return (
                    <button
                      key={cin.id}
                      onClick={() => setSelectedCinemaId(cin.id)}
                      className={`px-3 py-2 rounded-2xl text-xs font-extrabold text-left border transition ${
                        active
                          ? 'bg-amber-400 text-zinc-950 border-amber-400'
                          : `${cardClass} hover:border-amber-400/50`
                      }`}
                    >
                      {cin.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lista de filmes em cartaz */}
            {loadingCinemas && filteredCinemaMovies.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={`rounded-3xl border p-4 h-44 animate-pulse ${cardClass}`} />
                ))}
              </div>
            ) : filteredCinemaMovies.length === 0 ? (
              <div className={`rounded-3xl p-6 border text-center space-y-2 ${cardClass}`}>
                <p className="font-bold text-sm">Nenhum filme encontrado para este filtro de cinema</p>
                <button
                  onClick={() => {
                    setSelectedCinemaId('todos');
                    setSearchQuery('');
                  }}
                  className="bg-amber-400 text-zinc-950 font-extrabold text-xs px-4 py-2 rounded-xl"
                >
                  Ver todos os cinemas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCinemaMovies.map((movie) => {
                  const det = detailsCache[movie.itemKey] || {};
                  const isTrailerOpen = embeddedTrailerKey === movie.uniqueKey;
                  const trailerState = trailerCache[movie.itemKey];
                  const isEmbedBroken = Boolean(brokenEmbedKeys[movie.uniqueKey]);
                  const durationText =
                    det.durationLabel ||
                    (movie.durationMin
                      ? `${Math.floor(movie.durationMin / 60)}h ${String(movie.durationMin % 60).padStart(2, '0')}m`
                      : null);

                  return (
                    <div
                      key={movie.uniqueKey}
                      className={`rounded-3xl border p-3.5 space-y-3 ${cardClass}`}
                    >
                      <div className="flex gap-3.5">
                        <div
                          onClick={() => handleOpenDetail(movie)}
                          className="relative w-24 h-36 rounded-2xl overflow-hidden shrink-0 cursor-pointer bg-zinc-800"
                        >
                          <img
                            src={movie.posterUrl || movie.fallbackPoster}
                            alt={movie.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = movie.fallbackPoster;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                              {movie.ratingAge ? (
                                <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-100 font-black text-[10px]">
                                  Classificação: {movie.ratingAge}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-400 font-extrabold text-[10px]">
                                  Em cartaz
                                </span>
                              )}

                              {movie.cinemasCount > 0 && (
                                <span className="text-[10px] font-bold text-emerald-400">
                                  Em {movie.cinemasCount} {movie.cinemasCount === 1 ? 'cinema' : 'cinemas'} de Fortaleza
                                </span>
                              )}
                            </div>

                            <h3
                              onClick={() => handleOpenDetail(movie)}
                              className="font-extrabold text-sm leading-snug mt-1.5 cursor-pointer hover:text-amber-400"
                            >
                              {movie.title}
                            </h3>

                            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                              {movie.genre}
                              {movie.year ? ` • ${movie.year}` : ''}
                              {durationText ? ` • ${durationText}` : ''}
                            </p>

                            {renderRatingsRow(movie, false)}

                            <p className={`text-xs mt-1.5 line-clamp-2 ${mutedClass}`}>
                              {movie.synopsis}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Quando um cinema específico está selecionado no modo ao vivo, mostra as sessões daquele cinema */}
                      {movie.selectedCinemaEntry && movie.selectedCinemaEntry.sessions.length > 0 && (
                        <div className={`p-2.5 rounded-2xl border space-y-1.5 text-xs ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                          <p className="font-bold text-amber-400">
                            Sessões em {movie.selectedCinemaEntry.name}:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {movie.selectedCinemaEntry.sessions.map((ses, sIdx) => {
                              const past = isSessionPastBrasilia(ses);
                              return (
                                <a
                                  key={sIdx}
                                  href={ses.buyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                                    past
                                      ? 'opacity-40 line-through pointer-events-none border-zinc-700 text-zinc-500'
                                      : 'border-amber-400/50 bg-amber-400/10 text-amber-300 hover:bg-amber-400 hover:text-zinc-950'
                                  }`}
                                >
                                  {ses.isTomorrow ? `Amanhã ${ses.time}` : ses.time}
                                  {ses.room ? ` • ${ses.room}` : ''}
                                  {ses.format ? ` (${ses.format})` : ''}
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Ações do card de cinema */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-zinc-800/70 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenDetail(movie)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                          >
                            Ver cinemas e horários
                          </button>
                          <button
                            onClick={() => handleOpenTrailer(movie)}
                            className={`px-2.5 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              isTrailerOpen ? 'bg-rose-500 text-white border-rose-500' : ''
                            }`}
                          >
                            <Play className="w-3 h-3" /> Trailer
                          </button>
                        </div>

                        <a
                          href={movie.ingressoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold inline-flex items-center gap-1"
                        >
                          <Ticket className="w-3 h-3" /> Comprar ingresso
                        </a>
                      </div>

                      {isTrailerOpen && (
                        <div className="rounded-2xl overflow-hidden border border-zinc-700 bg-black p-2 space-y-2">
                          {!movie.tmdbId ? (
                            <div className="p-3 flex items-center justify-between gap-2 text-xs">
                              <span>Buscar trailer oficial no YouTube:</span>
                              <a
                                href={movie.youtubeSearchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 bg-amber-400 text-zinc-950 font-extrabold px-3 py-1.5 rounded-lg"
                              >
                                Abrir no YouTube <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          ) : !trailerState ? (
                            <div className="py-6 text-center text-xs text-zinc-400">
                              Validando trailer oficial no YouTube...
                            </div>
                          ) : trailerState.status === 'valid' && trailerState.videoId && !isEmbedBroken ? (
                            <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-950">
                              <iframe
                                title={`Trailer ${movie.title}`}
                                src={`https://www.youtube-nocookie.com/embed/${trailerState.videoId}?rel=0`}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                onError={() =>
                                  setBrokenEmbedKeys((prev) => ({ ...prev, [movie.uniqueKey]: true }))
                                }
                              />
                            </div>
                          ) : (
                            <div className="relative rounded-xl overflow-hidden bg-zinc-900 flex items-center gap-3 p-3">
                              <img
                                src={movie.posterUrl || movie.fallbackPoster}
                                alt={movie.title}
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
                                      : movie.youtubeSearchUrl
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


            {/* Comparação lado a lado: Em cartaz em Fortaleza vs no mundo */}
            {enrichedCinemaMovies.length > 0 && (cinemasCache.worldMovies || []).length > 0 && (
              <section className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
                <h2 className="font-extrabold text-sm">
                  Em cartaz em Fortaleza vs no mundo ({cinemasCache.mode === 'live' ? 'Ingresso.com & TMDB' : 'fonte: TMDB'})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="font-extrabold text-emerald-400 mb-1.5">🇧🇷 Top 5 em cartaz hoje (Fortaleza)</p>
                    {enrichedCinemaMovies.slice(0, 5).map((it, i) => (
                      <p
                        key={`fort-${it.uniqueKey}`}
                        onClick={() => handleOpenDetail(it)}
                        className={`py-0.5 cursor-pointer hover:text-amber-400 ${mutedClass}`}
                      >
                        <strong>#{i + 1}</strong> {it.title} {it.year ? `(${it.year})` : ''}
                      </p>
                    ))}
                  </div>
                  <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                    <p className="font-extrabold text-sky-400 mb-1.5">🌎 Top 5 nos cinemas (Mundo hoje)</p>
                    {(cinemasCache.worldMovies || []).slice(0, 5).map((it, i) => (
                      <p key={`cin-wd-${it.id}`} className={`py-0.5 ${mutedClass}`}>
                        <strong>#{i + 1}</strong> {it.title} {it.year ? `(${it.year})` : ''}
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <footer className={`text-center text-[11px] py-3 font-semibold ${mutedClass}`}>
              Sessões: Ingresso.com • Pôsteres e notas: TMDB & OMDb
            </footer>
          </section>
        )}

        {/* ============================================================
            ABA 3: MINHA LISTA & AVISOS
           ============================================================ */}
        {activeTab === 'minhalista' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base">Minha Lista & Avisos</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Começa vazia • Salve títulos para acompanhar alertas
                </p>
              </div>
              <div className="flex items-center gap-2">
                {savedItems.length === 0 && activeTop10.length >= 3 && (
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        savedIds: activeTop10.slice(0, 3).map((x) => x.itemKey),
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
                      <img
                        src={item.posterUrl || item.fallbackPoster}
                        alt={item.title}
                        className="w-12 h-16 rounded-xl object-cover shrink-0"
                      />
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
                      {activeTop10[idx]?.title || 'Aguardando sincronização'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            ABA 4: PLATAFORMAS & COMPARADOR
           ============================================================ */}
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
              <h3 className="font-extrabold text-sm">Vale a assinatura? (Comparador)</h3>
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
                        {row.platListCount} títulos no catálogo BR • {row.savedInPlat} na Minha Lista • {row.watchedInPlat} vistos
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

        {/* ============================================================
            ABA 5: MAIS (QUIZ, CALENDÁRIO, CONVITE)
           ============================================================ */}
        {activeTab === 'mais' && (
          <section className="space-y-4">
            <div className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
              <h2 className="font-extrabold text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" /> Destaques do Ranking & Lançamentos
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-emerald-400 mb-1">Top 5 Populares no Brasil hoje</p>
                  {activeTop10.slice(0, 5).map((t, i) => (
                    <p key={t.uniqueKey} className={mutedClass}>
                      • #{i + 1} {t.title} ({t.platformName})
                    </p>
                  ))}
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-amber-400 mb-1">Em cartaz em Fortaleza hoje</p>
                  {enrichedCinemaMovies.slice(0, 5).map((t) => (
                    <p key={`cal-${t.uniqueKey}`} className={mutedClass}>
                      • {t.title}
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
                  const txt = 'Veja o que está popular hoje no streaming e nos cinemas de Fortaleza: Dez Mais Aonde!';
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

      {/* Navegação Inferior (mantém as abas atuais + nova aba "Nos Cinemas") */}
      <nav
        className={`fixed bottom-0 inset-x-0 border-t backdrop-blur-md z-30 ${
          isDark ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 py-2 text-[10px] sm:text-[11px] font-bold">
          <button
            onClick={() => setActiveTab('top10')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'top10' ? 'text-amber-400' : mutedClass}`}
          >
            <Flame className="w-5 h-5" />
            <span>Top 10 Hoje</span>
          </button>

          <button
            onClick={() => setActiveTab('cinemas')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'cinemas' ? 'text-amber-400' : mutedClass}`}
          >
            <Ticket className="w-5 h-5" />
            <span>Nos Cinemas</span>
          </button>

          <button
            onClick={() => setActiveTab('minhalista')}
            className={`relative flex flex-col items-center gap-1 ${activeTab === 'minhalista' ? 'text-amber-400' : mutedClass}`}
          >
            <Bookmark className="w-5 h-5" />
            <span>Minha Lista</span>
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

      {/* MODAL DETALHE DO TÍTULO (STREAMING OU NOS CINEMAS EM FORTALEZA) */}
      {detailItem && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className={`w-full max-w-lg rounded-3xl border p-5 space-y-3.5 max-h-[90vh] overflow-y-auto text-xs ${cardClass}`}>
            {(() => {
              const det = detailsCache[detailItem.itemKey] || {};
              const trState = trailerCache[detailItem.itemKey];
              const durationText =
                det.durationLabel ||
                (detailItem.durationMin
                  ? `${Math.floor(detailItem.durationMin / 60)}h ${String(detailItem.durationMin % 60).padStart(2, '0')}m`
                  : '');

              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <img
                        src={detailItem.posterUrl || detailItem.fallbackPoster}
                        alt={detailItem.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = detailItem.fallbackPoster;
                        }}
                        className="w-16 h-24 rounded-xl object-cover shrink-0"
                      />
                      <div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${detailItem.platformBadgeBg}`}>
                          {detailItem.isInCinema
                            ? 'Em cartaz em Fortaleza'
                            : `${detailItem.platformName} • #${detailItem.rank} JustWatch`}
                        </span>
                        <h3 className="font-black text-base mt-1">{detailItem.title}</h3>
                        <p className={mutedClass}>
                          {detailItem.genre}
                          {detailItem.year ? ` • ${detailItem.year}` : ''}
                          {durationText ? ` • ${durationText}` : ''}
                          {detailItem.ratingAge ? ` • Classificação ${detailItem.ratingAge}` : ''}
                        </p>
                        {renderRatingsRow(detailItem, true)}
                      </div>
                    </div>
                    <button onClick={() => setDetailItem(null)} className="p-1.5 rounded-full bg-zinc-800 text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed">{detailItem.synopsis}</p>

                  {/* Seção específica quando o filme está "Nos Cinemas — Fortaleza" */}
                  {detailItem.isInCinema ? (
                    <div className={`p-3 rounded-2xl border space-y-2.5 ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-amber-400">
                          Cinemas em Fortaleza ({detailItem.cinemas.length > 0 ? detailItem.cinemas.length : VERIFIED_FORTALEZA_CINEMAS.length})
                        </p>
                        <a
                          href={detailItem.ingressoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 text-zinc-950 font-extrabold text-[11px]"
                        >
                          Comprar ingresso
                        </a>
                      </div>

                      {detailItem.cinemas.length > 0 ? (
                        <div className="space-y-2">
                          {detailItem.cinemas.map((c) => (
                            <div key={c.cinemaId} className="p-2.5 rounded-xl border border-zinc-800 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <p className="font-bold">{c.name}</p>
                                  <p className={`text-[11px] ${mutedClass}`}>{c.venue}</p>
                                </div>
                                <a
                                  href={c.sessions[0]?.buyUrl || detailItem.ingressoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1 rounded-lg bg-amber-400 text-zinc-950 font-extrabold text-[11px] shrink-0"
                                >
                                  Comprar ingresso
                                </a>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {c.sessions.map((ses, idx) => {
                                  const past = isSessionPastBrasilia(ses);
                                  return (
                                    <a
                                      key={idx}
                                      href={ses.buyUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                                        past
                                          ? 'opacity-40 line-through pointer-events-none border-zinc-700 text-zinc-500'
                                          : 'border-amber-400/40 text-amber-300'
                                      }`}
                                    >
                                      {ses.isTomorrow ? `Amanhã ${ses.time}` : ses.time}
                                      {ses.room ? ` • ${ses.room}` : ''}
                                      {ses.format ? ` (${ses.format})` : ''}
                                    </a>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className={mutedClass}>
                            Horários ao vivo indisponíveis no momento — escolha um cinema de Fortaleza abaixo para conferir no Ingresso.com:
                          </p>
                          <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto">
                            {VERIFIED_FORTALEZA_CINEMAS.map((cin) => (
                              <div key={cin.id} className="flex items-center justify-between py-1 border-b border-zinc-800/60">
                                <span>{cin.name}</span>
                                <a
                                  href={cin.ingressoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-amber-400 font-bold"
                                >
                                  Ingresso.com →
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                      {det.actor && (
                        <p className={mutedClass}>
                          Elenco / Direção: {det.actor} • Dir.: {det.director}
                        </p>
                      )}
                      <p className={mutedClass}>
                        Onde assistir: {detailItem.platformName} (Ranking JustWatch Brasil)
                      </p>
                    </div>
                  )}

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
                      Abrir Trailer no YouTube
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
                  if (!activeTop10.length) return;
                  const pick = activeTop10[new Date().getDate() % activeTop10.length];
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
                <img
                  src={surpriseResult.posterUrl || surpriseResult.fallbackPoster}
                  alt={surpriseResult.title}
                  className="w-14 h-20 rounded-xl object-cover shrink-0"
                />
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
                {shareSingleItem ? `Compartilhar: ${shareSingleItem.title}` : 'Compartilhar Populares de Hoje'}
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
                    ? `Olha esse destaque no *Dez Mais Aonde*: *${shareSingleItem.title}* (${shareSingleItem.platformName})!`
                    : `Confira os *Populares de Hoje* no streaming e nos cinemas de Fortaleza pelo *Dez Mais Aonde*!`;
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
