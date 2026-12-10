import React, { useState, useEffect, useMemo } from 'react';
import {
  Play, Flame, Tv, Film, Search, Sparkles, Bookmark, BookmarkCheck,
  Share2, Bell, AlertCircle, RefreshCw, Check, X, ArrowUp, ArrowDown,
  Minus, Star, Clock, Layers, Users, Heart, Baby, ExternalLink, Download,
  SlidersHorizontal, CheckCircle2, Info
} from 'lucide-react';

const STORAGE_KEY = 'dez_mais_aonde_v1';

const PLATFORMS = [
  { id: 'netflix', name: 'Netflix', color: '#E50914', badgeBg: 'bg-red-600', textAccent: 'text-red-400', borderAccent: 'border-red-500/40' },
  { id: 'prime', name: 'Prime Video', color: '#00A8E1', badgeBg: 'bg-sky-500', textAccent: 'text-sky-400', borderAccent: 'border-sky-500/40' },
  { id: 'apple', name: 'Apple TV', color: '#A3A3A3', badgeBg: 'bg-zinc-200 text-zinc-950', textAccent: 'text-zinc-200', borderAccent: 'border-zinc-400/40' },
  { id: 'paramount', name: 'Paramount', color: '#0064FF', badgeBg: 'bg-blue-600', textAccent: 'text-blue-400', borderAccent: 'border-blue-500/40' },
];

