import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  Info,
  Lock,
  Scale,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { DATA_NOTE, DATA_SOURCE, DATA_UPDATED_AT } from '../data/initialStandings';
import { DEFAULT_CONFIG } from '../utils/calculations';
import { STORAGE_KEY } from '../utils/storage';

const SOURCES = [
  {
    label: 'CBF — tabela oficial da Série A 2026',
    url: 'https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-a/2026',
    note: 'Referência oficial de classificação e resultados. A página é renderizada por JavaScript e não pôde ser lida automaticamente; os números iniciais foram mantidos conforme o briefing e conferidos com a cobertura da rodada.',
  },
  {
    label: 'CBF — Regulamento Específico da Competição (REC) 2026',
    url: 'https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/REC_Brasileiro_Serie_A_2026_c984f8cf05.pdf',
    note: 'Base do Art. 15: vitórias, saldo, gols pró, confronto direto (apenas dois clubes), cartões e sorteio.',
  },
  {
    label: 'ge — datas e horários das duas últimas rodadas',
    url: 'https://ge.globo.com/ba/futebol/brasileirao-serie-a/noticia/2026/11/06/cbf-divulga-datas-e-horarios-das-duas-ultimas-rodadas-do-brasileirao-veja-detalhes.ghtml',
    note: 'Confirmação dos dez jogos da 38ª rodada em 02/12/2026, às 21h30 de Brasília.',
  },
  {
    label: 'Folha de Pernambuco — o que está em jogo na rodada final',
    url: 'https://www.folhape.com.br/noticia/amp/527202/rebaixamento-sul-americana-e-libertadores-veja-o-que-esta-em-jogo-na/',
    note: 'Contexto jornalístico sobre título, Libertadores, Sul-Americana e rebaixamento. Usado para conferir o cenário, não como fonte de cálculos.',
  },
  {
    label: 'Transfermarkt — calendário completo da Série A 2026',
    url: 'https://www.transfermarkt.com/brasileirao-serie-a/gesamtspielplan/wettbewerb/BRA1/saison_id/2026',
    note: 'Base dos 370 resultados das 37 primeiras rodadas, usada para montar o confronto direto e validar a classificação inicial.',
  },
  {
    label: 'Wikimedia Commons — logo oficial do Brasileirão (2024–2026)',
    url: 'https://commons.wikimedia.org/wiki/File:Campeonato_Brasileiro_S%C3%A9rie_A_logo_%282024%E2%80%932026%29.svg',
    note: 'SVG exibido sem alteração de proporção. Escudos dos clubes obtidos nas páginas da Wikipédia em português e salvos localmente.',
  },
];

