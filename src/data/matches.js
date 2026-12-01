/**
 * 38ª rodada — quarta-feira, 02/12/2026, 21h30 de Brasília (UTC-03:00).
 * Todos os jogos são simultâneos.
 */
export const ROUND_DATE_ISO = '2026-12-02T21:30:00-03:00';
export const ROUND_DATE_LABEL = 'Quarta-feira, 02 de dezembro de 2026';
export const ROUND_TIME_LABEL = '21h30 (horário de Brasília)';

export const MATCHES = [
  {
    id: 'm1',
    homeId: 'flamengo',
    awayId: 'chapecoense',
    venue: 'Maracanã',
    city: 'Rio de Janeiro',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm2',
    homeId: 'vasco',
    awayId: 'vitoria',
    venue: 'São Januário',
    city: 'Rio de Janeiro',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm3',
    homeId: 'santos',
    awayId: 'botafogo',
    venue: 'Vila Belmiro',
    city: 'Santos',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm4',
    homeId: 'palmeiras',
    awayId: 'coritiba',
    venue: 'Nubank Parque',
    city: 'São Paulo',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm5',
    homeId: 'bragantino',
    awayId: 'fluminense',
    venue: 'Cícero de Souza Marques',
    city: 'Bragança Paulista',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm6',
    homeId: 'cruzeiro',
    awayId: 'internacional',
    venue: 'Mineirão',
    city: 'Belo Horizonte',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm7',
    homeId: 'gremio',
    awayId: 'mirassol',
    venue: 'Arena do Grêmio',
    city: 'Porto Alegre',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm8',
    homeId: 'athletico-pr',
    awayId: 'sao-paulo',
    venue: 'Arena da Baixada',
    city: 'Curitiba',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm9',
    homeId: 'bahia',
    awayId: 'atletico-mg',
    venue: 'Arena Fonte Nova',
    city: 'Salvador',
    kickoff: ROUND_DATE_ISO,
  },
  {
    id: 'm10',
    homeId: 'remo',
    awayId: 'corinthians',
    venue: 'Mangueirão',
    city: 'Belém',
    kickoff: ROUND_DATE_ISO,
  },
];

export const MATCH_BY_ID = Object.fromEntries(MATCHES.map((match) => [match.id, match]));

export const MATCH_BY_TEAM = Object.fromEntries(
  MATCHES.flatMap((match) => [
    [match.homeId, match],
    [match.awayId, match],
  ]),
);

export const ROUND_SOURCES = [
  {
    label: 'CBF — tabela oficial',
    url: 'https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-a/2026',
  },
  {
    label: 'Folha de Pernambuco — o que está em jogo',
    url: 'https://www.folhape.com.br/noticia/amp/527202/rebaixamento-sul-americana-e-libertadores-veja-o-que-esta-em-jogo-na/',
  },
  {
    label: 'ge — datas e horários da rodada final',
    url: 'https://ge.globo.com/ba/futebol/brasileirao-serie-a/noticia/2026/11/06/cbf-divulga-datas-e-horarios-das-duas-ultimas-rodadas-do-brasileirao-veja-detalhes.ghtml',
  },
];