const makePoster = (title, subtitle, c1, c2) => {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 26);
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 24);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="480" viewBox="0 0 320 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="480" fill="url(#g)"/>
    <circle cx="260" cy="70" r="95" fill="rgba(255,255,255,0.08)"/>
    <circle cx="50" cy="410" r="120" fill="rgba(0,0,0,0.22)"/>
    <rect x="22" y="24" width="96" height="26" rx="8" fill="rgba(0,0,0,0.45)"/>
    <text x="70" y="41" text-anchor="middle" fill="#FBBF24" font-family="sans-serif" font-size="12" font-weight="bold">BRASIL • TOP 10</text>
    <text x="24" y="395" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="900">${safeTitle}</text>
    <text x="24" y="425" fill="rgba(255,255,255,0.82)" font-family="sans-serif" font-size="14" font-weight="600">${safeSub}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const SEED_CATALOG = {
  netflix: {
    filmes: [
      { id: 'nf-m1', rank: 1, move: 'up', delta: 2, title: 'O Agente da Noite: Alvo Final', genre: 'Ação', year: 2026, rating: 7.8, duration: '2h 08m', mood: ['suspense', 'acao'], audience: ['casal'], leavingSoon: false, synopsis: 'Um analista do FBI intercepta uma ligação de emergência que revela uma conspiração no alto escalão em Brasília e Washington.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+acao+suspense+dublado', colors: ['#991B1B', '#09090B'] },
      { id: 'nf-m2', rank: 2, move: 'new', delta: 0, title: 'Férias em Família no Nordeste', genre: 'Comédia', year: 2026, rating: 7.4, duration: '1h 46m', mood: ['rir', 'curto'], audience: ['casal', 'familia', 'criancas'], leavingSoon: false, synopsis: 'Três gerações da mesma família tentam dividir uma casa de praia durante o feriado e transformam o descanso em confusão.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+comedia+brasileira', colors: ['#D97706', '#1E293B'] },
      { id: 'nf-m3', rank: 3, move: 'down', delta: 1, title: 'A Última Testemunha', genre: 'Suspense', year: 2025, rating: 8.1, duration: '1h 58m', mood: ['suspense', 'curto'], audience: ['casal'], leavingSoon: true, synopsis: 'Após presenciar um crime num trem noturno, uma arquiteta precisa descobrir quem entre os passageiros está mentindo.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+suspense+policial', colors: ['#1E3A8A', '#020617'] },
      { id: 'nf-m4', rank: 4, move: 'same', delta: 0, title: 'Guardiões da Floresta Encantada', genre: 'Animação', year: 2026, rating: 8.3, duration: '1h 38m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Dois irmãos descobrem um portal no quintal da avó e ajudam criaturas mágicas a salvar a nascente do rio.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+animacao+infantil+dublado', colors: ['#15803D', '#064E3B'] },
      { id: 'nf-m5', rank: 5, move: 'up', delta: 3, title: 'Amor em Duas Rodas', genre: 'Romance', year: 2026, rating: 7.2, duration: '1h 52m', mood: ['rir', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Dois rivais de entrega urbana acabam dividindo o mesmo ponto e descobrem que têm mais em comum do que imaginavam.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+comedia+romantica', colors: ['#BE185D', '#1E1B4B'] },
      { id: 'nf-m6', rank: 6, move: 'down', delta: 2, title: 'Código Vermelho: Subsolo', genre: 'Ficção Científica', year: 2025, rating: 7.6, duration: '2h 14m', mood: ['suspense', 'acao'], audience: ['casal'], leavingSoon: false, synopsis: 'Presos em uma estação geotérmica isolada, engenheiros enfrentam uma falha crítica que ameaça a superfície.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+ficcao+cientifica', colors: ['#334155', '#09090B'] },
      { id: 'nf-m7', rank: 7, move: 'new', delta: 0, title: 'O Chef Improvisado', genre: 'Comédia', year: 2026, rating: 7.5, duration: '1h 41m', mood: ['rir', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Um contador assume por engano a cozinha de um bistrô estrelado na noite da visita do crítico mais temido do país.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+comedia+culinaria', colors: ['#B45309', '#27272A'] },
      { id: 'nf-m8', rank: 8, move: 'same', delta: 0, title: 'Rota de Colisão', genre: 'Ação', year: 2024, rating: 7.0, duration: '1h 55m', mood: ['acao', 'curto'], audience: ['casal'], leavingSoon: true, synopsis: 'Um ex-piloto de testes precisa escoltar uma testemunha-chave atravessando uma rodovia bloqueada.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+acao+carros', colors: ['#7F1D1D', '#18181B'] },
      { id: 'nf-m9', rank: 9, move: 'up', delta: 1, title: 'Pequenos Detetives do Prédio', genre: 'Aventura', year: 2025, rating: 7.9, duration: '1h 34m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Quatro amigos investigam o sumiço misterioso dos troféus da escola antes da grande final.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+aventura+infantil', colors: ['#0D9488', '#1E293B'] },
      { id: 'nf-m10', rank: 10, move: 'down', delta: 2, title: 'Sombra no Espelho', genre: 'Suspense', year: 2025, rating: 7.3, duration: '1h 49m', mood: ['suspense', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'Ao restaurar um casarão antigo, uma historiadora encontra gravações que preveem os passos dos novos moradores.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+misterio+suspense', colors: ['#4C1D95', '#09090B'] },
    ],
    series: [
      { id: 'nf-s1', rank: 1, move: 'same', delta: 0, title: 'Império do Sol Nascente', genre: 'Drama', year: 2026, rating: 8.7, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Disputas familiares e alianças secretas colocam em jogo o controle da maior construtora da América Latina.', trailerUrl: 'https://www.youtube.com/results?search_query=trailer+serie+drama+nacional', colors: ['#B91C1C', '#0F172A'] },
      { id: 'nf-s2', rank: 2, move: 'up', delta: 2, title: 'Casamento às Cegas: Brasil Ao Vivo', genre: 'Reality', year: 2026, rating: 7.5, seasons: '5 temporadas', mood: ['rir', 'maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Novos participantes buscam um amor verdadeiro sem nunca se verem antes do pedido de casamento.', trailerUrl: 'https://www.youtube.com/results?search_query=casamento+as+cegas+brasil+trailer', colors: ['#DB2777', '#1E1B4B'] },
      { id: 'nf-s3', rank: 3, move: 'new', delta: 0, title: 'Linha Direta: Arquivos Ocultos', genre: 'Documentário', year: 2026, rating: 8.4, seasons: '1 temporada', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Reconstrução minuciosa de casos policiais brasileiros que intrigaram investigadores por décadas.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+documental+investigacao+brasil', colors: ['#1E293B', '#020617'] },
      { id: 'nf-s4', rank: 4, move: 'down', delta: 1, title: 'Vizinhos em Pé de Guerra', genre: 'Comédia', year: 2026, rating: 8.0, seasons: '3 temporadas', mood: ['rir', 'maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'As reuniões de condomínio viram campo de batalha hilário quando dois síndicos disputam a reforma da piscina.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+comedia+condominio', colors: ['#EA580C', '#1C1917'] },
      { id: 'nf-s5', rank: 5, move: 'up', delta: 1, title: 'Academia dos Pequenos Heróis', genre: 'Animação', year: 2025, rating: 8.2, seasons: '4 temporadas', mood: ['rir'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Aprendizes com poderes atrapalhados treinam juntos para proteger a cidade de vilões trapalhões.', trailerUrl: 'https://www.youtube.com/results?search_query=desenho+herois+infantil', colors: ['#16A34A', '#052E16'] },
      { id: 'nf-s6', rank: 6, move: 'same', delta: 0, title: 'Protocolo Zero', genre: 'Suspense', year: 2026, rating: 8.5, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: true, synopsis: 'Um apagão digital paralisa capitais e uma equipe de segurança cibernética corre contra o relógio.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+hacker+suspense', colors: ['#0F766E', '#042F2E'] },
      { id: 'nf-s7', rank: 7, move: 'new', delta: 0, title: 'Receitas de Família', genre: 'Reality', year: 2026, rating: 7.8, seasons: '1 temporada', mood: ['rir'], audience: ['casal', 'familia', 'criancas'], leavingSoon: false, synopsis: 'Duplas de avós e netos cozinham pratos afetivos disputando o prêmio de melhor livro de receitas do Brasil.', trailerUrl: 'https://www.youtube.com/results?search_query=reality+culinaria+familia', colors: ['#CA8A04', '#1C1917'] },
      { id: 'nf-s8', rank: 8, move: 'down', delta: 3, title: 'Horizonte Sombrio', genre: 'Ficção Científica', year: 2025, rating: 8.1, seasons: '3 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Uma expedição científica na Amazônia encontra uma anomalia magnética que altera a passagem do tempo.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+ficcao+cientifica+misterio', colors: ['#4338CA', '#09090B'] },
      { id: 'nf-s9', rank: 9, move: 'up', delta: 1, title: 'Plantão Noturno SP', genre: 'Drama', year: 2025, rating: 8.3, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'O cotidiano intenso de médicos e socorristas em um pronto-socorro movimentado de São Paulo.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+medica+brasileira', colors: ['#0369A1', '#082F49'] },
      { id: 'nf-s10', rank: 10, move: 'same', delta: 0, title: 'Turma da Vila Mágica', genre: 'Animação', year: 2024, rating: 7.9, seasons: '6 temporadas', mood: ['rir'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Aventuras educativas e musicais para crianças pequenas aprenderem sobre amizade e natureza.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+infantil+musical', colors: ['#65A30D', '#1A2E05'] },
    ],
  },
  prime: {
    filmes: [
      { id: 'pv-m1', rank: 1, move: 'up', delta: 1, title: 'Resgate em Alta Altitude', genre: 'Ação', year: 2026, rating: 7.9, duration: '2h 04m', mood: ['acao', 'suspense'], audience: ['casal'], leavingSoon: false, synopsis: 'Uma equipe de resgate alpino enfrenta uma tempestade histórica para salvar passageiros de um teleférico.', trailerUrl: 'https://www.youtube.com/results?search_query=filme+acao+resgate+montanha', colors: ['#0284C7', '#0F172A'] },
      { id: 'pv-m2', rank: 2, move: 'same', delta: 0, title: 'Um Casal Quase Perfeito', genre: 'Comédia', year: 2026, rating: 7.6, duration: '1h 48m', mood: ['rir', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Para conseguir uma promoção, um executivo contrata uma atriz para fingir ser sua noiva durante um fim de semana.', trailerUrl: 'https://www.youtube.com/results?search_query=comedia+romantica+trailer', colors: ['#0369A1', '#1E1B4B'] },
      { id: 'pv-m3', rank: 3, move: 'new', delta: 0, title: 'O Mistério da Ilha Bela', genre: 'Suspense', year: 2026, rating: 7.7, duration: '1h 54m', mood: ['suspense', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'Um casamento luxuoso em uma ilha isolada é interrompido quando o padrinho desaparece sem deixar rastros.', trailerUrl: 'https://www.youtube.com/results?search_query=suspense+ilha+trailer', colors: ['#115E59', '#042F2E'] },
      { id: 'pv-m4', rank: 4, move: 'down', delta: 2, title: 'Corrida Maluca dos Bichos', genre: 'Animação', year: 2025, rating: 8.0, duration: '1h 32m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Animais de um zoológico constroem carros improvisados para vencer um rali beneficente.', trailerUrl: 'https://www.youtube.com/results?search_query=animacao+corrida+animais', colors: ['#16A34A', '#14532D'] },
      { id: 'pv-m5', rank: 5, move: 'up', delta: 2, title: 'Mercenários do Sertão', genre: 'Ação', year: 2026, rating: 8.1, duration: '2h 10m', mood: ['acao'], audience: ['casal'], leavingSoon: false, synopsis: 'Ação e faroeste moderno no interior do Nordeste com perseguições cinematográficas.', trailerUrl: 'https://www.youtube.com/results?search_query=acao+nordeste+cinema+brasileiro', colors: ['#B45309', '#1C1917'] },
      { id: 'pv-m6', rank: 6, move: 'same', delta: 0, title: 'A Casa da Árvore Gigante', genre: 'Aventura', year: 2025, rating: 7.8, duration: '1h 42m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: true, synopsis: 'Primos passam as férias no sítio e encontram um mapa antigo escondido no tronco de uma árvore centenária.', trailerUrl: 'https://www.youtube.com/results?search_query=filme+aventura+familia+criancas', colors: ['#4D7C0F', '#1A2E05'] },
      { id: 'pv-m7', rank: 7, move: 'down', delta: 1, title: 'Sem Saída no 14º Andar', genre: 'Suspense', year: 2025, rating: 7.4, duration: '1h 39m', mood: ['suspense', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'Durante uma tempestade, cinco desconhecidos ficam presos no andar executivo de um arranha-céu.', trailerUrl: 'https://www.youtube.com/results?search_query=suspense+predio+trailer', colors: ['#374151', '#09090B'] },
      { id: 'pv-m8', rank: 8, move: 'new', delta: 0, title: 'Sogra em Dose Dupla', genre: 'Comédia', year: 2026, rating: 7.1, duration: '1h 44m', mood: ['rir', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Duas sogras com personalidades opostas resolvem organizar juntas o chá revelação do primeiro neto.', trailerUrl: 'https://www.youtube.com/results?search_query=comedia+sogra+brasileira', colors: ['#C2410C', '#27272A'] },
      { id: 'pv-m9', rank: 9, move: 'same', delta: 0, title: 'Operação Atlântico', genre: 'Ação', year: 2024, rating: 7.5, duration: '2h 01m', mood: ['acao'], audience: ['casal'], leavingSoon: false, synopsis: 'Submarinos de resgate enfrentam águas profundas para recuperar uma cápsula espacial.', trailerUrl: 'https://www.youtube.com/results?search_query=filme+submarino+acao', colors: ['#1D4ED8', '#020617'] },
      { id: 'pv-m10', rank: 10, move: 'down', delta: 2, title: 'O Robô Jardineiro', genre: 'Animação', year: 2025, rating: 8.2, duration: '1h 36m', mood: ['rir', 'curto'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Um pequeno robô programado para cuidar de plantas aprende o valor da amizade com uma menina curiosa.', trailerUrl: 'https://www.youtube.com/results?search_query=animacao+robo+infantil', colors: ['#059669', '#064E3B'] },
    ],
    series: [
      { id: 'pv-s1', rank: 1, move: 'same', delta: 0, title: 'Os Bastidores do Poder', genre: 'Ação', year: 2026, rating: 8.9, seasons: '4 temporadas', mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Heróis fora de controle enfrentam uma equipe secreta disposta a expor a verdade por trás das grandes corporações.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+acao+super+herois+prime', colors: ['#0284C7', '#09090B'] },
      { id: 'pv-s2', rank: 2, move: 'up', delta: 1, title: 'O Senhor dos Anéis: Terras Antigas', genre: 'Aventura', year: 2026, rating: 8.2, seasons: '3 temporadas', mood: ['maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Reinos forjam alianças épicas enquanto uma antiga sombra retorna às montanhas do leste.', trailerUrl: 'https://www.youtube.com/results?search_query=aneis+do+poder+trailer+dublado', colors: ['#B45309', '#0F172A'] },
      { id: 'pv-s3', rank: 3, move: 'new', delta: 0, title: 'Cangaço Novo: A Revanche', genre: 'Ação', year: 2026, rating: 8.8, seasons: '2 temporadas', mood: ['acao', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'A continuação eletrizante da saga no sertão cearense com novos conflitos políticos e familiares.', trailerUrl: 'https://www.youtube.com/results?search_query=cangaco+novo+trailer', colors: ['#9A3412', '#1C1917'] },
      { id: 'pv-s4', rank: 4, move: 'down', delta: 1, title: 'Reacher: Zona de Risco', genre: 'Ação', year: 2026, rating: 8.6, seasons: '3 temporadas', mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Um ex-investigador militar desembarca numa cidade pacata e desmonta uma rede de contrabando.', trailerUrl: 'https://www.youtube.com/results?search_query=reacher+trailer+dublado', colors: ['#1E3A8A', '#09090B'] },
      { id: 'pv-s5', rank: 5, move: 'up', delta: 2, title: 'LOL: Se Rir, Já Era! Brasil', genre: 'Comédia', year: 2026, rating: 7.9, seasons: '4 temporadas', mood: ['rir', 'maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Dez humoristas brasileiros ficam trancados por seis horas tentando fazer uns aos outros rirem sem esboçar reação.', trailerUrl: 'https://www.youtube.com/results?search_query=lol+se+rir+ja+era+brasil', colors: ['#CA8A04', '#18181B'] },
      { id: 'pv-s6', rank: 6, move: 'same', delta: 0, title: 'Fallout: Abrigo 33', genre: 'Ficção Científica', year: 2026, rating: 8.7, seasons: '2 temporadas', mood: ['acao', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Moradores de bunkers subterrâneos exploram um mundo retrofuturista cheio de segredos e humor ácido.', trailerUrl: 'https://www.youtube.com/results?search_query=fallout+serie+trailer+dublado', colors: ['#1D4ED8', '#1E293B'] },
      { id: 'pv-s7', rank: 7, move: 'down', delta: 2, title: 'Detetives de Sofá', genre: 'Comédia', year: 2025, rating: 7.7, seasons: '2 temporadas', mood: ['rir'], audience: ['casal', 'familia'], leavingSoon: true, synopsis: 'Um casal apaixonado por podcasts criminais tenta resolver um furto no próprio bairro.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+comedia+casal+misterio', colors: ['#0D9488', '#1E293B'] },
      { id: 'pv-s8', rank: 8, move: 'up', delta: 1, title: 'A Lista Terminal', genre: 'Suspense', year: 2025, rating: 8.1, seasons: '2 temporadas', mood: ['suspense', 'acao'], audience: ['casal'], leavingSoon: false, synopsis: 'Um comandante investiga memórias conflitantes após uma emboscada que mudou sua vida.', trailerUrl: 'https://www.youtube.com/results?search_query=a+lista+terminal+trailer', colors: ['#334155', '#020617'] },
      { id: 'pv-s9', rank: 9, move: 'new', delta: 0, title: 'Aventuras na Fazenda Sol', genre: 'Animação', year: 2025, rating: 7.8, seasons: '3 temporadas', mood: ['rir'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Bichinhos curiosos resolvem pequenos desafios todos os dias na fazenda.', trailerUrl: 'https://www.youtube.com/results?search_query=desenho+fazenda+infantil', colors: ['#15803D', '#14532D'] },
      { id: 'pv-s10', rank: 10, move: 'same', delta: 0, title: 'Dom: O Legado', genre: 'Drama', year: 2025, rating: 8.0, seasons: '3 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Drama policial ambientado no Rio de Janeiro sobre escolhas difíceis entre pai e filho.', trailerUrl: 'https://www.youtube.com/results?search_query=serie+dom+prime+video+trailer', colors: ['#7F1D1D', '#09090B'] },
    ],
  },
  apple: {
    filmes: [
      { id: 'ap-m1', rank: 1, move: 'up', delta: 1, title: 'Lobos em Missão Dupla', genre: 'Ação', year: 2026, rating: 7.8, duration: '1h 48m', mood: ['acao', 'rir', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'Dois solucionadores de problemas solitários são obrigados a trabalhar juntos na mesma noite em Nova York.', trailerUrl: 'https://www.youtube.com/results?search_query=lobos+apple+tv+trailer+dublado', colors: ['#3F3F46', '#09090B'] },
      { id: 'ap-m2', rank: 2, move: 'same', delta: 0, title: 'O Plano em Família 2', genre: 'Comédia', year: 2026, rating: 7.5, duration: '1h 53m', mood: ['rir', 'acao', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Um pai de família pacato precisa proteger esposa e filhos quando seu passado como agente volta à tona.', trailerUrl: 'https://www.youtube.com/results?search_query=plano+em+familia+apple+tv+trailer', colors: ['#1E3A8A', '#18181B'] },
      { id: 'ap-m3', rank: 3, move: 'new', delta: 0, title: 'Assassinos da Lua das Flores', genre: 'Drama', year: 2024, rating: 8.4, duration: '3h 26m', mood: ['suspense'], audience: ['casal'], leavingSoon: false, synopsis: 'Investigação histórica sobre crimes motivados por ganância na década de 1920.', trailerUrl: 'https://www.youtube.com/results?search_query=assassinos+da+lua+das+flores+trailer', colors: ['#78350F', '#09090B'] },
      { id: 'ap-m4', rank: 4, move: 'down', delta: 1, title: 'Luck: A Sorte está Lançada', genre: 'Animação', year: 2024, rating: 7.7, duration: '1h 45m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'A garota mais azarada do mundo descobre a Terra da Sorte e tenta mudar seu destino com um gato preto falante.', trailerUrl: 'https://www.youtube.com/results?search_query=luck+apple+tv+trailer+dublado', colors: ['#15803D', '#064E3B'] },
      { id: 'ap-m5', rank: 5, move: 'up', delta: 2, title: 'Tetris: O Jogo por Trás do Muro', genre: 'Suspense', year: 2024, rating: 8.1, duration: '1h 58m', mood: ['suspense', 'curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'A história real da disputa internacional pelos direitos do videogame mais famoso do mundo.', trailerUrl: 'https://www.youtube.com/results?search_query=tetris+filme+trailer+dublado', colors: ['#B91C1C', '#18181B'] },
      { id: 'ap-m6', rank: 6, move: 'same', delta: 0, title: 'Argylle: O Superespião', genre: 'Ação', year: 2025, rating: 7.1, duration: '2h 19m', mood: ['acao', 'rir'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Uma autora de romances de espionagem percebe que seus livros estão prevendo ações reais de espiões.', trailerUrl: 'https://www.youtube.com/results?search_query=argylle+trailer+dublado', colors: ['#92400E', '#09090B'] },
      { id: 'ap-m7', rank: 7, move: 'down', delta: 2, title: 'No Ritmo do Coração (CODA)', genre: 'Drama', year: 2023, rating: 8.6, duration: '1h 51m', mood: ['curto'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Única ouvinte em uma família surda, uma jovem precisa escolher entre o negócio da família e o sonho da música.', trailerUrl: 'https://www.youtube.com/results?search_query=no+ritmo+do+coracao+coda+trailer', colors: ['#0369A1', '#0F172A'] },
      { id: 'ap-m8', rank: 8, move: 'new', delta: 0, title: 'O Menino, a Toupeira, a Raposa e o Cavalo', genre: 'Animação', year: 2024, rating: 8.5, duration: '0h 34m', mood: ['curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Curta premiado sobre gentileza, coragem e amizade em uma jornada pela neve.', trailerUrl: 'https://www.youtube.com/results?search_query=o+menino+a+toupeira+a+raposa+e+o+cavalo+trailer', colors: ['#52525B', '#18181B'] },
      { id: 'ap-m9', rank: 9, move: 'same', delta: 0, title: 'Greyhound: Na Mira do Inimigo', genre: 'Ação', year: 2023, rating: 7.8, duration: '1h 31m', mood: ['acao', 'suspense', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'Um comandante lidera um comboio aliado cruzando águas perigosas durante cinco dias tensos.', trailerUrl: 'https://www.youtube.com/results?search_query=greyhound+trailer+dublado', colors: ['#1E293B', '#020617'] },
      { id: 'ap-m10', rank: 10, move: 'down', delta: 1, title: 'Spirited: Um Conto Natalino', genre: 'Comédia', year: 2024, rating: 7.4, duration: '2h 07m', mood: ['rir'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Comédia musical natalina em que o fantasma escolhe o alvo mais difícil de todos.', trailerUrl: 'https://www.youtube.com/results?search_query=spirited+apple+tv+trailer', colors: ['#166534', '#7F1D1D'] },
    ],
    series: [
      { id: 'ap-s1', rank: 1, move: 'same', delta: 0, title: 'Ruptura (Severance)', genre: 'Suspense', year: 2026, rating: 9.1, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Funcionários passam por um procedimento que separa completamente suas memórias de trabalho e vida pessoal.', trailerUrl: 'https://www.youtube.com/results?search_query=ruptura+severance+apple+tv+trailer', colors: ['#0F766E', '#09090B'] },
      { id: 'ap-s2', rank: 2, move: 'up', delta: 1, title: 'Ted Lasso', genre: 'Comédia', year: 2025, rating: 9.0, seasons: '3 temporadas', mood: ['rir', 'maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Um técnico de futebol americano otimista é contratado para treinar um clube inglês sem saber nada do esporte.', trailerUrl: 'https://www.youtube.com/results?search_query=ted+lasso+trailer+dublado', colors: ['#1D4ED8', '#1E293B'] },
      { id: 'ap-s3', rank: 3, move: 'up', delta: 2, title: 'Silo', genre: 'Ficção Científica', year: 2026, rating: 8.6, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Milhares de pessoas vivem em um silo subterrâneo gigante sem saber quem o construiu ou o que há lá fora.', trailerUrl: 'https://www.youtube.com/results?search_query=silo+apple+tv+trailer+dublado', colors: ['#44403C', '#09090B'] },
      { id: 'ap-s4', rank: 4, move: 'down', delta: 1, title: 'Slow Horses', genre: 'Suspense', year: 2026, rating: 8.7, seasons: '4 temporadas', mood: ['suspense', 'rir', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Agentes britânicos rebaixados por erros na carreira acabam desvendando ameaças reais em Londres.', trailerUrl: 'https://www.youtube.com/results?search_query=slow+horses+trailer+dublado', colors: ['#27272A', '#09090B'] },
      { id: 'ap-s5', rank: 5, move: 'new', delta: 0, title: 'Falando a Real (Shrinking)', genre: 'Comédia', year: 2026, rating: 8.5, seasons: '2 temporadas', mood: ['rir', 'maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Um terapeuta decide quebrar as regras e dizer exatamente o que pensa aos seus pacientes.', trailerUrl: 'https://www.youtube.com/results?search_query=falando+a+real+shrinking+trailer', colors: ['#0284C7', '#1E293B'] },
      { id: 'ap-s6', rank: 6, move: 'same', delta: 0, title: 'Acima de Qualquer Suspeita', genre: 'Suspense', year: 2025, rating: 8.2, seasons: '1 temporada', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Um promotor respeitado torna-se o principal suspeito de um crime que abala toda a promotoria.', trailerUrl: 'https://www.youtube.com/results?search_query=acima+de+qualquer+suspeita+apple+tv+trailer', colors: ['#1E3A8A', '#020617'] },
      { id: 'ap-s7', rank: 7, move: 'down', delta: 2, title: 'Fundação', genre: 'Ficção Científica', year: 2025, rating: 8.1, seasons: '3 temporadas', mood: ['maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Exilados tentam salvar a civilização galáctica diante da queda prevista de um império milenar.', trailerUrl: 'https://www.youtube.com/results?search_query=fundacao+apple+tv+trailer+dublado', colors: ['#6D28D9', '#09090B'] },
      { id: 'ap-s8', rank: 8, move: 'up', delta: 1, title: 'The Morning Show', genre: 'Drama', year: 2025, rating: 8.3, seasons: '4 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Bastidores de um telejornal matinal de grande audiência nos Estados Unidos.', trailerUrl: 'https://www.youtube.com/results?search_query=the+morning+show+trailer+dublado', colors: ['#B91C1C', '#18181B'] },
      { id: 'ap-s9', rank: 9, move: 'same', delta: 0, title: 'Snoopy e Sua Turma', genre: 'Animação', year: 2024, rating: 8.4, seasons: '3 temporadas', mood: ['rir'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Charlie Brown, Snoopy e toda a turma em novas histórias leves para toda a família.', trailerUrl: 'https://www.youtube.com/results?search_query=snoopy+show+apple+tv+trailer', colors: ['#CA8A04', '#1E3A8A'] },
      { id: 'ap-s10', rank: 10, move: 'new', delta: 0, title: 'Matéria Escura', genre: 'Ficção Científica', year: 2025, rating: 8.3, seasons: '1 temporada', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Um físico é sequestrado para uma versão alternativa de sua própria vida e luta para voltar para sua família.', trailerUrl: 'https://www.youtube.com/results?search_query=materia+escura+apple+tv+trailer', colors: ['#312E81', '#09090B'] },
    ],
  },
  paramount: {
    filmes: [
      { id: 'pm-m1', rank: 1, move: 'same', delta: 0, title: 'Top Gun: Maverick', genre: 'Ação', year: 2023, rating: 8.8, duration: '2h 10m', mood: ['acao'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Depois de mais de 30 anos de serviço, Maverick treina uma nova geração de pilotos para uma missão arriscada.', trailerUrl: 'https://www.youtube.com/results?search_query=top+gun+maverick+trailer+dublado', colors: ['#1D4ED8', '#09090B'] },
      { id: 'pm-m2', rank: 2, move: 'up', delta: 2, title: 'Missão: Impossível — Acerto Final', genre: 'Ação', year: 2026, rating: 8.5, duration: '2h 28m', mood: ['acao', 'suspense'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Ethan Hunt e sua equipe enfrentam uma inteligência artificial fora de controle ao redor do globo.', trailerUrl: 'https://www.youtube.com/results?search_query=missao+impossivel+trailer+dublado', colors: ['#991B1B', '#09090B'] },
      { id: 'pm-m3', rank: 3, move: 'new', delta: 0, title: 'Patrulha Canina: Super Filhotes', genre: 'Animação', year: 2025, rating: 7.8, duration: '1h 28m', mood: ['rir', 'curto'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Um meteoro mágico dá superpoderes aos filhotes da Baía da Aventura.', trailerUrl: 'https://www.youtube.com/results?search_query=patrulha+canina+filme+trailer+dublado', colors: ['#0284C7', '#B91C1C'] },
      { id: 'pm-m4', rank: 4, move: 'down', delta: 1, title: 'Um Lugar Silencioso: Dia Um', genre: 'Suspense', year: 2025, rating: 7.7, duration: '1h 39m', mood: ['suspense', 'curto'], audience: ['casal'], leavingSoon: false, synopsis: 'O primeiro dia em que Nova York precisou aprender a sobreviver em completo silêncio.', trailerUrl: 'https://www.youtube.com/results?search_query=um+lugar+silencioso+dia+um+trailer', colors: ['#27272A', '#020617'] },
      { id: 'pm-m5', rank: 5, move: 'up', delta: 1, title: 'Sonic 3: O Filme', genre: 'Aventura', year: 2025, rating: 8.2, duration: '1h 50m', mood: ['rir', 'acao', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Sonic, Knuckles e Tails unem forças contra um novo adversário misterioso e veloz.', trailerUrl: 'https://www.youtube.com/results?search_query=sonic+3+trailer+dublado', colors: ['#1E40AF', '#7F1D1D'] },
      { id: 'pm-m6', rank: 6, move: 'same', delta: 0, title: 'Bob Esponja: O Resgate', genre: 'Animação', year: 2023, rating: 7.5, duration: '1h 31m', mood: ['rir', 'curto'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'Bob Esponja e Patrick partem numa jornada cheia de humor para resgatar o caracol Gary.', trailerUrl: 'https://www.youtube.com/results?search_query=bob+esponja+filme+trailer+dublado', colors: ['#CA8A04', '#0369A1'] },
      { id: 'pm-m7', rank: 7, move: 'down', delta: 2, title: 'Transformers: O Despertar', genre: 'Ação', year: 2024, rating: 7.4, duration: '2h 07m', mood: ['acao'], audience: ['familia'], leavingSoon: true, synopsis: 'Autobots e Maximals se unem nos anos 1990 para impedir a chegada de uma ameaça planetária.', trailerUrl: 'https://www.youtube.com/results?search_query=transformers+o+despertar+das+feras+trailer', colors: ['#B45309', '#18181B'] },
      { id: 'pm-m8', rank: 8, move: 'new', delta: 0, title: 'Amigos Imaginários (IF)', genre: 'Comédia', year: 2025, rating: 7.6, duration: '1h 44m', mood: ['rir', 'curto'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Uma menina passa a enxergar os amigos imaginários esquecidos de todo mundo.', trailerUrl: 'https://www.youtube.com/results?search_query=amigos+imaginarios+filme+trailer+dublado', colors: ['#6D28D9', '#1E293B'] },
      { id: 'pm-m9', rank: 9, move: 'same', delta: 0, title: 'Dungeons & Dragons: Honra Entre Rebeldes', genre: 'Aventura', year: 2024, rating: 8.1, duration: '2h 14m', mood: ['rir', 'acao'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'Um grupo improvável de aventureiros planeja um roubo épico em um mundo cheio de magia e humor.', trailerUrl: 'https://www.youtube.com/results?search_query=dungeons+and+dragons+trailer+dublado', colors: ['#9A3412', '#1C1917'] },
      { id: 'pm-m10', rank: 10, move: 'down', delta: 1, title: 'Sorria 2', genre: 'Suspense', year: 2025, rating: 7.5, duration: '2h 07m', mood: ['suspense'], audience: ['casal'], leavingSoon: false, synopsis: 'Uma estrela pop começa a viver eventos inexplicáveis antes de sua turnê mundial.', trailerUrl: 'https://www.youtube.com/results?search_query=sorria+2+trailer+dublado', colors: ['#991B1B', '#020617'] },
    ],
    series: [
      { id: 'pm-s1', rank: 1, move: 'same', delta: 0, title: 'Yellowstone', genre: 'Drama', year: 2025, rating: 8.9, seasons: '5 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'A família Dutton luta para proteger a maior fazenda contígua dos Estados Unidos contra interesses políticos e imobiliários.', trailerUrl: 'https://www.youtube.com/results?search_query=yellowstone+trailer+dublado', colors: ['#78350F', '#09090B'] },
      { id: 'pm-s2', rank: 2, move: 'up', delta: 2, title: 'Tulsa King', genre: 'Drama', year: 2026, rating: 8.4, seasons: '3 temporadas', mood: ['acao', 'rir', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Um veterano mafioso de Nova York é enviado para Oklahoma e constrói um novo império com aliados improváveis.', trailerUrl: 'https://www.youtube.com/results?search_query=tulsa+king+trailer+dublado', colors: ['#1E3A8A', '#09090B'] },
      { id: 'pm-s3', rank: 3, move: 'new', delta: 0, title: 'Landman: Terra de Negócios', genre: 'Drama', year: 2026, rating: 8.5, seasons: '2 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'O universo bilionário e arriscado das plataformas de petróleo no oeste do Texas.', trailerUrl: 'https://www.youtube.com/results?search_query=landman+paramount+trailer+dublado', colors: ['#B45309', '#18181B'] },
      { id: 'pm-s4', rank: 4, move: 'down', delta: 1, title: 'Operação: Lioness', genre: 'Ação', year: 2025, rating: 8.3, seasons: '2 temporadas', mood: ['acao', 'suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Agentes infiltradas em missões internacionais de alto risco.', trailerUrl: 'https://www.youtube.com/results?search_query=operacao+lioness+trailer+dublado', colors: ['#334155', '#020617'] },
      { id: 'pm-s5', rank: 5, move: 'up', delta: 1, title: '1923', genre: 'Drama', year: 2025, rating: 8.6, seasons: '2 temporadas', mood: ['maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'A geração anterior da família Dutton enfrenta secas históricas e a Grande Depressão.', trailerUrl: 'https://www.youtube.com/results?search_query=1923+serie+trailer+dublado', colors: ['#92400E', '#1C1917'] },
      { id: 'pm-s6', rank: 6, move: 'same', delta: 0, title: 'Halo', genre: 'Ficção Científica', year: 2025, rating: 7.9, seasons: '2 temporadas', mood: ['acao', 'maratona'], audience: ['casal', 'familia'], leavingSoon: true, synopsis: 'No século 26, supersoldados defendem a humanidade de uma aliança alienígena.', trailerUrl: 'https://www.youtube.com/results?search_query=halo+serie+trailer+dublado', colors: ['#15803D', '#09090B'] },
      { id: 'pm-s7', rank: 7, move: 'down', delta: 2, title: 'Bob Esponja Calça Quadrada', genre: 'Animação', year: 2024, rating: 8.5, seasons: '14 temporadas', mood: ['rir'], audience: ['criancas', 'familia'], leavingSoon: false, synopsis: 'As clássicas aventuras na Fenda do Biquíni.', trailerUrl: 'https://www.youtube.com/results?search_query=bob+esponja+episodio+dublado', colors: ['#EAB308', '#0284C7'] },
      { id: 'pm-s8', rank: 8, move: 'up', delta: 1, title: 'Mayor of Kingstown', genre: 'Suspense', year: 2025, rating: 8.2, seasons: '3 temporadas', mood: ['suspense', 'maratona'], audience: ['casal'], leavingSoon: false, synopsis: 'Uma família atua como mediadora entre polícia, presos e políticos em uma cidade movida pelo sistema prisional.', trailerUrl: 'https://www.youtube.com/results?search_query=mayor+of+kingstown+trailer', colors: ['#27272A', '#09090B'] },
      { id: 'pm-s9', rank: 9, move: 'new', delta: 0, title: 'iCarly: O Retorno', genre: 'Comédia', year: 2024, rating: 7.5, seasons: '3 temporadas', mood: ['rir'], audience: ['familia', 'criancas'], leavingSoon: false, synopsis: 'Carly e seus amigos relançam seu programa na internet já adultos.', trailerUrl: 'https://www.youtube.com/results?search_query=icarly+paramount+trailer+dublado', colors: ['#DB2777', '#1E1B4B'] },
      { id: 'pm-s10', rank: 10, move: 'same', delta: 0, title: 'Star Trek: Strange New Worlds', genre: 'Ficção Científica', year: 2025, rating: 8.6, seasons: '3 temporadas', mood: ['maratona'], audience: ['casal', 'familia'], leavingSoon: false, synopsis: 'A tripulação da USS Enterprise explora novos mundos antes da era do Capitão Kirk.', trailerUrl: 'https://www.youtube.com/results?search_query=star+trek+strange+new+worlds+trailer', colors: ['#1D4ED8', '#020617'] },
    ],
  },
};

export default function DezMaisAonde() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      myPlatforms: ['netflix', 'prime', 'apple', 'paramount'],
      onlyMyPlatforms: true,
      savedIds: ['nf-m3', 'pv-s1', 'ap-s1'],
      lastUpdatedBrasilia: '09/12/2026 às 06:00 (Horário de Brasília)',
      sourceStatus: { tmdb: 'ok', flixpatrol: 'ok', justwatch: 'ok' },
    };
  });

  const [selectedPlatform, setSelectedPlatform] = useState('netflix');
  const [mediaType, setMediaType] = useState('filmes'); // 'filmes' | 'series'
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('Todos');
  const [audienceFilter, setAudienceFilter] = useState('todos'); // 'todos' | 'casal' | 'familia' | 'criancas'
  const [activeTab, setActiveTab] = useState('top10'); // 'top10' | 'minhalista' | 'plataformas'
  const [detailItem, setDetailItem] = useState(null);
  const [surpriseModal, setSurpriseModal] = useState(false);
  const [surpriseResult, setSurpriseResult] = useState(null);
  const [shareModal, setShareModal] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // Garante que a plataforma selecionada esteja visível quando "Minhas plataformas" está ativo
  const visiblePlatforms = useMemo(() => {
    if (!state.onlyMyPlatforms || state.myPlatforms.length === 0) return PLATFORMS;
    return PLATFORMS.filter((p) => state.myPlatforms.includes(p.id));
  }, [state.onlyMyPlatforms, state.myPlatforms]);

  useEffect(() => {
    if (!visiblePlatforms.some((p) => p.id === selectedPlatform) && visiblePlatforms[0]) {
      setSelectedPlatform(visiblePlatforms[0].id);
    }
  }, [visiblePlatforms, selectedPlatform]);

  // Lista plana de todos os títulos com metadados de plataforma
  const allTitles = useMemo(() => {
    const list = [];
    PLATFORMS.forEach((plat) => {
      ['filmes', 'series'].forEach((kind) => {
        (SEED_CATALOG[plat.id]?.[kind] || []).forEach((item) => {
          list.push({
            ...item,
            kind,
            platformId: plat.id,
            platformName: plat.name,
            platformBadgeBg: plat.badgeBg,
            poster: makePoster(item.title, `${plat.name} • #${item.rank}`, item.colors[0], item.colors[1]),
          });
        });
      });
    });
    return list;
  }, []);

  const currentList = useMemo(() => {
    const base = allTitles.filter(
      (t) => t.platformId === selectedPlatform && t.kind === mediaType
    );
    return base.filter((item) => {
      const matchesSearch =
        !searchQuery.trim() ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.genre.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGenre = genreFilter === 'Todos' || item.genre === genreFilter;
      const matchesAudience =
        audienceFilter === 'todos' || item.audience.includes(audienceFilter);
      return matchesSearch && matchesGenre && matchesAudience;
    });
  }, [allTitles, selectedPlatform, mediaType, searchQuery, genreFilter, audienceFilter]);

  const availableGenres = useMemo(() => {
    const set = new Set(['Todos']);
    allTitles
      .filter((t) => t.platformId === selectedPlatform && t.kind === mediaType)
      .forEach((t) => set.add(t.genre));
    return Array.from(set);
  }, [allTitles, selectedPlatform, mediaType]);

  // Sincronização manual/automática (06:00 BRT com fallback resiliente)
  const handleSyncCheck = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/update-rankings');
      if (res.ok) {
        const json = await res.json();
        setState((prev) => ({
          ...prev,
          lastUpdatedBrasilia: `${json.updatedAtBrasilia} (Horário de Brasília)`,
          sourceStatus: json.sources || prev.sourceStatus,
        }));
        showToast('Rankings sincronizados com TMDB + FlixPatrol/JustWatch!');
      } else {
        throw new Error('Fallback local');
      }
    } catch {
      const nowStr = new Date().toLocaleString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      setState((prev) => ({
        ...prev,
        lastUpdatedBrasilia: `${nowStr} (Horário de Brasília • Cache válido ativo)`,
      }));
      showToast('Lista válida mantida! Atualização automática programada às 06:00 BRT.');
    } finally {
      setSyncing(false);
    }
  };

  const togglePlatform = (id) => {
    setState((prev) => {
      const exists = prev.myPlatforms.includes(id);
      const next = exists
        ? prev.myPlatforms.filter((p) => p !== id)
        : [...prev.myPlatforms, id];
      return { ...prev, myPlatforms: next.length ? next : [id] };
    });
  };

  const toggleSaved = (id) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(id);
      const next = exists
        ? prev.savedIds.filter((s) => s !== id)
        : [id, ...prev.savedIds];
      showToast(exists ? 'Removido da Minha Lista' : 'Salvo na Minha Lista com alertas!');
      return { ...prev, savedIds: next };
    });
  };

  const savedItems = useMemo(
    () => allTitles.filter((t) => state.savedIds.includes(t.id)),
    [allTitles, state.savedIds]
  );

  const savedAlertsCount = useMemo(
    () => savedItems.filter((t) => t.leavingSoon || t.move === 'new' || t.move === 'up').length,
    [savedItems]
  );

  // Surpreenda-me / O que assistir hoje?
  const handleSurpriseMe = (criterion) => {
    const allowedPlatforms = state.myPlatforms.length ? state.myPlatforms : PLATFORMS.map((p) => p.id);
    let pool = allTitles.filter((t) => allowedPlatforms.includes(t.platformId));
    if (criterion === 'rir') pool = pool.filter((t) => t.mood.includes('rir'));
    if (criterion === 'suspense') pool = pool.filter((t) => t.mood.includes('suspense'));
    if (criterion === 'acao') pool = pool.filter((t) => t.mood.includes('acao'));
    if (criterion === 'curto') pool = pool.filter((t) => t.kind === 'filmes' && t.mood.includes('curto'));
    if (criterion === 'maratona') pool = pool.filter((t) => t.kind === 'series');
    if (criterion === 'casal') pool = pool.filter((t) => t.audience.includes('casal'));
    if (criterion === 'criancas') pool = pool.filter((t) => t.audience.includes('criancas'));

    if (!pool.length) pool = allTitles;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSurpriseResult(pick);
  };

  // Texto e imagem para WhatsApp e Instagram
  const shareText = useMemo(() => {
    const platObj = PLATFORMS.find((p) => p.id === selectedPlatform);
    const top5 = currentList
      .slice(0, 5)
      .map((item) => `${item.rank}º ${item.title} (${item.genre})`)
      .join('\n');
    return `🔥 *Dez Mais Aonde — Top ${mediaType === 'filmes' ? 'Filmes' : 'Séries'} hoje na ${platObj?.name}*\n\n${top5}\n\nVeja o Top 10 completo e descubra onde assistir!`;
  }, [currentList, selectedPlatform, mediaType]);

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadInstagramCard = () => {
    const platObj = PLATFORMS.find((p) => p.id === selectedPlatform);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('DEZ MAIS AONDE • BRASIL', 80, 150);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 68px sans-serif';
    ctx.fillText(`Top 10 ${mediaType === 'filmes' ? 'Filmes' : 'Séries'}`, 80, 240);
    ctx.fillStyle = '#38BDF8';
    ctx.fillText(platObj?.name || '', 80, 320);

    let y = 440;
    currentList.slice(0, 10).forEach((item) => {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(80, y - 55, 920, 105);

      ctx.fillStyle = '#F59E0B';
      ctx.font = '900 44px sans-serif';
      ctx.fillText(`#${item.rank}`, 110, y + 12);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(item.title.slice(0, 34), 220, y + 8);

      y += 130;
    });

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 30px sans-serif';
    ctx.fillText(`Atualizado: ${state.lastUpdatedBrasilia}`, 80, 1810);

    const link = document.createElement('a');
    link.download = `dez-mais-${selectedPlatform}-${mediaType}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Imagem pronta para postar nos Stories do Instagram!');
  };

  const renderMoveBadge = (item) => {
    if (item.move === 'new') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-slate-950">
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
      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400">
        <Minus className="w-3 h-3" /> =
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 pb-24">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 max-w-[92vw]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-md">
              10+
            </div>
            <div>
              <h1 className="font-black text-base tracking-tight leading-none">
                Dez Mais <span className="text-amber-400">Aonde</span>
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Os 10 mais assistidos hoje, e onde assistir
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setSurpriseResult(null);
                setSurpriseModal(true);
              }}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Surpreenda-me</span>
            </button>

            <button
              onClick={() => setShareModal(true)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800"
              title="Compartilhar Top 10"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra de Status da Atualização Automática 06:00 BRT */}
        <div className="bg-slate-900/90 border-t border-slate-800/80 px-4 py-1.5">
          <div className="max-w-3xl mx-auto flex items-center justify-between text-[11px] text-slate-400">
            <span className="truncate">
              Atualizado: <strong className="text-slate-200">{state.lastUpdatedBrasilia}</strong>
            </span>
            <button
              onClick={handleSyncCheck}
              disabled={syncing}
              className="inline-flex items-center gap-1 text-amber-400 font-bold shrink-0 ml-2"
            >
              <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Atualizando...' : 'Sincronizar'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* ABA 1: TOP 10 */}
        {activeTab === 'top10' && (
          <>
            {/* Seletor rápido: Minhas plataformas vs Todas */}
            <div className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-2.5 text-xs">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Mostrando:{' '}
                  <strong>
                    {state.onlyMyPlatforms
                      ? `Minhas plataformas (${state.myPlatforms.length})`
                      : 'Todas as 4 plataformas'}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() =>
                    setState((prev) => ({ ...prev, onlyMyPlatforms: !prev.onlyMyPlatforms }))
                  }
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-amber-400 font-bold"
                >
                  {state.onlyMyPlatforms ? 'Ver todas' : 'Só as minhas'}
                </button>
                <button
                  onClick={() => setActiveTab('plataformas')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-semibold"
                >
                  Editar
                </button>
              </div>
            </div>

            {/* Abas das Plataformas */}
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
                        ? 'bg-white text-slate-950 border-white shadow-md'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {plat.name}
                  </button>
                );
              })}
            </div>

            {/* Filmes vs Séries + Busca */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-2xl border border-slate-800 text-xs font-extrabold">
                <button
                  onClick={() => setMediaType('filmes')}
                  className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
                    mediaType === 'filmes'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Film className="w-4 h-4" /> Top 10 Filmes
                </button>
                <button
                  onClick={() => setMediaType('series')}
                  className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
                    mediaType === 'series'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Tv className="w-4 h-4" /> Top 10 Séries
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar título ou gênero..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-amber-400"
                />
              </div>
            </div>

            {/* Filtros para Assistir Junto + Gênero */}
            <div className="space-y-2">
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
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{aud.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                {availableGenres.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenreFilter(g)}
                    className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap ${
                      genreFilter === g
                        ? 'bg-slate-200 text-slate-950'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista Top 10 */}
            {currentList.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-2">
                <p className="font-bold text-sm">Nenhum título encontrado com esses filtros</p>
                <p className="text-xs text-slate-400">
                  A última lista válida do dia continua ativa. Limpe a busca ou troque o filtro de público.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setGenreFilter('Todos');
                    setAudienceFilter('todos');
                  }}
                  className="mt-2 bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentList.map((item) => {
                  const isSaved = state.savedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => setDetailItem(item)}
                      className="group bg-slate-900 border border-slate-800 hover:border-amber-400/50 rounded-3xl p-3 flex gap-3.5 cursor-pointer transition active:scale-99"
                    >
                      {/* Capa grande com número do ranking */}
                      <div className="relative w-24 h-36 rounded-2xl overflow-hidden shrink-0 bg-slate-800">
                        <img
                          src={item.poster}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1.5 left-1.5 w-8 h-8 rounded-xl bg-slate-950/90 border border-amber-400/50 text-amber-400 font-black text-sm flex items-center justify-center">
                          {item.rank}º
                        </div>
                      </div>

                      {/* Informações */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${item.platformBadgeBg}`}
                            >
                              {item.platformName}
                            </span>
                            {renderMoveBadge(item)}
                          </div>

                          <h3 className="font-extrabold text-sm text-white leading-snug mt-2 line-clamp-2 group-hover:text-amber-300">
                            {item.title}
                          </h3>

                          <p className="text-xs text-slate-400 mt-1">
                            {item.genre} • {item.year} •{' '}
                            {item.kind === 'filmes' ? item.duration : item.seasons}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="text-[11px] text-amber-400 font-bold">
                            Ver sinopse e trailer →
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaved(item.id);
                            }}
                            className={`p-2 rounded-xl border ${
                              isSaved
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                : 'bg-slate-800 border-slate-700 text-slate-300'
                            }`}
                            title="Salvar na Minha Lista"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Espaço discreto de apoio gratuito */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl px-4 py-2.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>Dez Mais Aonde é 100% gratuito • Ranking diário às 06:00 (Brasília)</span>
              <span className="uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                Patrocinado
              </span>
            </div>
          </>
        )}

        {/* ABA 2: MINHA LISTA & AVISOS */}
        {activeTab === 'minhalista' && (
          <section className="space-y-3">
            <div>
              <h2 className="font-black text-base">Minha Lista & Avisos</h2>
              <p className="text-xs text-slate-400">
                Salvo direto no seu aparelho • Avisamos quando entra no Top 10 ou vai sair do catálogo
              </p>
            </div>

            {savedItems.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center text-xs text-slate-400">
                Você ainda não salvou nenhum filme ou série. Toque no ícone de marcador nos cards do Top 10!
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setDetailItem(item)}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${item.platformBadgeBg}`}>
                          {item.platformName} • #{item.rank}
                        </span>
                        {item.leavingSoon && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Saindo em breve da plataforma
                          </span>
                        )}
                        {(item.move === 'new' || item.move === 'up') && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                            <Bell className="w-3 h-3" /> Em alta no Top 10 hoje!
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-sm truncate">{item.title}</p>
                      <p className="text-xs text-slate-400">
                        {item.genre} • {item.kind === 'filmes' ? item.duration : item.seasons}
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaved(item.id);
                      }}
                      className="p-2 rounded-xl bg-slate-800 text-amber-400 shrink-0"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ABA 3: MINHAS PLATAFORMAS */}
        {activeTab === 'plataformas' && (
          <section className="space-y-4">
            <div>
              <h2 className="font-black text-base">Minhas Plataformas</h2>
              <p className="text-xs text-slate-400">
                Marque quais serviços você assina para ver só o que você pode assistir de verdade (salvo no aparelho, sem login).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PLATFORMS.map((plat) => {
                const active = state.myPlatforms.includes(plat.id);
                return (
                  <button
                    key={plat.id}
                    onClick={() => togglePlatform(plat.id)}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between transition ${
                      active
                        ? 'bg-slate-900 border-amber-400 text-white'
                        : 'bg-slate-900/40 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div>
                      <p className="font-extrabold text-sm">{plat.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {active ? 'Assinatura ativa no filtro' : 'Oculto no meu filtro'}
                      </p>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                        active ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs space-y-1.5 text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-400" /> Fontes & Atualização Automática
              </p>
              <p>• Metadados (capa, sinopse, trailer, nota, duração/temporadas): <strong>TMDB</strong>.</p>
              <p>• Ranking diário dos mais assistidos no Brasil: <strong>FlixPatrol / JustWatch</strong>.</p>
              <p>• Rotina automática diária às <strong>06:00 (Horário de Brasília)</strong> com cache resiliente.</p>
            </div>
          </section>
        )}
      </main>

      {/* Navegação Inferior Mobile */}
      <nav className="fixed bottom-0 inset-x-0 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 z-30">
        <div className="max-w-3xl mx-auto grid grid-cols-3 py-2 text-[11px] font-bold">
          <button
            onClick={() => setActiveTab('top10')}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'top10' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <Flame className="w-5 h-5" />
            <span>Top 10 Hoje</span>
          </button>

          <button
            onClick={() => setActiveTab('minhalista')}
            className={`relative flex flex-col items-center gap-1 ${
              activeTab === 'minhalista' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <Bookmark className="w-5 h-5" />
            <span>Minha Lista ({savedItems.length})</span>
            {savedAlertsCount > 0 && (
              <span className="absolute top-0 right-1/3 w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('plataformas')}
            className={`flex flex-col items-center gap-1 ${
              activeTab === 'plataformas' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Plataformas</span>
          </button>
        </div>
      </nav>

      {/* MODAL: DETALHE RÁPIDO DO TÍTULO */}
      {detailItem && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="relative h-52 bg-slate-800">
              <img
                src={detailItem.poster}
                alt={detailItem.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
              <button
                onClick={() => setDetailItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/80 text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${detailItem.platformBadgeBg}`}>
                    {detailItem.platformName} • #{detailItem.rank} hoje
                  </span>
                  {renderMoveBadge(detailItem)}
                </div>
                <h3 className="font-black text-lg leading-tight text-white">{detailItem.title}</h3>
              </div>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-slate-300 font-semibold">
                <span className="inline-flex items-center gap-1 text-amber-400 font-extrabold">
                  <Star className="w-4 h-4 fill-amber-400" /> {detailItem.rating.toFixed(1)} (TMDB)
                </span>
                <span className="inline-flex items-center gap-1">
                  {detailItem.kind === 'filmes' ? (
                    <>
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {detailItem.duration}
                    </>
                  ) : (
                    <>
                      <Layers className="w-3.5 h-3.5 text-slate-400" /> {detailItem.seasons}
                    </>
                  )}
                </span>
                <span>{detailItem.genre}</span>
                <span>{detailItem.year}</span>
              </div>

              <p className="text-slate-300 leading-relaxed text-sm">{detailItem.synopsis}</p>

              <div className="flex flex-wrap gap-1.5">
                {detailItem.audience.map((aud) => (
                  <span
                    key={aud}
                    className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 font-semibold capitalize"
                  >
                    Indicado: {aud === 'criancas' ? 'Com as crianças' : aud === 'familia' ? 'Com a família' : 'Em casal'}
                  </span>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <a
                  href={detailItem.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-2xl flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4 fill-slate-950" /> Ver Trailer
                </a>
                <button
                  onClick={() => toggleSaved(detailItem.id)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-1.5"
                >
                  {state.savedIds.includes(detailItem.id) ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-amber-400" /> Na Minha Lista
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" /> Salvar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: O QUE ASSISTIR HOJE? / SURPREENDA-ME */}
      {surpriseModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-base flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" /> O que assistir hoje?
                </h3>
                <p className="text-xs text-slate-400">
                  Escolha o clima ou o tempo e eu escolho dentro das suas plataformas
                </p>
              </div>
              <button onClick={() => setSurpriseModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                { id: 'rir', label: '😂 Quero rir' },
                { id: 'suspense', label: '🕵️ Quero suspense' },
                { id: 'acao', label: '💥 Ação e adrenalina' },
                { id: 'curto', label: '⏱️ Só tenho até 2 horas' },
                { id: 'casal', label: '❤️ Ver em casal' },
                { id: 'criancas', label: '🧸 Ver com as crianças' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSurpriseMe(opt.id)}
                  className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-left border border-slate-700"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {surpriseResult && (
              <div className="bg-slate-950 border border-amber-400/50 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className={`font-extrabold px-2 py-0.5 rounded ${surpriseResult.platformBadgeBg}`}>
                    {surpriseResult.platformName} • #{surpriseResult.rank} hoje
                  </span>
                  <span className="text-amber-400 font-bold">★ {surpriseResult.rating.toFixed(1)}</span>
                </div>
                <p className="font-black text-base text-white">{surpriseResult.title}</p>
                <p className="text-xs text-slate-300">{surpriseResult.synopsis}</p>
                <div className="flex gap-2 pt-1 text-xs">
                  <button
                    onClick={() => {
                      setSurpriseModal(false);
                      setDetailItem(surpriseResult);
                    }}
                    className="flex-1 bg-amber-400 text-slate-950 font-extrabold py-2.5 rounded-xl"
                  >
                    Abrir detalhes e trailer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: COMPARTILHAR TOP 10 */}
      {shareModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">Compartilhar Top 10 de Hoje</h3>
              <button onClick={() => setShareModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-3 text-slate-300 whitespace-pre-wrap font-sans text-xs">
              {shareText}
            </pre>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={handleShareWhatsApp}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 rounded-2xl flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" /> Enviar no WhatsApp
              </button>

              <button
                onClick={handleDownloadInstagramCard}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 px-4 rounded-2xl flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Imagem p/ Instagram
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