function SourceList() {
  return (
    <ul className="source-list">
      {SOURCES.map((source) => (
        <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer noopener">
            {source.label} <ExternalLink size={13} />
          </a>
          <p>{source.note}</p>
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="kicker">Transparência e método</span>
          <h1>Sobre o projeto</h1>
          <p>
            Uma central independente para explorar a 38ª rodada do Brasileirão Série A 2026. Tabela,
            simulador, cenários e gráficos rodam inteiramente no navegador.
          </p>
        </div>
        <div className="header-stat">
          <span>Última atualização dos dados</span>
          <strong>01/12</strong>
          <small>antes da rodada final</small>
        </div>
      </header>

      <div className="about-layout">
        <div className="about-main">
          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Ponto de partida</span>
                <h2>
                  <Database size={18} /> Dados iniciais
                </h2>
              </div>
            </div>
            <p>
              A tabela inicial representa a classificação após a 37ª rodada, com 20 clubes e 37 jogos
              por clube. {DATA_NOTE}
            </p>
            <dl className="fact-list">
              <div>
                <dt>Fonte de referência</dt>
                <dd>{DATA_SOURCE}</dd>
              </div>
              <div>
                <dt>Data de referência</dt>
                <dd>{new Date(DATA_UPDATED_AT).toLocaleDateString('pt-BR')}</dd>
              </div>
              <div>
                <dt>Rodada final</dt>
                <dd>02/12/2026 · 21h30 (Brasília) · 10 jogos simultâneos</dd>
              </div>
              <div>
                <dt>Fonte dos confrontos</dt>
                <dd>370 resultados das 37 primeiras rodadas, usados no confronto direto.</dd>
              </div>
            </dl>
            <div className="notice notice--info">
              <Info size={17} />
              <div>
                A tabela oficial da CBF é a autoridade final. Este projeto não substitui a fonte
                oficial e pode divergir em detalhes de regulamento ou atualização.
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Cálculo da tabela</span>
                <h2>
                  <Scale size={18} /> Critérios de desempate
                </h2>
              </div>
            </div>
            <p>
              Cada resultado vale 3 pontos para o vencedor e 1 para cada equipe no empate. A
              ordenação segue o Art. 15 do REC 2026, nesta ordem:
            </p>
            <ol className="criteria-list criteria-list--spacious">
              <li>Maior número de vitórias.</li>
              <li>Maior saldo de gols.</li>
              <li>Maior número de gols pró.</li>
              <li>
                Melhor confronto direto — <strong>somente quando exatamente dois clubes</strong>{' '}
                permanecem empatados nos critérios anteriores.
              </li>
              <li>Menor número de cartões vermelhos.</li>
              <li>Menor número de cartões amarelos.</li>
              <li>Sorteio.</li>
            </ol>
            <p>
              O confronto direto é calculado com os resultados das 37 rodadas já disputadas e, quando
              o jogo da rodada final envolve os dois clubes, também com o placar simulado. Empates com
              três ou mais clubes ignoram o confronto direto, como manda o regulamento.
            </p>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Vagas continentais</span>
                <h2>
                  <ShieldCheck size={18} /> Modelo configurável
                </h2>
              </div>
            </div>
            <p>
              O número de vagas não é fixo no código: a página “Continental” permite ajustar quantas
              posições vão para a fase de grupos da Libertadores, quantas vão para a fase preliminar e
              quantas formam a Sul-Americana. O padrão é {DEFAULT_CONFIG.libertadoresDirect} +{' '}
              {DEFAULT_CONFIG.libertadoresPrelim} + {DEFAULT_CONFIG.sudamericana}, com a vaga extra do
              Grêmio ativada.
            </p>
            <ul className="bullets">
              <li>
                A vaga extra do Grêmio é aplicada somente se o clube não estiver no Z-4 e não estiver
                já na faixa da Libertadores.
              </li>
              <li>
                A Sul-Americana é preenchida pelas posições seguintes, pulando clubes já classificados
                para a Libertadores.
              </li>
              <li>
                O número de classificados para a Libertadores altera a faixa da Sul-Americana; o site
                mostra a faixa resultante em vez de esconder a dependência.
              </li>
              <li>
                Nenhuma probabilidade é estimada. “Confirmado” significa garantia matemática de
                pontos; “em disputa” significa que a posição ainda pode mudar.
              </li>
            </ul>
            <div className="notice notice--warning">
              <AlertTriangle size={17} />
              <div>
                Regras de vagas continentais podem envolver títulos de outras competições e decisões
                da CBF. O modelo é uma ferramenta de exploração de cenários, não uma reprodução
                oficial de todas as exceções regulamentares.
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Fontes consultadas</span>
                <h2>
                  <BookOpen size={18} /> Referências
                </h2>
              </div>
            </div>
            <SourceList />
            <p className="tiny-note">
              Os links externos abrem em nova aba. Se alguma fonte sair do ar, os dados usados pelo
              site continuam disponíveis localmente.
            </p>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Execução local</span>
                <h2>
                  <Code2 size={18} /> Como rodar
                </h2>
              </div>
            </div>
            <p>Requisitos: Node.js 20.19+ (recomendado 22 ou superior) e npm.</p>
            <pre className="code-block">
              <code>{`npm install
npm run dev       # desenvolvimento
npm run build     # build de produção
npm run preview   # pré-visualizar o build
npm test          # testes automatizados`}</code>
            </pre>
            <p>
              O build gera arquivos estáticos em <code>dist/</code>. Como o app usa rotas por hash,
              pode ser servido de qualquer pasta sem configuração especial de servidor. Depois do
              primeiro carregamento, fontes, escudos, logo e bibliotecas ficam no próprio pacote —
              o site funciona offline.
            </p>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Privacidade</span>
                <h2>
                  <Lock size={18} /> Dados no navegador
                </h2>
              </div>
            </div>
            <p>
              Cenários, histórico e preferência de tema são gravados em{' '}
              <code>localStorage</code> sob a chave <code>{STORAGE_KEY}</code>. Nenhum placar é
              enviado a servidores. Para apagar tudo, use as ações de limpeza ou remova a chave nas
              ferramentas do navegador.
            </p>
            <p>
              Links de compartilhamento carregam o cenário codificado no próprio endereço. Quem abrir
              o link vê os mesmos placares, mas não acessa seus dados locais.
            </p>
          </section>
        </div>

        <aside className="about-side">
          <section className="panel panel--tight">
            <h3 className="panel__title">
              <CheckCircle2 size={16} /> O que o site faz
            </h3>
            <ul className="check-list">
              <li>Recalcula a tabela a cada placar.</li>
              <li>Aplica os critérios do Art. 15 do REC 2026.</li>
              <li>Simula os dez jogos e permite modo aleatório.</li>
              <li>Salva cenários e histórico no navegador.</li>
              <li>Compartilha cenários por link.</li>
              <li>Mostra zonas continentais configuráveis.</li>
              <li>Separa situações confirmadas de provisórias.</li>
            </ul>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <AlertTriangle size={16} /> Limitações
            </h3>
            <ul className="bullets bullets--tight">
              <li>
                Cartões vermelhos e amarelos por clube não estão disponíveis na base inicial; quando
                o empate chega a esse critério, a ordem anterior é preservada. O site documenta a
                limitação em vez de inventar números.
              </li>
              <li>
                O confronto direto usa a base de 37 rodadas, sem eventos extraordinários fora do
                campeonato.
              </li>
              <li>
                O modelo continental é configurável e não esgota todas as exceções do regulamento
                oficial.
              </li>
              <li>
                A classificação inicial foi mantida conforme o briefing e conferida com a cobertura
                da rodada; a CBF continua sendo a fonte autoritativa.
              </li>
            </ul>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <WifiOff size={16} /> Offline
            </h3>
            <p className="tiny-note">
              Todos os assets são locais: logo SVG, 20 escudos, fontes Inter e Barlow Condensed,
              Chart.js e ícones. O aplicativo não faz requisições em tempo de execução.
            </p>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Scale size={16} /> Créditos
            </h3>
            <p className="tiny-note">
              Projeto independente, sem vínculo com CBF, clubes ou veículos citados. Escudos e marca
              do campeonato pertencem aos seus titulares e são usados aqui em caráter informativo.
              Dados esportivos conforme fontes listadas. Tipografia Inter e Barlow Condensed
              (Google Fonts, via Fontsource). Gráficos com Chart.js. Ícones com Lucide.
            </p>
          </section>

          <p className="sidebar-note">
            Encontrou uma divergência? Confira sempre a tabela oficial da CBF antes de tomar qualquer
            decisão com base em uma simulação.
          </p>
        </aside>
      </div>
    </div>
  );
}
