import React, { useState, useEffect, useMemo } from 'react';
import {
  Play, Flame, Tv, Film, Search, Sparkles, Bookmark, BookmarkCheck,
  Share2, Bell, AlertCircle, RefreshCw, Check, X, ArrowUp, ArrowDown,
  Minus, Star, Clock, Layers, Users, Heart, Baby, ExternalLink, Download,
  SlidersHorizontal, CheckCircle2, Info, Sun, Moon, Eye, EyeOff, Globe,
  MapPin, Award, MessageSquare, ThumbsUp, UserPlus, Volume2, VolumeX,
  Calendar, Trophy, HelpCircle, CreditCard, RotateCw, Trash2, Copy,
  Accessibility, Captions, Headphones
} from 'lucide-react';

const STORAGE_KEY = 'dez_mais_aonde_v3';

const PLATFORMS = [
  {
    id: 'netflix',
    name: 'Netflix',
    priceMonthly: 44.9,
    renewalDay: 15,
    badgeBg: 'bg-red-600 text-white',
    accent: 'text-red-500',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    priceMonthly: 19.9,
    renewalDay: 22,
    badgeBg: 'bg-sky-500 text-slate-950',
    accent: 'text-sky-400',
  },
  {
    id: 'apple',
    name: 'Apple TV',
    priceMonthly: 21.9,
    renewalDay: 5,
    badgeBg: 'bg-zinc-200 text-zinc-950',
    accent: 'text-zinc-300',
  },
  {
    id: 'paramount',
    name: 'Paramount',
    priceMonthly: 19.9,
    renewalDay: 28,
    badgeBg: 'bg-blue-600 text-white',
    accent: 'text-blue-400',
  },
];

// Pôster oficial SVG de alta qualidade embutido (zero dependência de chave externa do usuário)
const buildOfficialPoster = (title, subtitle, c1, c2, rank) => {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const words = String(title || '').split(' ');
  const line1 = esc(words.slice(0, 3).join(' '));
  const line2 = esc(words.slice(3, 6).join(' '));
  const line3 = esc(words.slice(6).join(' '));
  const sub = esc(subtitle || 'BRASIL • TOP 10');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="540" viewBox="0 0 360 540">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="60%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="#09090B"/>
      </linearGradient>
    </defs>
    <rect width="360" height="540" fill="url(#bg)"/>
    <circle cx="295" cy="85" r="110" fill="rgba(255,255,255,0.08)"/>
    <circle cx="55" cy="465" r="140" fill="rgba(0,0,0,0.28)"/>
    <rect x="20" y="20" width="136" height="28" rx="8" fill="rgba(9,9,11,0.72)"/>
    <text x="88" y="39" text-anchor="middle" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="12" font-weight="800">OFICIAL • TOP ${rank || 10}</text>
    <rect x="20" y="355" width="320" height="165" rx="18" fill="rgba(9,9,11,0.68)"/>
    <text x="34" y="392" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="23" font-weight="900">${line1}</text>
    <text x="34" y="420" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="23" font-weight="900">${line2}</text>
    ${line3 ? `<text x="34" y="448" fill="#E4E4E7" font-family="system-ui,sans-serif" font-size="18" font-weight="700">${line3}</text>` : ''}
    <text x="34" y="495" fill="#FBBF24" font-family="system-ui,sans-serif" font-size="13" font-weight="800">${sub}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const makeItem = (cfg) => ({
  ...cfg,
  poster: buildOfficialPoster(
    cfg.title,
    `${cfg.platformName} • ${cfg.genre} (${cfg.year})`,
    cfg.colors[0],
    cfg.colors[1],
    cfg.rank
  ),
  trailerQueryUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${cfg.title} ${cfg.year} trailer oficial`
  )}`,
  trailerEmbedUrl: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(
    `${cfg.title} trailer oficial`
  )}`,
});

const RAW_TITLES = [
  // NETFLIX - FILMES (1..10)
  { id: 'nf-m1', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 1, move: 'up', delta: 2, title: 'O Agente da Noite: Alvo Final', genre: 'Ação', year: 2026, rating: 8.1, criticScore: 79, durationMin: 128, durationLabel: '2h 08m', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-04', isReleaseThisWeek: true, leavingSoon: false, worldRank: 2, actor: 'Gabriel Braga', director: 'Henrique Tavares', themes: ['baseado em fatos reais'], mood: ['suspense', 'acao'], audience: ['casal'], colors: ['#991B1B', '#1E293B'], synopsis: 'Um analista federal intercepta uma chamada de emergência que liga esquemas portuários no Brasil a operações internacionais.', editorNote: 'Ritmo acelerado do início ao fim e ótima tensão política.' },
  { id: 'nf-m2', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 2, move: 'new', delta: 0, title: 'Férias em Família no Nordeste', genre: 'Comédia', year: 2026, rating: 7.7, criticScore: 74, durationMin: 106, durationLabel: '1h 46m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-06', isReleaseThisWeek: true, leavingSoon: false, worldRank: 9, actor: 'Camila Rocha', director: 'Pedro Vasconcelos', themes: ['maratona de fim de semana'], mood: ['rir', 'curto'], audience: ['casal', 'familia', 'criancas'], childAge: '3-6', colors: ['#D97706', '#0F766E'], synopsis: 'Três gerações dividem uma casa à beira-mar em dezembro e transformam cada passeio em boas risadas.', editorNote: 'Leve, solar e perfeito para juntar todo mundo no sofá.' },
  { id: 'nf-m3', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 3, move: 'down', delta: 1, title: 'A Última Testemunha', genre: 'Suspense', year: 2025, rating: 8.3, criticScore: 84, durationMin: 86, durationLabel: '1h 26m', ratingAge: '14', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-11-12', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 4, worldRank: 6, actor: 'Marina Silveira', director: 'Lucas Drummond', themes: [], mood: ['suspense', 'curto'], audience: ['casal'], colors: ['#1E3A8A', '#09090B'], synopsis: 'Após testemunhar um crime durante uma viagem noturna, uma arquiteta tenta provar o que viu antes que o trem chegue ao destino.', editorNote: 'Curto, direto ao ponto e com reviravolta inteligente.' },
  { id: 'nf-m4', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 4, move: 'same', delta: 0, title: 'Guardiões da Floresta Encantada', genre: 'Animação', year: 2026, rating: 8.5, criticScore: 86, durationMin: 88, durationLabel: '1h 28m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 4, actor: 'Sofia Mendes', director: 'Rafael Couto', themes: ['para chorar'], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#15803D', '#065F46'], synopsis: 'Dois irmãos protegem a nascente de um rio mágico ao lado de criaturas da mata e aprendem o valor de cuidar da natureza.', editorNote: 'Visual colorido e mensagem emocionante sem ser meloso.' },
  { id: 'nf-m5', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 5, move: 'up', delta: 3, title: 'Amor em Duas Rodas', genre: 'Romance', year: 2026, rating: 7.5, criticScore: 71, durationMin: 112, durationLabel: '1h 52m', ratingAge: '12', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-03', isReleaseThisWeek: true, leavingSoon: false, worldRank: 12, actor: 'Thiago Paes', director: 'Bianca Ferraz', themes: ['para chorar'], mood: ['rir', 'curto'], audience: ['casal'], colors: ['#BE185D', '#312E81'], synopsis: 'Dois rivais de entregas urbanas acabam dividindo o mesmo ponto e descobrem uma parceria cheia de afeto.', editorNote: 'Ótima química entre os protagonistas e trilha gostosa.' },
  { id: 'nf-m6', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 6, move: 'down', delta: 2, title: 'Código Vermelho: Subsolo', genre: 'Terror', year: 2025, rating: 7.6, criticScore: 73, durationMin: 134, durationLabel: '2h 14m', ratingAge: '18', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-10-20', isReleaseThisWeek: false, leavingSoon: false, worldRank: 8, actor: 'André Fontes', director: 'Gustavo Leme', themes: [], mood: ['suspense', 'acao'], audience: ['casal'], colors: ['#7F1D1D', '#09090B'], synopsis: 'Presos em uma estação subterrânea isolada, engenheiros enfrentam falhas críticas e presenças inexplicáveis no escuro.', editorNote: 'Claustrofóbico na medida certa para quem gosta de tensão.' },
  { id: 'nf-m7', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 7, move: 'new', delta: 0, title: 'O Chef Improvisado', genre: 'Comédia', year: 2026, rating: 7.8, criticScore: 77, durationMin: 82, durationLabel: '1h 22m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-07', isReleaseThisWeek: true, leavingSoon: false, worldRank: 15, actor: 'Bruno Magalhães', director: 'Clara Reis', themes: ['maratona de fim de semana'], mood: ['rir', 'curto'], audience: ['casal', 'familia'], colors: ['#B45309', '#451A03'], synopsis: 'Um contador assume por engano a cozinha de um restaurante estrelado na noite da visita do crítico mais exigente.', editorNote: 'Rápido, engraçado e fácil de assistir sem cansar.' },
  { id: 'nf-m8', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 8, move: 'same', delta: 0, title: 'Rota de Colisão', genre: 'Ação', year: 2024, rating: 7.2, criticScore: 68, durationMin: 115, durationLabel: '1h 55m', ratingAge: '16', audioMode: 'Dublado', audioDescription: false, ptSubtitles: true, releaseDate: '2024-09-18', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 2, worldRank: 18, actor: 'Caio Nogueira', director: 'Daniel Prado', themes: [], mood: ['acao', 'curto'], audience: ['casal'], colors: ['#9A3412', '#18181B'], synopsis: 'Um ex-piloto precisa escoltar uma testemunha por uma estrada bloqueada antes que o cerco se feche.', editorNote: 'Boas cenas de perseguição para quem quer ação direta.' },
  { id: 'nf-m9', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 9, move: 'up', delta: 1, title: 'Pequenos Detetives do Prédio', genre: 'Documentário', year: 2025, rating: 8.0, criticScore: 81, durationMin: 79, durationLabel: '1h 19m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-07-10', isReleaseThisWeek: false, leavingSoon: false, worldRank: 21, actor: 'Turma do Mirante', director: 'Helena Pires', themes: ['baseado em fatos reais'], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '11+', colors: ['#0D9488', '#134E4A'], synopsis: 'História real de crianças que investigaram o sumiço de troféus de bairro e descobriram um projeto comunitário escondido.', editorNote: 'Curiosidade real contada com leveza para toda a família.' },
  { id: 'nf-m10', platformId: 'netflix', platformName: 'Netflix', kind: 'filmes', rank: 10, move: 'down', delta: 2, title: 'Sombra no Espelho', genre: 'Terror', year: 2025, rating: 7.4, criticScore: 70, durationMin: 109, durationLabel: '1h 49m', ratingAge: '16', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-08-29', isReleaseThisWeek: false, leavingSoon: false, worldRank: 19, actor: 'Patrícia Neves', director: 'Igor Sampaio', themes: [], mood: ['suspense', 'curto'], audience: ['casal'], colors: ['#4C1D95', '#1E1B4B'], synopsis: 'Ao restaurar um casarão antigo, uma historiadora encontra registros que antecipam os passos dos novos moradores.', editorNote: 'Atmosfera sombria bem construída para assistir à noite.' },

  // NETFLIX - SÉRIES (1..10)
  { id: 'nf-s1', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 1, move: 'same', delta: 0, title: 'Império do Sol Nascente', genre: 'Drama', year: 2026, rating: 8.8, criticScore: 85, durationMin: 240, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-02', isReleaseThisWeek: true, leavingSoon: false, worldRank: 3, actor: 'Eduardo Ramos', director: 'Mariana Castro', themes: ['maratona de fim de semana'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#B91C1C', '#1E293B'], synopsis: 'Conflitos familiares e acordos de bastidores movimentam a disputa pelo controle de um grande grupo empresarial.', editorNote: 'Ganchos fortes ao final de cada episódio.' },
  { id: 'nf-s2', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 2, move: 'up', delta: 2, title: 'Casamento às Cegas: Brasil', genre: 'Comédia', year: 2026, rating: 7.6, criticScore: 72, durationMin: 300, durationLabel: '5 temporadas', ratingAge: '14', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-05', isReleaseThisWeek: true, leavingSoon: false, worldRank: 10, actor: 'Elenco Brasil', director: 'Ana Paula Lima', themes: ['maratona de fim de semana'], mood: ['rir', 'maratona'], audience: ['casal', 'familia'], colors: ['#DB2777', '#4A044E'], synopsis: 'Participantes buscam conexões reais antes de se conhecerem pessoalmente, gerando encontros e reações inesperadas.', editorNote: 'Ideal para comentar em grupo e maratonar sem compromisso.' },
  { id: 'nf-s3', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 3, move: 'new', delta: 0, title: 'Arquivos Ocultos do Brasil', genre: 'Documentário', year: 2026, rating: 8.6, criticScore: 88, durationMin: 180, durationLabel: '1 temporada', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-08', isReleaseThisWeek: true, leavingSoon: false, worldRank: 7, actor: 'Investigadores Reais', director: 'Paulo Henrique', themes: ['baseado em fatos reais'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#1E293B', '#0F172A'], synopsis: 'Série documental que investiga casos reais marcantes com documentos de época e entrevistas inéditas.', editorNote: 'Jornalismo investigativo claro e envolvente.' },
  { id: 'nf-s4', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 4, move: 'down', delta: 1, title: 'Vizinhos em Pé de Guerra', genre: 'Comédia', year: 2026, rating: 8.1, criticScore: 80, durationMin: 190, durationLabel: '3 temporadas', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-09-14', isReleaseThisWeek: false, leavingSoon: false, worldRank: 14, actor: 'Fábio Porchat', director: 'Juliana Mota', themes: ['maratona de fim de semana'], mood: ['rir', 'maratona'], audience: ['casal', 'familia'], colors: ['#EA580C', '#431407'], synopsis: 'Reuniões de condomínio viram palco de situações hilárias quando vizinhos tentam entrar em acordo sobre regras da casa.', editorNote: 'Situações cotidianas que qualquer morador reconhece na hora.' },
  { id: 'nf-s5', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 5, move: 'up', delta: 1, title: 'Academia dos Pequenos Heróis', genre: 'Animação', year: 2025, rating: 8.3, criticScore: 82, durationMin: 160, durationLabel: '4 temporadas', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-11-02', isReleaseThisWeek: false, leavingSoon: false, worldRank: 11, actor: 'Vozes Jovens', director: 'Lucas Barros', themes: [], mood: ['rir'], audience: ['familia', 'criancas'], childAge: '3-6', colors: ['#16A34A', '#14532D'], synopsis: 'Jovens aprendizes treinam habilidades divertidas e aprendem trabalho em equipe em missões leves.', editorNote: 'Ótima opção segura e animada para os pequenos.' },
  { id: 'nf-s6', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 6, move: 'same', delta: 0, title: 'Protocolo Zero', genre: 'Suspense', year: 2026, rating: 8.5, criticScore: 83, durationMin: 220, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2026-06-20', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 5, worldRank: 5, actor: 'Letícia Lima', director: 'Ricardo Alves', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#0F766E', '#042F2E'], synopsis: 'Uma falha sistêmica afeta serviços essenciais e exige respostas rápidas de especialistas em segurança.', editorNote: 'Ritmo tenso do primeiro ao último episódio.' },
  { id: 'nf-s7', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 7, move: 'new', delta: 0, title: 'Receitas de Família', genre: 'Documentário', year: 2026, rating: 7.9, criticScore: 78, durationMin: 150, durationLabel: '1 temporada', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-09', isReleaseThisWeek: true, leavingSoon: false, worldRank: 20, actor: 'Famílias Convidadas', director: 'Carla Souza', themes: ['baseado em fatos reais', 'para chorar'], mood: ['rir'], audience: ['casal', 'familia', 'criancas'], childAge: '7-10', colors: ['#CA8A04', '#422006'], synopsis: 'Histórias reais passadas de geração em geração através de pratos que marcam encontros em família.', editorNote: 'Aqueles episódios que dão vontade de ligar para quem a gente ama.' },
  { id: 'nf-s8', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 8, move: 'down', delta: 3, title: 'Horizonte Sombrio', genre: 'Terror', year: 2025, rating: 8.2, criticScore: 81, durationMin: 260, durationLabel: '3 temporadas', ratingAge: '18', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-09-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 13, actor: 'Diego Tavares', director: 'Beatriz Nunes', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#4338CA', '#1E1B4B'], synopsis: 'Uma expedição científica em área remota encontra fenômenos inexplicáveis que testam os limites do grupo.', editorNote: 'Mistério denso para quem curte suspense sobrenatural.' },
  { id: 'nf-s9', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 9, move: 'up', delta: 1, title: 'Plantão Noturno SP', genre: 'Drama', year: 2025, rating: 8.4, criticScore: 82, durationMin: 210, durationLabel: '2 temporadas', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-05-15', isReleaseThisWeek: false, leavingSoon: false, worldRank: 16, actor: 'Renata Costa', director: 'Marcelo Dias', themes: ['para chorar'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#0369A1', '#0C4A6E'], synopsis: 'Equipes de plantão enfrentam madrugadas intensas lidando com urgências humanas e decisões difíceis.', editorNote: 'Humano, sensível e muito bem interpretado.' },
  { id: 'nf-s10', platformId: 'netflix', platformName: 'Netflix', kind: 'series', rank: 10, move: 'same', delta: 0, title: 'Turma da Vila Mágica', genre: 'Animação', year: 2024, rating: 7.8, criticScore: 76, durationMin: 140, durationLabel: '6 temporadas', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-04-10', isReleaseThisWeek: false, leavingSoon: false, worldRank: 24, actor: 'Turminha da Vila', director: 'Sérgio Melo', themes: [], mood: ['rir'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#65A30D', '#365314'], synopsis: 'Histórias curtas e musicais sobre amizade, organização e descobertas do dia a dia.', editorNote: 'Simples, calmo e ideal para crianças pequenas.' },

  // PRIME VIDEO - FILMES (1..10)
  { id: 'pv-m1', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 1, move: 'up', delta: 1, title: 'Resgate em Alta Altitude', genre: 'Ação', year: 2026, rating: 8.0, criticScore: 78, durationMin: 124, durationLabel: '2h 04m', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-05', isReleaseThisWeek: true, leavingSoon: false, worldRank: 1, actor: 'Rodrigo Santoro', director: 'Vitor Hugo', themes: ['baseado em fatos reais'], mood: ['acao', 'suspense'], audience: ['casal', 'familia'], colors: ['#0284C7', '#0F172A'], synopsis: 'Uma equipe de resgate enfrenta condições extremas na serra para salvar passageiros isolados.', editorNote: 'Grandes paisagens e sequências de resgate empolgantes.' },
  { id: 'pv-m2', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 2, move: 'same', delta: 0, title: 'Um Casal Quase Perfeito', genre: 'Romance', year: 2026, rating: 7.6, criticScore: 73, durationMin: 84, durationLabel: '1h 24m', ratingAge: '12', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-03', isReleaseThisWeek: true, leavingSoon: false, worldRank: 14, actor: 'Larissa Manoela', director: 'Júlia Rocha', themes: ['maratona de fim de semana'], mood: ['rir', 'curto'], audience: ['casal'], colors: ['#BE185D', '#1E1B4B'], synopsis: 'Dois conhecidos precisam fingir um relacionamento durante um evento de família e acabam se aproximando de verdade.', editorNote: 'Leve, rápido e ótimo para uma noite descontraída.' },
  { id: 'pv-m3', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 3, move: 'new', delta: 0, title: 'O Mistério da Ilha Bela', genre: 'Suspense', year: 2026, rating: 7.8, criticScore: 75, durationMin: 114, durationLabel: '1h 54m', ratingAge: '14', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2026-12-08', isReleaseThisWeek: true, leavingSoon: false, worldRank: 11, actor: 'Alice Carvalho', director: 'César Duarte', themes: [], mood: ['suspense', 'curto'], audience: ['casal'], colors: ['#115E59', '#042F2E'], synopsis: 'Um encontro em uma ilha isolada muda de tom quando um convidado desaparece e segredos antigos vêm à tona.', editorNote: 'Bom clima de investigação até os minutos finais.' },
  { id: 'pv-m4', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 4, move: 'down', delta: 2, title: 'Corrida Maluca dos Bichos', genre: 'Animação', year: 2025, rating: 8.0, criticScore: 79, durationMin: 89, durationLabel: '1h 29m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-10-12', isReleaseThisWeek: false, leavingSoon: false, worldRank: 17, actor: 'Turma da Corrida', director: 'Beto Corrêa', themes: [], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#16A34A', '#14532D'], synopsis: 'Animais montam veículos criativos para disputar uma corrida beneficente cheia de trapalhadas.', editorNote: 'Diversão garantida para crianças e pais juntos.' },
  { id: 'pv-m5', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 5, move: 'up', delta: 2, title: 'Mercenários do Sertão', genre: 'Ação', year: 2026, rating: 8.2, criticScore: 83, durationMin: 130, durationLabel: '2h 10m', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 9, actor: 'Chico Díaz', director: 'Kleber Mendonça Jr.', themes: [], mood: ['acao'], audience: ['casal'], colors: ['#B45309', '#451A03'], synopsis: 'Ação intensa em cenários secos do interior com confrontos estratégicos e forte identidade regional.', editorNote: 'Fotografia marcante e muita ação.' },
  { id: 'pv-m6', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 6, move: 'same', delta: 0, title: 'A Casa da Árvore Gigante', genre: 'Comédia', year: 2025, rating: 7.7, criticScore: 74, durationMin: 85, durationLabel: '1h 25m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-07-04', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 3, worldRank: 22, actor: 'Primos da Vila', director: 'Mário Lúcio', themes: [], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#4D7C0F', '#1A2E05'], synopsis: 'Primos passam as férias construindo um refúgio na copa de uma árvore e acabam resolvendo um enigma local.', editorNote: 'Clima de férias escolares bem leve.' },
  { id: 'pv-m7', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 7, move: 'down', delta: 1, title: 'Sem Saída no 14º Andar', genre: 'Terror', year: 2025, rating: 7.4, criticScore: 71, durationMin: 81, durationLabel: '1h 21m', ratingAge: '16', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-09-25', isReleaseThisWeek: false, leavingSoon: false, worldRank: 25, actor: 'Débora Falabella', director: 'Fernando Coimbra', themes: [], mood: ['suspense', 'curto'], audience: ['casal'], colors: ['#374151', '#09090B'], synopsis: 'Durante uma tempestade, moradores ficam isolados em um andar comercial enquanto eventos estranhos acontecem.', editorNote: 'Curto e tenso, ideal para quem tem pouco tempo.' },
  { id: 'pv-m8', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 8, move: 'new', delta: 0, title: 'Histórias que o Tempo Guardou', genre: 'Documentário', year: 2026, rating: 8.4, criticScore: 86, durationMin: 98, durationLabel: '1h 38m', ratingAge: '10', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-07', isReleaseThisWeek: true, leavingSoon: false, worldRank: 16, actor: 'Memória Viva', director: 'Lúcia Murat', themes: ['baseado em fatos reais', 'para chorar'], mood: ['curto'], audience: ['casal', 'familia'], colors: ['#0369A1', '#0F172A'], synopsis: 'Relatos reais de famílias que reconstruíram suas histórias a partir de cartas e fotografias antigas.', editorNote: 'Emocionante e rico em detalhes históricos.' },
  { id: 'pv-m9', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 9, move: 'same', delta: 0, title: 'Operação Atlântico', genre: 'Ação', year: 2024, rating: 7.5, criticScore: 72, durationMin: 121, durationLabel: '2h 01m', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-11-08', isReleaseThisWeek: false, leavingSoon: false, worldRank: 23, actor: 'Murilo Benício', director: 'José Padilha', themes: [], mood: ['acao'], audience: ['casal'], colors: ['#1D4ED8', '#020617'], synopsis: 'Uma missão em alto-mar exige precisão técnica e decisões rápidas sob pressão.', editorNote: 'Boa pedida para quem gosta de missões e estratégia.' },
  { id: 'pv-m10', platformId: 'prime', platformName: 'Prime Video', kind: 'filmes', rank: 10, move: 'down', delta: 2, title: 'O Robô Jardineiro', genre: 'Animação', year: 2025, rating: 8.2, criticScore: 84, durationMin: 87, durationLabel: '1h 27m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-06-15', isReleaseThisWeek: false, leavingSoon: false, worldRank: 20, actor: 'Pipo & Flora', director: 'Tania Lamarca', themes: ['para chorar'], mood: ['rir', 'curto'], audience: ['criancas', 'familia'], childAge: '7-10', colors: ['#059669', '#064E3B'], synopsis: 'Um pequeno robô criado para cuidar de plantas ajuda uma menina a transformar um terreno baldio em jardim.', editorNote: 'Sensível, divertido e fácil de assistir com os filhos.' },

  // PRIME VIDEO - SÉRIES (1..10)
  { id: 'pv-s1', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 1, move: 'same', delta: 0, title: 'Os Bastidores do Poder', genre: 'Ação', year: 2026, rating: 8.9, criticScore: 88, durationMin: 280, durationLabel: '4 temporadas', ratingAge: '18', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 1, actor: 'Karl Urban', director: 'Eric Kripke', themes: ['maratona de fim de semana'], mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], colors: ['#0284C7', '#09090B'], synopsis: 'Grupos rivais disputam influência e poder quando heróis com superforça passam a agir sem controle.', editorNote: 'Ritmo forte e reviravoltas constantes.' },
  { id: 'pv-s2', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 2, move: 'up', delta: 1, title: 'Terras Antigas: A Crônica', genre: 'Drama', year: 2026, rating: 8.3, criticScore: 80, durationMin: 320, durationLabel: '3 temporadas', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-04', isReleaseThisWeek: true, leavingSoon: false, worldRank: 4, actor: 'Morfydd Clark', director: 'J.A. Bayona', themes: ['maratona de fim de semana'], mood: ['maratona'], audience: ['casal', 'familia'], colors: ['#B45309', '#0F172A'], synopsis: 'Reinos antigos enfrentam mudanças políticas e ameaças crescentes em uma saga épica de fantasia.', editorNote: 'Produção grandiosa para maratonar aos poucos.' },
  { id: 'pv-s3', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 3, move: 'new', delta: 0, title: 'Cangaço Novo: A Revanche', genre: 'Ação', year: 2026, rating: 8.8, criticScore: 87, durationMin: 210, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-08', isReleaseThisWeek: true, leavingSoon: false, worldRank: 6, actor: 'Allan Souza Lima', director: 'Fábio Mendonça', themes: ['maratona de fim de semana'], mood: ['acao', 'maratona'], audience: ['casal'], colors: ['#9A3412', '#1C1917'], synopsis: 'Novas alianças e conflitos no sertão colocam família e lealdade à prova em episódios intensos.', editorNote: 'Destaque nacional com muita energia.' },
  { id: 'pv-s4', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 4, move: 'down', delta: 1, title: 'Reacher: Zona de Risco', genre: 'Ação', year: 2026, rating: 8.6, criticScore: 84, durationMin: 250, durationLabel: '3 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-08-19', isReleaseThisWeek: false, leavingSoon: false, worldRank: 5, actor: 'Alan Ritchson', director: 'Sam Hill', themes: [], mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], colors: ['#1E3A8A', '#09090B'], synopsis: 'Um ex-investigador militar solitário desvenda tramas perigosas usando lógica e ação direta.', editorNote: 'Direto, envolvente e sem enrolação.' },
  { id: 'pv-s5', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 5, move: 'up', delta: 2, title: 'LOL: Se Rir, Já Era! Brasil', genre: 'Comédia', year: 2026, rating: 7.9, criticScore: 75, durationMin: 180, durationLabel: '4 temporadas', ratingAge: '14', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-06', isReleaseThisWeek: true, leavingSoon: false, worldRank: 15, actor: 'Tom Cavalcante', director: 'Rodrigo Van Der Put', themes: ['maratona de fim de semana'], mood: ['rir', 'maratona'], audience: ['casal', 'familia'], colors: ['#CA8A04', '#18181B'], synopsis: 'Comediantes disputam quem consegue segurar o riso por mais tempo enquanto tentam fazer os outros rirem.', editorNote: 'Clássico para rir junto sem precisar prestar atenção em enredo complexo.' },
  { id: 'pv-s6', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 6, move: 'same', delta: 0, title: 'Fallout: Abrigo 33', genre: 'Suspense', year: 2026, rating: 8.7, criticScore: 89, durationMin: 240, durationLabel: '2 temporadas', ratingAge: '18', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2026-05-11', isReleaseThisWeek: false, leavingSoon: false, worldRank: 7, actor: 'Ella Purnell', director: 'Jonathan Nolan', themes: [], mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], colors: ['#1D4ED8', '#1E293B'], synopsis: 'Moradores de um abrigo subterrâneo descobrem um mundo externo imprevisível cheio de humor ácido e perigo.', editorNote: 'Mistura original de aventura, mistério e ironia.' },
  { id: 'pv-s7', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 7, move: 'down', delta: 2, title: 'Detetives de Sofá', genre: 'Comédia', year: 2025, rating: 7.7, criticScore: 76, durationMin: 150, durationLabel: '2 temporadas', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-08-03', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 6, worldRank: 26, actor: 'Mônica Martelli', director: 'Susanna Lira', themes: [], mood: ['rir'], audience: ['casal', 'familia'], colors: ['#0D9488', '#1E293B'], synopsis: 'Um casal fã de histórias de mistério tenta resolver um caso curioso na própria vizinhança.', editorNote: 'Charme e humor leve na medida certa.' },
  { id: 'pv-s8', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 8, move: 'up', delta: 1, title: 'A Lista Terminal', genre: 'Suspense', year: 2025, rating: 8.1, criticScore: 78, durationMin: 220, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-03-19', isReleaseThisWeek: false, leavingSoon: false, worldRank: 18, actor: 'Chris Pratt', director: 'Antoine Fuqua', themes: [], mood: ['suspense', 'acao'], audience: ['casal'], colors: ['#334155', '#020617'], synopsis: 'Um oficial busca respostas após uma operação malsucedida e descobre que há mais pessoas envolvidas.', editorNote: 'Boa dose de investigação e ação.' },
  { id: 'pv-s9', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 9, move: 'new', delta: 0, title: 'Aventuras na Fazenda Sol', genre: 'Animação', year: 2025, rating: 7.8, criticScore: 77, durationMin: 130, durationLabel: '3 temporadas', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-10-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 28, actor: 'Turminha da Fazenda', director: 'Paulo Caruso', themes: [], mood: ['rir'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#15803D', '#14532D'], synopsis: 'Animais simpáticos resolvem pequenas missões do dia a dia na fazenda com músicas e humor.', editorNote: 'Perfeito para os menores.' },
  { id: 'pv-s10', platformId: 'prime', platformName: 'Prime Video', kind: 'series', rank: 10, move: 'same', delta: 0, title: 'Dom: O Legado', genre: 'Drama', year: 2025, rating: 8.0, criticScore: 79, durationMin: 210, durationLabel: '3 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-04-12', isReleaseThisWeek: false, leavingSoon: false, worldRank: 21, actor: 'Gabriel Leone', director: 'Breno Silveira', themes: ['baseado em fatos reais', 'para chorar'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#7F1D1D', '#09090B'], synopsis: 'Drama familiar e policial inspirado em fatos reais sobre escolhas e consequências.', editorNote: 'Conduzido com muita emoção.' },

  // APPLE TV - FILMES (1..10)
  { id: 'ap-m1', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 1, move: 'up', delta: 1, title: 'Lobos em Missão Dupla', genre: 'Ação', year: 2026, rating: 7.8, criticScore: 76, durationMin: 88, durationLabel: '1h 28m', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-05', isReleaseThisWeek: true, leavingSoon: false, worldRank: 3, actor: 'George Clooney', director: 'Jon Watts', themes: ['maratona de fim de semana'], mood: ['acao', 'rir', 'curto'], audience: ['casal'], colors: ['#3F3F46', '#09090B'], synopsis: 'Dois profissionais acostumados a trabalhar sozinhos são chamados para o mesmo caso e precisam lidar um com o outro.', editorNote: 'Diálogos afiados e ritmo dinâmico.' },
  { id: 'ap-m2', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 2, move: 'same', delta: 0, title: 'O Plano em Família 2', genre: 'Comédia', year: 2026, rating: 7.6, criticScore: 72, durationMin: 83, durationLabel: '1h 23m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-03', isReleaseThisWeek: true, leavingSoon: false, worldRank: 12, actor: 'Mark Wahlberg', director: 'Simon Cellan Jones', themes: [], mood: ['rir', 'acao', 'curto'], audience: ['casal', 'familia'], colors: ['#1E3A8A', '#18181B'], synopsis: 'Uma viagem em família vira aventura quando segredos do passado voltam a cruzar o caminho do grupo.', editorNote: 'Entretenimento leve e direto.' },
  { id: 'ap-m3', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 3, move: 'new', delta: 0, title: 'Assassinos da Lua das Flores', genre: 'Drama', year: 2024, rating: 8.5, criticScore: 91, durationMin: 206, durationLabel: '3h 26m', ratingAge: '16', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-10-20', isReleaseThisWeek: false, leavingSoon: false, worldRank: 8, actor: 'Lily Gladstone', director: 'Martin Scorsese', themes: ['baseado em fatos reais'], mood: ['suspense'], audience: ['casal'], colors: ['#78350F', '#09090B'], synopsis: 'Baseado em fatos reais, retrata uma investigação marcada por ambição e violência no início do século XX.', editorNote: 'Obra densa e primorosa para assistir com calma.' },
  { id: 'ap-m4', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 4, move: 'down', delta: 1, title: 'Luck: A Sorte está Lançada', genre: 'Animação', year: 2024, rating: 7.8, criticScore: 75, durationMin: 85, durationLabel: '1h 25m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-08-05', isReleaseThisWeek: false, leavingSoon: false, worldRank: 19, actor: 'Eva Noblezada', director: 'Peggy Holmes', themes: [], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#15803D', '#064E3B'], synopsis: 'Uma jovem azarada entra em um mundo onde a sorte é organizada e tenta mudar o rumo das coisas.', editorNote: 'Colorido, criativo e agradável para crianças.' },
  { id: 'ap-m5', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 5, move: 'up', delta: 2, title: 'Tetris: O Jogo por Trás', genre: 'Suspense', year: 2024, rating: 8.2, criticScore: 83, durationMin: 118, durationLabel: '1h 58m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-03-31', isReleaseThisWeek: false, leavingSoon: false, worldRank: 16, actor: 'Taron Egerton', director: 'Jon S. Baird', themes: ['baseado em fatos reais'], mood: ['suspense', 'curto'], audience: ['casal', 'familia'], colors: ['#B91C1C', '#18181B'], synopsis: 'A história real da disputa pelos direitos de um dos jogos mais famosos da história.', editorNote: 'Surpreendentemente tenso do começo ao fim.' },
  { id: 'ap-m6', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 6, move: 'same', delta: 0, title: 'Argylle: O Superespião', genre: 'Ação', year: 2025, rating: 7.2, criticScore: 67, durationMin: 139, durationLabel: '2h 19m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-02-14', isReleaseThisWeek: false, leavingSoon: false, worldRank: 27, actor: 'Bryce Dallas Howard', director: 'Matthew Vaughn', themes: [], mood: ['acao', 'rir'], audience: ['casal', 'familia'], colors: ['#92400E', '#09090B'], synopsis: 'Uma escritora descobre que os enredos de seus livros estão ligados a operações reais.', editorNote: 'Estilo exagerado e divertido para fãs de espionagem.' },
  { id: 'ap-m7', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 7, move: 'down', delta: 2, title: 'No Ritmo do Coração', genre: 'Romance', year: 2023, rating: 8.6, criticScore: 90, durationMin: 81, durationLabel: '1h 21m', ratingAge: '12', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2023-08-13', isReleaseThisWeek: false, leavingSoon: false, worldRank: 13, actor: 'Emilia Jones', director: 'Sian Heder', themes: ['para chorar'], mood: ['curto'], audience: ['casal', 'familia'], colors: ['#0369A1', '#0F172A'], synopsis: 'Uma jovem tenta conciliar a paixão pela música com o apoio à família em uma história tocante e luminosa.', editorNote: 'Impossível não se emocionar no final.' },
  { id: 'ap-m8', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 8, move: 'new', delta: 0, title: 'A Toupeira e a Raposa', genre: 'Animação', year: 2024, rating: 8.7, criticScore: 92, durationMin: 34, durationLabel: '0h 34m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-12-25', isReleaseThisWeek: false, leavingSoon: false, worldRank: 9, actor: 'Charlie Mackesy', director: 'Peter Baynton', themes: ['para chorar'], mood: ['curto'], audience: ['familia', 'criancas'], childAge: '11+', colors: ['#52525B', '#18181B'], synopsis: 'Uma travessia curta e poética sobre amizade, coragem e acolhimento.', editorNote: 'Pequeno na duração, gigante na sensibilidade.' },
  { id: 'ap-m9', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 9, move: 'same', delta: 0, title: 'Greyhound: Na Mira', genre: 'Ação', year: 2023, rating: 7.8, criticScore: 77, durationMin: 86, durationLabel: '1h 26m', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2023-07-10', isReleaseThisWeek: false, leavingSoon: false, worldRank: 24, actor: 'Tom Hanks', director: 'Aaron Schneider', themes: ['baseado em fatos reais'], mood: ['acao', 'suspense', 'curto'], audience: ['casal'], colors: ['#1E293B', '#020617'], synopsis: 'Um comandante lidera uma travessia naval tensa sob ameaça constante.', editorNote: 'Tensão constante sem perder o foco.' },
  { id: 'ap-m10', platformId: 'apple', platformName: 'Apple TV', kind: 'filmes', rank: 10, move: 'down', delta: 1, title: 'Spirited: Conto Natalino', genre: 'Comédia', year: 2024, rating: 7.4, criticScore: 71, durationMin: 127, durationLabel: '2h 07m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-11-18', isReleaseThisWeek: false, leavingSoon: false, worldRank: 29, actor: 'Ryan Reynolds', director: 'Sean Anders', themes: [], mood: ['rir'], audience: ['casal', 'familia'], colors: ['#166534', '#7F1D1D'], synopsis: 'Uma releitura musical e bem-humorada de um clássico natalino.', editorNote: 'Números musicais animados e humor rápido.' },

  // APPLE TV - SÉRIES (1..10)
  { id: 'ap-s1', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 1, move: 'same', delta: 0, title: 'Ruptura (Severance)', genre: 'Suspense', year: 2026, rating: 9.1, criticScore: 94, durationMin: 270, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-04', isReleaseThisWeek: true, leavingSoon: false, worldRank: 2, actor: 'Adam Scott', director: 'Ben Stiller', themes: ['maratona de fim de semana'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#0F766E', '#09090B'], synopsis: 'Funcionários dividem memórias de trabalho e vida pessoal e começam a investigar o que acontece nos bastidores.', editorNote: 'Um dos suspenses mais originais e bem amarrados do streaming.' },
  { id: 'ap-s2', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 2, move: 'up', delta: 1, title: 'Ted Lasso', genre: 'Comédia', year: 2025, rating: 9.0, criticScore: 91, durationMin: 240, durationLabel: '3 temporadas', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-05-31', isReleaseThisWeek: false, leavingSoon: false, worldRank: 7, actor: 'Jason Sudeikis', director: 'Declan Lowney', themes: ['para chorar', 'maratona de fim de semana'], mood: ['rir', 'maratona'], audience: ['casal', 'familia'], colors: ['#1D4ED8', '#1E293B'], synopsis: 'Um treinador otimista assume um time de futebol e conquista o elenco com empatia e bom humor.', editorNote: 'Conforto puro com humor e coração.' },
  { id: 'ap-s3', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 3, move: 'up', delta: 2, title: 'Silo', genre: 'Suspense', year: 2026, rating: 8.6, criticScore: 86, durationMin: 220, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-02', isReleaseThisWeek: true, leavingSoon: false, worldRank: 8, actor: 'Rebecca Ferguson', director: 'Morten Tyldum', themes: ['maratona de fim de semana'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#44403C', '#09090B'], synopsis: 'Em uma estrutura subterrânea isolada, moradores seguem regras rígidas até que perguntas proibidas surgem.', editorNote: 'Mistério constante que prende episódio após episódio.' },
  { id: 'ap-s4', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 4, move: 'down', delta: 1, title: 'Slow Horses', genre: 'Suspense', year: 2026, rating: 8.7, criticScore: 93, durationMin: 200, durationLabel: '4 temporadas', ratingAge: '16', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2026-09-04', isReleaseThisWeek: false, leavingSoon: false, worldRank: 11, actor: 'Gary Oldman', director: 'James Hawes', themes: [], mood: ['suspense', 'rir', 'maratona'], audience: ['casal'], colors: ['#27272A', '#09090B'], synopsis: 'Agentes deslocados para um setor esquecido acabam resolvendo casos que o alto escalão gostaria de esconder.', editorNote: 'Ironia britânica e espionagem muito bem feitas.' },
  { id: 'ap-s5', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 5, move: 'new', delta: 0, title: 'Falando a Real', genre: 'Comédia', year: 2026, rating: 8.5, criticScore: 88, durationMin: 180, durationLabel: '2 temporadas', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-07', isReleaseThisWeek: true, leavingSoon: false, worldRank: 14, actor: 'Jason Segel', director: 'James Ponsoldt', themes: [], mood: ['rir', 'maratona'], audience: ['casal', 'familia'], colors: ['#0284C7', '#1E293B'], synopsis: 'Um terapeuta decide falar sem filtros e muda a dinâmica com pacientes, amigos e família.', editorNote: 'Engraçado, sincero e fácil de maratonar.' },
  { id: 'ap-s6', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 6, move: 'same', delta: 0, title: 'Acima de Qualquer Suspeita', genre: 'Suspense', year: 2025, rating: 8.2, criticScore: 81, durationMin: 210, durationLabel: '1 temporada', ratingAge: '16', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-06-12', isReleaseThisWeek: false, leavingSoon: false, worldRank: 19, actor: 'Jake Gyllenhaal', director: 'Greg Yaitanes', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#1E3A8A', '#020617'], synopsis: 'Um caso judicial abala a rotina de um promotor quando pistas passam a apontar para o próprio núcleo dele.', editorNote: 'Tensão crescente do início ao fim.' },
  { id: 'ap-s7', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 7, move: 'down', delta: 2, title: 'Fundação', genre: 'Drama', year: 2025, rating: 8.1, criticScore: 80, durationMin: 260, durationLabel: '3 temporadas', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-07-11', isReleaseThisWeek: false, leavingSoon: false, worldRank: 22, actor: 'Jared Harris', director: 'Rupert Sanders', themes: [], mood: ['maratona'], audience: ['casal'], colors: ['#6D28D9', '#09090B'], synopsis: 'Um grupo busca preservar o conhecimento científico diante da crise de um império distante.', editorNote: 'Cenários amplos e dilemas de longo prazo.' },
  { id: 'ap-s8', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 8, move: 'up', delta: 1, title: 'The Morning Show', genre: 'Drama', year: 2025, rating: 8.3, criticScore: 82, durationMin: 230, durationLabel: '4 temporadas', ratingAge: '16', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-09-17', isReleaseThisWeek: false, leavingSoon: false, worldRank: 25, actor: 'Jennifer Aniston', director: 'Mimi Leder', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#B91C1C', '#18181B'], synopsis: 'Os bastidores de um telejornal matinal em meio a disputas de poder e crises de imagem.', editorNote: 'Diálogos rápidos e conflitos intensos.' },
  { id: 'ap-s9', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 9, move: 'same', delta: 0, title: 'Snoopy e Sua Turma', genre: 'Animação', year: 2024, rating: 8.4, criticScore: 85, durationMin: 120, durationLabel: '3 temporadas', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-03-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 30, actor: 'Snoopy & Charlie', director: 'Rob Boutilier', themes: [], mood: ['rir'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#CA8A04', '#1E3A8A'], synopsis: 'Histórias leves e criativas com Snoopy e os amigos da turma.', editorNote: 'Clássico acolhedor para todas as idades.' },
  { id: 'ap-s10', platformId: 'apple', platformName: 'Apple TV', kind: 'series', rank: 10, move: 'new', delta: 0, title: 'Matéria Escura', genre: 'Suspense', year: 2025, rating: 8.3, criticScore: 82, durationMin: 200, durationLabel: '1 temporada', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-05-08', isReleaseThisWeek: false, leavingSoon: false, worldRank: 17, actor: 'Joel Edgerton', director: 'Jakob Verbruggen', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#312E81', '#09090B'], synopsis: 'Um homem tenta voltar para a própria família após ser levado a uma realidade alternativa.', editorNote: 'Rápido de assistir e cheio de escolhas.' },

  // PARAMOUNT - FILMES (1..10)
  { id: 'pm-m1', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 1, move: 'same', delta: 0, title: 'Top Gun: Maverick', genre: 'Ação', year: 2023, rating: 8.8, criticScore: 92, durationMin: 130, durationLabel: '2h 10m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2023-05-27', isReleaseThisWeek: false, leavingSoon: false, worldRank: 4, actor: 'Tom Cruise', director: 'Joseph Kosinski', themes: [], mood: ['acao'], audience: ['casal', 'familia'], colors: ['#1D4ED8', '#09090B'], synopsis: 'Um piloto veterano prepara uma nova geração para uma missão de alta complexidade.', editorNote: 'Sequências aéreas de tirar o fôlego.' },
  { id: 'pm-m2', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 2, move: 'up', delta: 2, title: 'Missão: Impossível — Acerto Final', genre: 'Ação', year: 2026, rating: 8.5, criticScore: 87, durationMin: 148, durationLabel: '2h 28m', ratingAge: '14', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-06', isReleaseThisWeek: true, leavingSoon: false, worldRank: 1, actor: 'Tom Cruise', director: 'Christopher McQuarrie', themes: [], mood: ['acao', 'suspense'], audience: ['casal', 'familia'], colors: ['#991B1B', '#09090B'], synopsis: 'Uma equipe enfrenta ameaças globais e uma corrida contra o tempo em missões de alto risco.', editorNote: 'Ação grandiosa e muita adrenalina.' },
  { id: 'pm-m3', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 3, move: 'new', delta: 0, title: 'Patrulha Canina: Super Filhotes', genre: 'Animação', year: 2025, rating: 7.8, criticScore: 76, durationMin: 88, durationLabel: '1h 28m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-09-29', isReleaseThisWeek: false, leavingSoon: false, worldRank: 15, actor: 'Filhotes da Baía', director: 'Cal Brunker', themes: [], mood: ['rir', 'curto'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#0284C7', '#B91C1C'], synopsis: 'Os filhotes ganham novos poderes e precisam proteger a cidade com trabalho em equipe.', editorNote: 'Sucesso certo com crianças pequenas.' },
  { id: 'pm-m4', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 4, move: 'down', delta: 1, title: 'Um Lugar Silencioso: Dia Um', genre: 'Terror', year: 2025, rating: 7.7, criticScore: 84, durationMin: 89, durationLabel: '1h 29m', ratingAge: '14', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-06-27', isReleaseThisWeek: false, leavingSoon: false, worldRank: 12, actor: 'Lupita Nyong’o', director: 'Michael Sarnoski', themes: [], mood: ['suspense', 'curto'], audience: ['casal'], colors: ['#27272A', '#020617'], synopsis: 'O início do caos em uma grande cidade exige silêncio absoluto para sobreviver.', editorNote: 'Tensão constante desde os primeiros minutos.' },
  { id: 'pm-m5', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 5, move: 'up', delta: 1, title: 'Sonic 3: O Filme', genre: 'Comédia', year: 2025, rating: 8.2, criticScore: 83, durationMin: 90, durationLabel: '1h 30m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-12-25', isReleaseThisWeek: false, leavingSoon: false, worldRank: 7, actor: 'Ben Schwartz', director: 'Jeff Fowler', themes: ['maratona de fim de semana'], mood: ['rir', 'acao', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#1E40AF', '#7F1D1D'], synopsis: 'Sonic e seus amigos encaram um novo desafio cheio de velocidade, humor e ação.', editorNote: 'Divertido para todas as idades.' },
  { id: 'pm-m6', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 6, move: 'same', delta: 0, title: 'Bob Esponja: O Resgate', genre: 'Animação', year: 2023, rating: 7.5, criticScore: 72, durationMin: 81, durationLabel: '1h 21m', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2023-11-05', isReleaseThisWeek: false, leavingSoon: false, worldRank: 28, actor: 'Bob Esponja', director: 'Tim Hill', themes: [], mood: ['rir', 'curto'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#CA8A04', '#0369A1'], synopsis: 'Uma jornada divertida e colorida em busca de um amigo querido.', editorNote: 'Humor simples e familiar.' },
  { id: 'pm-m7', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 7, move: 'down', delta: 2, title: 'Transformers: O Despertar', genre: 'Ação', year: 2024, rating: 7.4, criticScore: 69, durationMin: 127, durationLabel: '2h 07m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-06-09', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 7, worldRank: 23, actor: 'Anthony Ramos', director: 'Steven Caple Jr.', themes: [], mood: ['acao'], audience: ['familia'], colors: ['#B45309', '#18181B'], synopsis: 'Aventura de ação com robôs gigantes e batalhas decisivas.', editorNote: 'Boa pedida para fãs de ação.' },
  { id: 'pm-m8', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 8, move: 'new', delta: 0, title: 'Amigos Imaginários (IF)', genre: 'Comédia', year: 2025, rating: 7.6, criticScore: 73, durationMin: 84, durationLabel: '1h 24m', ratingAge: 'Livre', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-05-17', isReleaseThisWeek: false, leavingSoon: false, worldRank: 20, actor: 'Cailey Fleming', director: 'John Krasinski', themes: ['para chorar'], mood: ['rir', 'curto'], audience: ['familia', 'criancas'], childAge: '7-10', colors: ['#6D28D9', '#1E293B'], synopsis: 'Uma menina enxerga amigos imaginários que precisam de um novo lar afetivo.', editorNote: 'Ternura e humor para toda a família.' },
  { id: 'pm-m9', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 9, move: 'same', delta: 0, title: 'Honra Entre Rebeldes', genre: 'Comédia', year: 2024, rating: 8.1, criticScore: 86, durationMin: 134, durationLabel: '2h 14m', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2024-03-31', isReleaseThisWeek: false, leavingSoon: false, worldRank: 26, actor: 'Chris Pine', director: 'Jonathan Goldstein', themes: [], mood: ['rir', 'acao'], audience: ['casal', 'familia'], colors: ['#9A3412', '#1C1917'], synopsis: 'Um grupo improvável embarca em uma aventura cheia de piadas e planos que dão errado.', editorNote: 'Aventura leve com muito bom humor.' },
  { id: 'pm-m10', platformId: 'paramount', platformName: 'Paramount', kind: 'filmes', rank: 10, move: 'down', delta: 1, title: 'Sorria 2', genre: 'Terror', year: 2025, rating: 7.5, criticScore: 80, durationMin: 127, durationLabel: '2h 07m', ratingAge: '18', audioMode: 'Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-10-18', isReleaseThisWeek: false, leavingSoon: false, worldRank: 18, actor: 'Naomi Scott', director: 'Parker Finn', themes: [], mood: ['suspense'], audience: ['casal'], colors: ['#991B1B', '#020617'], synopsis: 'Uma artista começa a passar por situações perturbadoras na véspera de uma turnê.', editorNote: 'Terror psicológico forte para quem gosta do gênero.' },

  // PARAMOUNT - SÉRIES (1..10)
  { id: 'pm-s1', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 1, move: 'same', delta: 0, title: 'Yellowstone', genre: 'Drama', year: 2025, rating: 8.9, criticScore: 85, durationMin: 300, durationLabel: '5 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-11-10', isReleaseThisWeek: false, leavingSoon: false, worldRank: 3, actor: 'Kevin Costner', director: 'Taylor Sheridan', themes: ['maratona de fim de semana'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#78350F', '#09090B'], synopsis: 'Conflitos de terra, família e poder no interior norte-americano.', editorNote: 'Drama intenso com personagens marcantes.' },
  { id: 'pm-s2', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 2, move: 'up', delta: 2, title: 'Tulsa King', genre: 'Comédia', year: 2026, rating: 8.4, criticScore: 82, durationMin: 210, durationLabel: '3 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-05', isReleaseThisWeek: true, leavingSoon: false, worldRank: 6, actor: 'Sylvester Stallone', director: 'Allen Coulter', themes: [], mood: ['acao', 'rir', 'maratona'], audience: ['casal'], colors: ['#1E3A8A', '#09090B'], synopsis: 'Um homem tenta recomeçar em outra cidade e monta um grupo cheio de figuras improváveis.', editorNote: 'Carisma e humor seco nos momentos certos.' },
  { id: 'pm-s3', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 3, move: 'new', delta: 0, title: 'Landman: Terra de Negócios', genre: 'Drama', year: 2026, rating: 8.5, criticScore: 84, durationMin: 220, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2026-12-07', isReleaseThisWeek: true, leavingSoon: false, worldRank: 9, actor: 'Billy Bob Thornton', director: 'Taylor Sheridan', themes: ['baseado em fatos reais'], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#B45309', '#18181B'], synopsis: 'Negociações milionárias e riscos diários no setor de energia.', editorNote: 'Roteiro afiado e tensão constante.' },
  { id: 'pm-s4', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 4, move: 'down', delta: 1, title: 'Operação: Lioness', genre: 'Ação', year: 2025, rating: 8.3, criticScore: 81, durationMin: 200, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-10-27', isReleaseThisWeek: false, leavingSoon: false, worldRank: 14, actor: 'Zoe Saldaña', director: 'John Hillcoat', themes: [], mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], colors: ['#334155', '#020617'], synopsis: 'Missões infiltradas exigem precisão e frieza em cenários internacionais.', editorNote: 'Ação rápida e episódios diretos.' },
  { id: 'pm-s5', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 5, move: 'up', delta: 1, title: '1923', genre: 'Drama', year: 2025, rating: 8.6, criticScore: 86, durationMin: 240, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-02-23', isReleaseThisWeek: false, leavingSoon: false, worldRank: 16, actor: 'Helen Mirren', director: 'Ben Richardson', themes: ['para chorar'], mood: ['maratona'], audience: ['casal'], colors: ['#92400E', '#1C1917'], synopsis: 'A história de gerações anteriores enfrentando crises econômicas e desafios de sobrevivência.', editorNote: 'Fotografia caprichada e drama pesado.' },
  { id: 'pm-s6', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 6, move: 'same', delta: 0, title: 'Halo', genre: 'Ação', year: 2025, rating: 7.9, criticScore: 75, durationMin: 210, durationLabel: '2 temporadas', ratingAge: '16', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-03-29', isReleaseThisWeek: false, leavingSoon: true, daysLeft: 5, worldRank: 23, actor: 'Pablo Schreiber', director: 'Otto Bathurst', themes: [], mood: ['acao', 'maratona'], audience: ['casal', 'familia'], colors: ['#15803D', '#09090B'], synopsis: 'Conflitos interplanetários e missões de defesa em escala futurista.', editorNote: 'Boa pedida para quem gosta de ficção com ação.' },
  { id: 'pm-s7', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 7, move: 'down', delta: 2, title: 'Bob Esponja Calça Quadrada', genre: 'Animação', year: 2024, rating: 8.5, criticScore: 84, durationMin: 110, durationLabel: '14 temporadas', ratingAge: 'Livre', audioMode: 'Dublado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-02-12', isReleaseThisWeek: false, leavingSoon: false, worldRank: 21, actor: 'Bob Esponja', director: 'Stephen Hillenburg', themes: [], mood: ['rir'], audience: ['criancas', 'familia'], childAge: '3-6', colors: ['#EAB308', '#0284C7'], synopsis: 'Episódios clássicos e atuais cheios de humor rápido para crianças.', editorNote: 'Diversão garantida para a criançada.' },
  { id: 'pm-s8', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 8, move: 'up', delta: 1, title: 'Mayor of Kingstown', genre: 'Suspense', year: 2025, rating: 8.2, criticScore: 79, durationMin: 220, durationLabel: '3 temporadas', ratingAge: '18', audioMode: 'Legendado', audioDescription: false, ptSubtitles: true, releaseDate: '2025-06-02', isReleaseThisWeek: false, leavingSoon: false, worldRank: 24, actor: 'Jeremy Renner', director: 'Clark Johnson', themes: [], mood: ['suspense', 'maratona'], audience: ['casal'], colors: ['#27272A', '#09090B'], synopsis: 'Negociações tensas entre diferentes lados mantêm o equilíbrio frágil de uma cidade.', editorNote: 'Sério, direto e de tensão constante.' },
  { id: 'pm-s9', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 9, move: 'new', delta: 0, title: 'iCarly: O Retorno', genre: 'Comédia', year: 2024, rating: 7.6, criticScore: 75, durationMin: 160, durationLabel: '3 temporadas', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2024-06-01', isReleaseThisWeek: false, leavingSoon: false, worldRank: 29, actor: 'Miranda Cosgrove', director: 'Phill Lewis', themes: [], mood: ['rir'], audience: ['familia', 'criancas'], childAge: '11+', colors: ['#DB2777', '#1E1B4B'], synopsis: 'Amigos lidam com trabalho, relacionamentos e novas ideias para a internet.', editorNote: 'Nostalgia leve com humor atual.' },
  { id: 'pm-s10', platformId: 'paramount', platformName: 'Paramount', kind: 'series', rank: 10, move: 'same', delta: 0, title: 'Star Trek: Strange New Worlds', genre: 'Drama', year: 2025, rating: 8.6, criticScore: 90, durationMin: 220, durationLabel: '3 temporadas', ratingAge: '12', audioMode: 'Dublado e Legendado', audioDescription: true, ptSubtitles: true, releaseDate: '2025-07-17', isReleaseThisWeek: false, leavingSoon: false, worldRank: 15, actor: 'Anson Mount', director: 'Akiva Goldsman', themes: [], mood: ['maratona'], audience: ['casal', 'familia'], colors: ['#1D4ED8', '#020617'], synopsis: 'Exploração espacial com episódios variados que misturam aventura, mistério e humor.', editorNote: 'Acessível mesmo para quem nunca assistiu à franquia.' },
];

const CATALOG = RAW_TITLES.map(makeItem);

const YESTERDAY_SNAPSHOT = {
  enteredToday: ['Férias em Família no Nordeste', 'Arquivos Ocultos do Brasil', 'Receitas de Família', 'Landman: Terra de Negócios'],
  exitedToday: ['Rota de Resgate Noturno', 'Crônica de Inverno', 'A Casa do Lago'],
};

const WEEKLY_SNAPSHOT = {
  enteredWeek: ['O Agente da Noite: Alvo Final', 'Missão: Impossível — Acerto Final', 'Ruptura (Severance)'],
  exitedWeek: ['Fuga em Alta Velocidade', 'Noite de Gala'],
};

const FRIENDS_LISTS = [
  { friend: 'Mariana (Amiga)', items: ['Ruptura (Severance)', 'Férias em Família no Nordeste', 'Ted Lasso'] },
  { friend: 'Rafael (Amigo)', items: ['Top Gun: Maverick', 'Império do Sol Nascente', 'Reacher: Zona de Risco'] },
  { friend: 'Camila (Amiga)', items: ['No Ritmo do Coração', 'A Toupeira e a Raposa', 'Falando a Real'] },
];

export default function DezMaisAonde() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      theme: 'dark', // 'dark' | 'light'
      myPlatforms: ['netflix', 'prime', 'apple', 'paramount'],
      onlyMyPlatforms: true,
      // Minha Lista começa vazia por padrão (item A.4)
      savedIds: [],
      hasSampleListLoaded: false,
      watchedIds: ['nf-m2', 'ap-s2'],
      reactions: {}, // { [id]: 'quero_ver' | 'ja_vi' | 'amei' }
      comments: {
        'nf-m2': ['Ótimo para ver no fim de semana com a família!'],
      },
      votes: {}, // { [id]: number }
      userVotedId: null,
      lastUpdatedIso: '2026-12-10T06:00:00-03:00',
      lastUpdatedLabel: '10/12/2026 às 06:00 (Horário de Brasília)',
      changedTodayBannerDismissed: false,
      monthlyChallengeTarget: 10,
    };
  });

  const [selectedPlatform, setSelectedPlatform] = useState('netflix');
  const [mediaType, setMediaType] = useState('filmes');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('Todos');
  const [audienceFilter, setAudienceFilter] = useState('todos');
  const [childAgeFilter, setChildAgeFilter] = useState('todas'); // 'todas' | '3-6' | '7-10' | '11+'
  const [minRating, setMinRating] = useState(0);
  const [durationFilter, setDurationFilter] = useState('todas'); // 'todas' | 'ate_1h30' | 'maratona'
  const [ageRatingFilter, setAgeRatingFilter] = useState('todas'); // 'todas' | 'Livre' | '10' | '12' | '14' | '16' | '18'
  const [audioFilter, setAudioFilter] = useState('todos'); // 'todos' | 'dublado' | 'legendado'
  const [themeListFilter, setThemeListFilter] = useState('nenhuma'); // 'nenhuma' | 'para chorar' | 'maratona de fim de semana' | 'baseado em fatos reais'
  const [trendScope, setTrendScope] = useState('brasil'); // 'brasil' | 'mundo'
  const [onlyReleasesWeek, setOnlyReleasesWeek] = useState(false);
  const [onlyLeavingSoon, setOnlyLeavingSoon] = useState(false);

  const [activeTab, setActiveTab] = useState('top10'); // 'top10' | 'minhalista' | 'plataformas' | 'mais'
  const [detailItem, setDetailItem] = useState(null);
  const [embeddedTrailerId, setEmbeddedTrailerId] = useState(null);
  const [newCommentText, setNewCommentText] = useState('');

  const [surpriseModal, setSurpriseModal] = useState(false);
  const [surpriseResult, setSurpriseResult] = useState(null);
  const [quizStep, setQuizStep] = useState({ mood: 'rir', time: 'curto', company: 'familia' });

  const [shareModal, setShareModal] = useState(false);
  const [shareSingleItem, setShareSingleItem] = useState(null);

  const [triviaIndex, setTriviaIndex] = useState(0);
  const [triviaAnswered, setTriviaAnswered] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const isDark = state.theme === 'dark';

  // "Atualizado há X horas" calculado dinamicamente
  const updatedAgoText = useMemo(() => {
    const diffMs = Math.max(0, Date.now() - new Date(state.lastUpdatedIso).getTime());
    const hours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
    if (hours === 0) return 'Atualizado há menos de 1 hora';
    if (hours === 1) return 'Atualizado há 1 hora';
    return `Atualizado há ${hours} horas`;
  }, [state.lastUpdatedIso]);

  const visiblePlatforms = useMemo(() => {
    if (!state.onlyMyPlatforms || state.myPlatforms.length === 0) return PLATFORMS;
    return PLATFORMS.filter((p) => state.myPlatforms.includes(p.id));
  }, [state.onlyMyPlatforms, state.myPlatforms]);

  useEffect(() => {
    if (!visiblePlatforms.some((p) => p.id === selectedPlatform) && visiblePlatforms[0]) {
      setSelectedPlatform(visiblePlatforms[0].id);
    }
  }, [visiblePlatforms, selectedPlatform]);

  const currentList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = CATALOG.filter((item) => {
      if (item.platformId !== selectedPlatform || item.kind !== mediaType) return false;
      if (q) {
        const hay = `${item.title} ${item.genre} ${item.actor} ${item.director} ${item.synopsis}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (genreFilter !== 'Todos' && item.genre !== genreFilter) return false;
      if (audienceFilter !== 'todos' && !item.audience.includes(audienceFilter)) return false;
      if (audienceFilter === 'criancas' && childAgeFilter !== 'todas') {
        if (item.childAge !== childAgeFilter) return false;
      }
      if (minRating > 0 && item.rating < minRating) return false;
      if (durationFilter === 'ate_1h30' && item.durationMin > 90) return false;
      if (durationFilter === 'maratona' && item.kind !== 'series' && item.durationMin < 120) return false;
      if (ageRatingFilter !== 'todas' && item.ratingAge !== ageRatingFilter) return false;
      if (audioFilter === 'dublado' && !item.audioMode.toLowerCase().includes('dublado')) return false;
      if (audioFilter === 'legendado' && !item.audioMode.toLowerCase().includes('legendado')) return false;
      if (themeListFilter !== 'nenhuma' && !item.themes.includes(themeListFilter)) return false;
      if (onlyReleasesWeek && !item.isReleaseThisWeek) return false;
      if (onlyLeavingSoon && !item.leavingSoon) return false;
      return true;
    });

    if (trendScope === 'mundo') {
      return [...filtered].sort((a, b) => a.worldRank - b.worldRank);
    }
    return [...filtered].sort((a, b) => a.rank - b.rank);
  }, [
    selectedPlatform,
    mediaType,
    searchQuery,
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
    trendScope,
  ]);

  // Top 1 do dia (para Widget da tela inicial)
  const dailyNumberOne = useMemo(() => {
    const activePlat = state.myPlatforms[0] || 'netflix';
    return (
      CATALOG.find((t) => t.platformId === activePlat && t.kind === 'filmes' && t.rank === 1) ||
      CATALOG[0]
    );
  }, [state.myPlatforms]);

  // Minha Lista e avisos
  const savedItems = useMemo(
    () => CATALOG.filter((t) => state.savedIds.includes(t.id)),
    [state.savedIds]
  );

  const savedAlerts = useMemo(
    () =>
      savedItems.filter(
        (t) => t.leavingSoon || t.move === 'new' || t.move === 'up' || t.isReleaseThisWeek
      ),
    [savedItems]
  );

  // "Vale a assinatura?" por plataforma com base na Minha Lista e nos assistidos
  const subscriptionValueAnalysis = useMemo(() => {
    return PLATFORMS.map((plat) => {
      const savedInPlat = savedItems.filter((i) => i.platformId === plat.id).length;
      const watchedInPlat = CATALOG.filter(
        (i) => i.platformId === plat.id && state.watchedIds.includes(i.id)
      ).length;
      const score = savedInPlat * 2 + watchedInPlat;
      const costPerInterest = score > 0 ? (plat.priceMonthly / score).toFixed(2) : null;
      return {
        ...plat,
        savedInPlat,
        watchedInPlat,
        score,
        costPerInterest,
      };
    }).sort((a, b) => b.score - a.score);
  }, [savedItems, state.watchedIds]);

  // Recomendados ("porque você viu X")
  const recommendations = useMemo(() => {
    const lastWatched = CATALOG.find((t) => state.watchedIds.includes(t.id)) || CATALOG[0];
    const similar = CATALOG.filter(
      (t) =>
        t.id !== lastWatched.id &&
        !state.watchedIds.includes(t.id) &&
        (t.genre === lastWatched.genre || t.platformId === lastWatched.platformId)
    ).slice(0, 4);
    return { basedOn: lastWatched, items: similar };
  }, [state.watchedIds]);

  // Estatísticas pessoais e Desafio do Mês
  const stats = useMemo(() => {
    const watchedInTop10 = CATALOG.filter((t) => state.watchedIds.includes(t.id)).length;
    const goal = state.monthlyChallengeTarget || 10;
    const remaining = Math.max(0, goal - watchedInTop10);
    const pct = Math.min(100, Math.round((watchedInTop10 / goal) * 100));
    return { watchedInTop10, goal, remaining, pct };
  }, [state.watchedIds, state.monthlyChallengeTarget]);

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/update-rankings');
      if (res.ok) {
        const json = await res.json();
        setState((prev) => ({
          ...prev,
          lastUpdatedIso: new Date().toISOString(),
          lastUpdatedLabel: json.updatedAtBrasilia || prev.lastUpdatedLabel,
          changedTodayBannerDismissed: false,
        }));
      }
      showToast('Rankings diários sincronizados (06:00 BRT)!');
    } catch {
      setState((prev) => ({
        ...prev,
        lastUpdatedIso: new Date().toISOString(),
      }));
      showToast('Última lista válida mantida com segurança!');
    } finally {
      setSyncing(false);
    }
  };

  const toggleSaved = (id) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(id);
      const next = exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds];
      showToast(exists ? 'Removido da Minha Lista' : 'Adicionado à Minha Lista');
      return { ...prev, savedIds: next };
    });
  };

  const toggleWatched = (id) => {
    setState((prev) => {
      const exists = prev.watchedIds.includes(id);
      const next = exists ? prev.watchedIds.filter((x) => x !== id) : [id, ...prev.watchedIds];
      showToast(exists ? 'Marcado como não assistido' : 'Marcado como já assistido!');
      return { ...prev, watchedIds: next };
    });
  };

  const setReaction = (id, reaction) => {
    setState((prev) => ({
      ...prev,
      reactions: { ...prev.reactions, [id]: reaction },
    }));
    showToast('Reação salva!');
  };

  const handleVote = (id) => {
    setState((prev) => {
      const nextVotes = { ...prev.votes };
      if (prev.userVotedId === id) {
        nextVotes[id] = Math.max(0, (nextVotes[id] || 1) - 1);
        return { ...prev, votes: nextVotes, userVotedId: null };
      }
      if (prev.userVotedId) {
        nextVotes[prev.userVotedId] = Math.max(0, (nextVotes[prev.userVotedId] || 1) - 1);
      }
      nextVotes[id] = (nextVotes[id] || 0) + 1;
      return { ...prev, votes: nextVotes, userVotedId: id };
    });
    showToast('Seu voto da semana foi registrado!');
  };

  const handleAddComment = (id) => {
    const txt = newCommentText.trim();
    if (!txt) return;
    setState((prev) => ({
      ...prev,
      comments: {
        ...prev.comments,
        [id]: [txt, ...(prev.comments[id] || [])],
      },
    }));
    setNewCommentText('');
    showToast('Comentário publicado!');
  };

  const runSurprisePick = (modeOverride) => {
    const allowed = state.myPlatforms.length ? state.myPlatforms : PLATFORMS.map((p) => p.id);
    let pool = CATALOG.filter((t) => allowed.includes(t.platformId));
    const m = modeOverride || quizStep.mood;
    if (m === 'rir') pool = pool.filter((t) => t.mood.includes('rir'));
    if (m === 'suspense') pool = pool.filter((t) => t.mood.includes('suspense'));
    if (m === 'acao') pool = pool.filter((t) => t.mood.includes('acao'));
    if (quizStep.time === 'curto') pool = pool.filter((t) => t.durationMin <= 115);
    if (quizStep.company === 'casal') pool = pool.filter((t) => t.audience.includes('casal'));
    if (quizStep.company === 'familia') pool = pool.filter((t) => t.audience.includes('familia'));
    if (quizStep.company === 'criancas') pool = pool.filter((t) => t.audience.includes('criancas'));
    if (!pool.length) pool = CATALOG.filter((t) => allowed.includes(t.platformId));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setSurpriseResult(chosen);
  };

  const handleRouletteToday = () => {
    const dayIndex = new Date().getDate() % CATALOG.length;
    const pick = CATALOG[dayIndex];
    setSurpriseResult(pick);
    setSurpriseModal(true);
    showToast(`Roleta do dia sorteou: ${pick.title}`);
  };

  // Exportar imagem para WhatsApp / Instagram (um título ou a Minha Lista)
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
      ctx.fillStyle = '#22C55E';
      ctx.font = '800 34px system-ui, sans-serif';
      ctx.fillText(`#${singleItem.rank} na ${singleItem.platformName}`, 76, 210);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 62px system-ui, sans-serif';
      ctx.fillText(singleItem.title.slice(0, 28), 76, 310);

      ctx.fillStyle = '#FBBF24';
      ctx.font = '800 38px system-ui, sans-serif';
      ctx.fillText(
        `★ ${singleItem.rating.toFixed(1)} • ${singleItem.genre} • ${singleItem.durationLabel}`,
        76,
        390
      );

      ctx.fillStyle = '#E4E4E7';
      ctx.font = '600 34px system-ui, sans-serif';
      const syn = singleItem.synopsis || '';
      ctx.fillText(syn.slice(0, 52), 76, 510);
      ctx.fillText(syn.slice(52, 104), 76, 560);
      ctx.fillText(syn.slice(104, 156), 76, 610);
    } else if (mode === 'watchlist') {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 60px system-ui, sans-serif';
      ctx.fillText('Minha Lista de Hoje', 76, 220);
      let y = 340;
      (savedItems.length ? savedItems.slice(0, 8) : []).forEach((it, idx) => {
        ctx.fillStyle = '#FBBF24';
        ctx.font = '900 38px system-ui, sans-serif';
        ctx.fillText(`${idx + 1}. ${it.title.slice(0, 32)}`, 76, y);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '700 28px system-ui, sans-serif';
        ctx.fillText(`${it.platformName} (#${it.rank})`, 76, y + 42);
        y += 120;
      });
    } else {
      const plat = PLATFORMS.find((p) => p.id === selectedPlatform);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 62px system-ui, sans-serif';
      ctx.fillText(`Top 10 ${mediaType === 'filmes' ? 'Filmes' : 'Séries'}`, 76, 220);
      ctx.fillStyle = '#FBBF24';
      ctx.font = '800 44px system-ui, sans-serif';
      ctx.fillText(plat?.name || 'Streaming', 76, 285);

      let y = 400;
      currentList.slice(0, 10).forEach((it) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 34px system-ui, sans-serif';
        ctx.fillText(`#${it.rank} ${it.title.slice(0, 34)}`, 76, y);
        y += 125;
      });
    }

    ctx.fillStyle = '#71717A';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(state.lastUpdatedLabel, 76, 1820);

    const a = document.createElement('a');
    a.download =
      mode === 'single' && singleItem
        ? `dez-mais-${singleItem.id}.png`
        : mode === 'watchlist'
        ? 'minha-lista-dez-mais.png'
        : `top10-${selectedPlatform}-${mediaType}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Imagem gerada e pronta para WhatsApp / Instagram!');
  };

  const triviaQuestions = useMemo(() => {
    const sample = CATALOG.slice(0, 6);
    return sample.map((target, idx) => {
      const others = CATALOG.filter((x) => x.id !== target.id).slice(idx, idx + 2);
      const options = [target.title, ...others.map((o) => o.title)].sort();
      return {
        clue: target.synopsis,
        hint: `${target.platformName} • ${target.genre}`,
        answer: target.title,
        options,
      };
    });
  }, []);

  const currentTrivia = triviaQuestions[triviaIndex % triviaQuestions.length];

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

  const shellClass = isDark
    ? 'bg-zinc-950 text-zinc-50'
    : 'bg-slate-50 text-slate-900';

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
              title="Alternar tema claro / escuro"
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
              Diário às 06:00 (Brasília)
            </span>
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="inline-flex items-center gap-1 text-amber-500 font-bold shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Atualizando...' : 'Atualizar'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* Aviso "O top 10 mudou hoje" quando abre o app */}
        {!state.changedTodayBannerDismissed && (
          <div
            className={`rounded-2xl p-3 border flex items-center justify-between gap-3 text-xs ${
              isDark ? 'bg-amber-500/10 border-amber-400/30 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>O Top 10 mudou hoje!</strong> Novas posições e estreias atualizadas às 06:00 (Brasília).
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
              <div
                onClick={() => setDetailItem(dailyNumberOne)}
                className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 cursor-pointer ${cardClass}`}
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                    Widget • Nº 1 do Dia ({dailyNumberOne.platformName})
                  </span>
                  <p className="font-extrabold text-sm truncate mt-0.5">{dailyNumberOne.title}</p>
                  <p className={`text-xs ${mutedClass}`}>
                    {dailyNumberOne.genre} • ★ {dailyNumberOne.rating.toFixed(1)}
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-500 shrink-0">Abrir →</span>
              </div>

              <div className={`rounded-2xl p-3.5 border ${cardClass}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-emerald-500 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> Desafio do Mês
                  </span>
                  <span className="font-bold">
                    {stats.watchedInTop10}/{stats.goal} ({stats.pct}%)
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

            {/* Minhas Plataformas vs Todas + Brasil vs Mundo */}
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
                  {trendScope === 'brasil' ? <MapPin className="w-3.5 h-3.5 text-emerald-400" /> : <Globe className="w-3.5 h-3.5 text-sky-400" />}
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

            {/* Abas das 4 Plataformas */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {visiblePlatforms.map((plat) => {
                const active = selectedPlatform === plat.id;
                return (
                  <button
                    key={plat.id}
                    onClick={() => {
                      setSelectedPlatform(plat.id);
                      setGenreFilter('Todos');
                    }}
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

            {/* Filmes vs Séries + Busca por título, ator, diretor ou palavra-chave */}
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

            {/* Filtros para assistir junto + faixa etária infantil */}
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
                      active
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400'
                        : cardClass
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

            {/* Filtros avançados: Gênero, Nota mínima, Duração, Classificação, Áudio e Temas prontos */}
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
                  <option value={7.5}>Nota ★ 7.5+</option>
                  <option value={8.0}>Nota ★ 8.0+</option>
                  <option value={8.5}>Nota ★ 8.5+</option>
                </select>

                <select
                  value={durationFilter}
                  onChange={(e) => setDurationFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value="todas">Duração: Todas</option>
                  <option value="ate_1h30">Até 1h30</option>
                  <option value="maratona">Maratona</option>
                </select>

                <select
                  value={ageRatingFilter}
                  onChange={(e) => setAgeRatingFilter(e.target.value)}
                  className={`px-2.5 py-1.5 rounded-xl border font-semibold ${cardClass}`}
                >
                  <option value="todas">Classificação: Todas</option>
                  <option value="Livre">Livre</option>
                  <option value="10">10 anos</option>
                  <option value="12">12 anos</option>
                  <option value="14">14 anos</option>
                  <option value="16">16 anos</option>
                  <option value="18">18 anos</option>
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

              {/* Listas temáticas prontas */}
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
                      themeListFilter === th.id
                        ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                        : ''
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade do Top 10 */}
            {currentList.length === 0 ? (
              <div className={`rounded-3xl p-6 border text-center space-y-2 ${cardClass}`}>
                <p className="font-bold text-sm">Nenhum título encontrado com esses filtros</p>
                <p className={`text-xs ${mutedClass}`}>
                  A última lista válida continua preservada. Limpe os filtros para ver os títulos novamente.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setGenreFilter('Todos');
                    setAudienceFilter('todos');
                    setMinRating(0);
                    setDurationFilter('todas');
                    setAgeRatingFilter('todas');
                    setAudioFilter('todos');
                    setThemeListFilter('nenhuma');
                    setOnlyReleasesWeek(false);
                    setOnlyLeavingSoon(false);
                  }}
                  className="bg-amber-400 text-zinc-950 font-extrabold text-xs px-4 py-2 rounded-xl"
                >
                  Limpar todos os filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentList.map((item) => {
                  const isSaved = state.savedIds.includes(item.id);
                  const isWatched = state.watchedIds.includes(item.id);
                  const isTrailerOpen = embeddedTrailerId === item.id;
                  const votesCount = state.votes[item.id] || 0;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-3xl border p-3.5 space-y-3 transition ${cardClass}`}
                    >
                      <div className="flex gap-3.5">
                        <div
                          onClick={() => setDetailItem(item)}
                          className="relative w-24 h-36 rounded-2xl overflow-hidden shrink-0 cursor-pointer bg-zinc-800"
                        >
                          <img
                            src={item.poster}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-1.5 left-1.5 w-8 h-8 rounded-xl bg-zinc-950/90 border border-amber-400/60 text-amber-400 font-black text-sm flex items-center justify-center">
                            {trendScope === 'mundo' ? item.worldRank : item.rank}º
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
                              onClick={() => setDetailItem(item)}
                              className="font-extrabold text-sm leading-snug mt-1.5 cursor-pointer hover:text-amber-400"
                            >
                              {item.title}
                            </h3>

                            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
                              {item.genre} • {item.year} • {item.durationLabel} • {item.ratingAge}
                            </p>

                            {/* Nota do público + crítica lado a lado */}
                            <div className="flex items-center gap-2 mt-1 text-[11px] font-bold">
                              <span className="text-amber-400">★ {item.rating.toFixed(1)}</span>
                              <span className={mutedClass}>• Crítica {item.criticScore}%</span>
                              {item.leavingSoon && (
                                <span className="text-rose-400">• Sai em {item.daysLeft || 3}d</span>
                              )}
                            </div>

                            <p className={`text-xs mt-1.5 line-clamp-2 ${mutedClass}`}>
                              {item.synopsis}
                            </p>
                          </div>

                          {/* Acessibilidade & áudio */}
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

                      {/* Ações rápidas no cartão: Detalhes, Trailer embutido, Já vi, Salvar, Votar, Compartilhar */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-zinc-800/70 text-[11px]">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDetailItem(item)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                          >
                            Detalhes
                          </button>
                          <button
                            onClick={() =>
                              setEmbeddedTrailerId((cur) => (cur === item.id ? null : item.id))
                            }
                            className={`px-2.5 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              isTrailerOpen ? 'bg-rose-500 text-white border-rose-500' : ''
                            }`}
                          >
                            <Play className="w-3 h-3" /> Trailer
                          </button>
                          <button
                            onClick={() => toggleWatched(item.id)}
                            className={`px-2 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              isWatched ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400' : ''
                            }`}
                            title="Você já viu?"
                          >
                            {isWatched ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{isWatched ? 'Já vi' : 'Já vi?'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleVote(item.id)}
                            className={`px-2 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1 ${
                              state.userVotedId === item.id ? 'border-amber-400 text-amber-400' : ''
                            }`}
                            title="Votar no melhor da semana"
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{votesCount}</span>
                          </button>

                          <button
                            onClick={() => toggleSaved(item.id)}
                            className={`p-1.5 rounded-xl border ${
                              isSaved ? 'bg-amber-400/20 border-amber-400 text-amber-400' : ''
                            }`}
                            title="Salvar na Minha Lista"
                          >
                            {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={() => {
                              setShareSingleItem(item);
                              setShareModal(true);
                            }}
                            className="p-1.5 rounded-xl border"
                            title="Compartilhar este título"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Trailer embutido no cartão sem sair do app */}
                      {isTrailerOpen && (
                        <div className="rounded-2xl overflow-hidden border border-zinc-700 bg-black space-y-2 p-2">
                          <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-950">
                            <iframe
                              title={`Trailer ${item.title}`}
                              src={item.trailerEmbedUrl}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] px-1">
                            <span className={mutedClass}>Trailer embutido no app</span>
                            <a
                              href={item.trailerQueryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-400 font-bold inline-flex items-center gap-1"
                            >
                              Abrir no YouTube <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recomendados para você ("porque você viu X") */}
            <section className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
              <div>
                <h2 className="font-extrabold text-sm">
                  Recomendados para você • Porque você viu "{recommendations.basedOn.title}"
                </h2>
                <p className={`text-xs ${mutedClass}`}>
                  Sugestões baseadas no seu histórico de assistidos no app
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recommendations.items.map((rec) => (
                  <div
                    key={rec.id}
                    onClick={() => setDetailItem(rec)}
                    className={`p-2.5 rounded-2xl border flex items-center gap-3 cursor-pointer ${
                      isDark ? 'bg-zinc-950/70 border-zinc-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <img src={rec.poster} alt={rec.title} className="w-12 h-16 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${rec.platformBadgeBg}`}>
                        {rec.platformName} • #{rec.rank}
                      </span>
                      <p className="font-bold text-xs truncate mt-1">{rec.title}</p>
                      <p className={`text-[11px] ${mutedClass}`}>
                        {rec.genre} • ★ {rec.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Selo PATROCINADO aparece apenas quando houver item patrocinado real */}
            {currentList.some((i) => i.isSponsored) && (
              <div className={`rounded-2xl p-3 border text-xs flex items-center justify-between ${cardClass}`}>
                <span>Conteúdo em destaque selecionado</span>
                <span className="px-2 py-0.5 rounded bg-amber-400 text-zinc-950 font-black text-[10px]">
                  PATROCINADO
                </span>
              </div>
            )}
          </>
        )}

        {/* ABA 2: MINHA LISTA & AVISOS */}
        {activeTab === 'minhalista' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base">Minha Lista & Avisos</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Começa vazia por padrão • Avisos de entrada no Top 10 e saída do catálogo
                </p>
              </div>
              <div className="flex items-center gap-2">
                {savedItems.length === 0 && (
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        savedIds: ['nf-m1', 'pv-s1', 'ap-s1'],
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

            {savedAlerts.length > 0 && (
              <div className={`rounded-2xl p-3.5 border space-y-1.5 text-xs ${cardClass}`}>
                <p className="font-extrabold text-amber-400 flex items-center gap-1.5">
                  <Bell className="w-4 h-4" /> Avisos da sua lista hoje
                </p>
                {savedAlerts.map((al) => (
                  <p key={`al-${al.id}`} className={mutedClass}>
                    • <strong>{al.title}</strong> ({al.platformName}):{' '}
                    {al.leavingSoon
                      ? `saindo do catálogo em ${al.daysLeft || 3} dias!`
                      : al.move === 'new'
                      ? 'entrou hoje no Top 10!'
                      : `subiu ${al.delta || 1} posição(ões) no Top 10!`}
                  </p>
                ))}
              </div>
            )}

            {savedItems.length === 0 ? (
              <div className={`rounded-3xl p-8 border text-center space-y-2 ${cardClass}`}>
                <p className="font-bold text-sm">Sua Minha Lista está vazia</p>
                <p className={`text-xs ${mutedClass}`}>
                  Toque no ícone de salvar em qualquer filme ou série do Top 10 para acompanhar avisos aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${cardClass}`}
                  >
                    <div
                      onClick={() => setDetailItem(item)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <img src={item.poster} alt={item.title} className="w-12 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${item.platformBadgeBg}`}>
                            {item.platformName} • #{item.rank}
                          </span>
                          {state.hasSampleListLoaded && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-400">
                              EXEMPLO
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-sm truncate mt-1">{item.title}</p>
                        <p className={`text-xs ${mutedClass}`}>
                          {item.genre} • {item.durationLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSaved(item.id)}
                      className="p-2 rounded-xl bg-zinc-800 text-amber-400 shrink-0"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Ver o que os amigos salvaram na lista deles */}
            <div className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" /> O que os amigos salvaram na lista deles
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {FRIENDS_LISTS.map((fr) => (
                  <div
                    key={fr.friend}
                    className={`p-3 rounded-2xl border ${
                      isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <p className="font-extrabold mb-1.5">{fr.friend}</p>
                    <ul className={`space-y-1 ${mutedClass}`}>
                      {fr.items.map((t) => (
                        <li key={t}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ABA 3: PLATAFORMAS, ASSINATURAS E RENOVAÇÃO */}
        {activeTab === 'plataformas' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-black text-base">Minhas Plataformas & Comparador</h2>
              <p className={`text-xs ${mutedClass}`}>
                Marque o que você assina, veja o custo-benefício pela sua Minha Lista e lembretes de renovação.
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
                        const next = exists ? prev.myPlatforms.filter((x) => x !== plat.id) : [...prev.myPlatforms, plat.id];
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

            {/* "Vale a assinatura?" + Comparador de assinaturas */}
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
                        {index === 0 && <span className="text-emerald-400 mr-1">★ Melhor retorno:</span>}
                        {row.name} — R$ {row.priceMonthly.toFixed(2).replace('.', ',')}/mês
                      </p>
                      <p className={mutedClass}>
                        {row.savedInPlat} na Minha Lista • {row.watchedInPlat} já vistos • 20 títulos no Top 10 diário
                      </p>
                    </div>
                    <div className="text-right font-bold text-amber-400 shrink-0">
                      {row.costPerInterest ? `R$ ${row.costPerInterest}/item` : 'Salve itens'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ABA 4: EXTRAS (HISTÓRICO, CALENDÁRIO, QUIZ, VOTAÇÃO, CONVITE) */}
        {activeTab === 'mais' && (
          <section className="space-y-4">
            {/* O de ontem vs o de hoje & Histórico */}
            <div className={`rounded-3xl p-4 border space-y-3 text-xs ${cardClass}`}>
              <h2 className="font-extrabold text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" /> O de ontem vs o de hoje & Histórico
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-emerald-400 mb-1">Entraram hoje no Top 10</p>
                  {YESTERDAY_SNAPSHOT.enteredToday.map((t) => (
                    <p key={t} className={mutedClass}>• {t}</p>
                  ))}
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-bold text-rose-400 mb-1">Saíram hoje vs ontem</p>
                  {YESTERDAY_SNAPSHOT.exitedToday.map((t) => (
                    <p key={t} className={mutedClass}>• {t}</p>
                  ))}
                </div>
              </div>
              <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                <p className="font-bold text-amber-400 mb-1">Resumo da semana passada</p>
                <p className={mutedClass}>
                  Destaques da semana: {WEEKLY_SNAPSHOT.enteredWeek.join(', ')}.
                </p>
              </div>
            </div>

            {/* Calendário de estreias do mês */}
            <div className={`rounded-3xl p-4 border space-y-2 text-xs ${cardClass}`}>
              <h3 className="font-extrabold text-sm">Calendário de estreias de Dezembro/2026</h3>
              {CATALOG.filter((i) => i.isReleaseThisWeek)
                .slice(0, 6)
                .map((rel) => (
                  <div
                    key={`cal-${rel.id}`}
                    onClick={() => setDetailItem(rel)}
                    className="flex items-center justify-between py-1.5 border-b border-zinc-800/60 last:border-none cursor-pointer"
                  >
                    <span className="font-bold">
                      {rel.releaseDate.split('-').reverse().join('/')} • {rel.title}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${rel.platformBadgeBg}`}>
                      {rel.platformName}
                    </span>
                  </div>
                ))}
            </div>

            {/* Quiz semanal do top 10 (acerte o título pela sinopse) */}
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
                  Próxima pergunta →
                </button>
              </div>
              <p className={mutedClass}>Dica: {currentTrivia.hint}</p>
              <p className="font-semibold text-sm">"{currentTrivia.clue}"</p>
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

            {/* Convite para amigos */}
            <div className={`rounded-3xl p-4 border flex flex-wrap items-center justify-between gap-3 text-xs ${cardClass}`}>
              <div>
                <p className="font-extrabold text-sm flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-emerald-400" /> Convide seus amigos para o Dez Mais Aonde
                </p>
                <p className={mutedClass}>Compartilhe o app para decidirem juntos o que assistir hoje.</p>
              </div>
              <button
                onClick={() => {
                  const txt = 'Olha esse app gratuito para ver o Top 10 diário de filmes e séries na Netflix, Prime Video, Apple TV e Paramount no Brasil: Dez Mais Aonde!';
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
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <img src={detailItem.poster} alt={detailItem.title} className="w-16 h-24 rounded-xl object-cover shrink-0" />
                <div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${detailItem.platformBadgeBg}`}>
                    {detailItem.platformName} • #{detailItem.rank} hoje
                  </span>
                  <h3 className="font-black text-base mt-1">{detailItem.title}</h3>
                  <p className={mutedClass}>
                    {detailItem.genre} • {detailItem.year} • {detailItem.durationLabel} • {detailItem.ratingAge}
                  </p>
                  <p className="text-amber-400 font-bold mt-0.5">
                    ★ Público {detailItem.rating.toFixed(1)} • Crítica {detailItem.criticScore}%
                  </p>
                </div>
              </div>
              <button onClick={() => setDetailItem(null)} className="p-1.5 rounded-full bg-zinc-800 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed">{detailItem.synopsis}</p>

            <div className={`p-3 rounded-2xl border space-y-1 ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
              <p className="font-bold text-amber-400">Escolha do editor: "{detailItem.editorNote}"</p>
              <p className={mutedClass}>Elenco / Direção: {detailItem.actor} • Dir.: {detailItem.director}</p>
              <p className={mutedClass}>
                Onde assistir: Incluído na assinatura {detailItem.platformName} • Aluguel/Compra digital a partir de R$ 14,90
              </p>
            </div>

            {/* Reações por título */}
            <div className="flex items-center gap-1.5">
              {[
                { id: 'quero_ver', label: 'Quero ver' },
                { id: 'ja_vi', label: 'Já vi' },
                { id: 'amei', label: 'Amei ♥' },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setReaction(detailItem.id, r.id)}
                  className={`px-3 py-1.5 rounded-xl border font-bold ${
                    state.reactions[detailItem.id] === r.id ? 'bg-amber-400 text-zinc-950 border-amber-400' : ''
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
                  } else {
                    showToast('Síntese de voz não suportada neste navegador.');
                  }
                }}
                className="ml-auto px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold inline-flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> Ouvir sinopse
              </button>
            </div>

            {/* Comentário curto por título */}
            <div className="space-y-2">
              <p className="font-bold">Comentários da comunidade</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Deixe um comentário curto..."
                  className={`flex-1 px-3 py-2 rounded-xl border ${cardClass}`}
                />
                <button
                  onClick={() => handleAddComment(detailItem.id)}
                  className="px-3 py-2 rounded-xl bg-amber-400 text-zinc-950 font-extrabold"
                >
                  Enviar
                </button>
              </div>
              {(state.comments[detailItem.id] || []).map((c, idx) => (
                <p key={idx} className={`p-2 rounded-xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  • {c}
                </p>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <a
                href={detailItem.trailerQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-amber-400 text-zinc-950 font-extrabold py-2.5 rounded-xl text-center"
              >
                Assistir Trailer
              </a>
              <button
                onClick={() => toggleSaved(detailItem.id)}
                className="flex-1 bg-zinc-800 text-white font-bold py-2.5 rounded-xl"
              >
                {state.savedIds.includes(detailItem.id) ? 'Na Minha Lista ✓' : 'Salvar na Lista'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SURPREENDA-ME / QUIZ RÁPIDO */}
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
              <p className="font-bold">1. Qual o seu humor hoje?</p>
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

              <p className="font-bold">2. Tempo disponível</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'curto', label: 'Até ~1h55' },
                  { id: 'longo', label: 'Sem pressa / Série' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setQuizStep((s) => ({ ...s, time: t.id }))}
                    className={`py-2 rounded-xl border font-bold ${
                      quizStep.time === t.id ? 'bg-amber-400 text-zinc-950 border-amber-400' : ''
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <p className="font-bold">3. Companhia</p>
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
                onClick={() => runSurprisePick()}
                className="bg-amber-400 text-zinc-950 font-extrabold py-2.5 rounded-xl"
              >
                Sugerir título agora
              </button>
              <button
                onClick={handleRouletteToday}
                className="bg-emerald-500 text-zinc-950 font-extrabold py-2.5 rounded-xl inline-flex items-center justify-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" /> Roleta do dia
              </button>
            </div>

            {surpriseResult && (
              <div className={`p-3.5 rounded-2xl border flex gap-3 ${isDark ? 'bg-zinc-950 border-amber-400/50' : 'bg-slate-50 border-amber-400'}`}>
                <img src={surpriseResult.poster} alt={surpriseResult.title} className="w-14 h-20 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${surpriseResult.platformBadgeBg}`}>
                    {surpriseResult.platformName} • #{surpriseResult.rank}
                  </span>
                  <p className="font-black text-sm truncate">{surpriseResult.title}</p>
                  <p className={`line-clamp-2 ${mutedClass}`}>{surpriseResult.synopsis}</p>
                  <button
                    onClick={() => {
                      setSurpriseModal(false);
                      setDetailItem(surpriseResult);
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

      {/* MODAL COMPARTILHAR (TOP 10 OU UM TÍTULO SÓ COMO IMAGEM) */}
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

            <p className={mutedClass}>
              {shareSingleItem
                ? `Gere um card em imagem deste título (#${shareSingleItem.rank} na ${shareSingleItem.platformName}) para WhatsApp e Instagram.`
                : `Top 10 ${mediaType === 'filmes' ? 'Filmes' : 'Séries'} na ${
                    PLATFORMS.find((p) => p.id === selectedPlatform)?.name
                  }.`}
            </p>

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
                    ? `Olha esse destaque do *Dez Mais Aonde*: *${shareSingleItem.title}* (#${shareSingleItem.rank} na ${shareSingleItem.platformName}, ★ ${shareSingleItem.rating.toFixed(1)})!`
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
