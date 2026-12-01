# Brasileirão 2026 — A Grande Decisão

Central interativa e independente da **38ª rodada do Brasileirão Série A 2026**. O site reúne a classificação completa, os dez jogos simultâneos de 02/12/2026 (21h30, Brasília), simulador de placares, calculadora de cenários, centrais de rebaixamento e de vagas continentais, além de gráficos e estatísticas.

Tudo roda no navegador, sem back-end e sem requisições a serviços externos em tempo de execução. Depois da primeira visita, o app também funciona **offline**, inclusive ao recarregar a página.

## Stack

- React 19 + Vite 8
- React Router 7 (rotas por hash, compatíveis com hospedagem estática)
- Chart.js 4 + react-chartjs-2
- Lucide React
- Fontes locais: Inter Variable e Barlow Condensed (Fontsource)
- CSS próprio, mobile-first, com tema escuro padrão e tema claro
- Vitest para testes automatizados

## Como rodar

Requisitos: **Node.js 22 ou superior** (o projeto foi validado com Node 24) e npm.

```bash
npm install
npm run dev        # servidor de desenvolvimento em http://localhost:5173
npm test           # 82 testes automatizados
npm run build      # build de produção em dist/
npm run preview    # pré-visualiza o build em http://localhost:4173
```

O `service worker` é registrado apenas no build de produção. Para testar o modo offline, rode `npm run build` e depois `npm run preview`, abra o site, aguarde o primeiro carregamento e recarregue com a rede desligada.

## O que o site faz

### Classificação e motor de cálculo

- Parte da tabela fornecida no briefing: 20 clubes, 37 jogos, Flamengo campeão com 81 pontos.
- Recalcula **imediatamente** pontos, jogos, vitórias, empates, derrotas, gols pró, gols contra, saldo, aproveitamento, movimento de posições e zonas a cada placar editado.
- Sistema de pontos 3 / 1 / 0.
- Ordenação conforme o **Art. 15 do REC 2026**:
  1. maior número de vitórias;
  2. maior saldo de gols;
  3. maior número de gols pró;
  4. melhor confronto direto — **somente entre exatamente dois clubes**;
  5. menor número de cartões vermelhos;
  6. menor número de cartões amarelos;
  7. sorteio.
- O confronto direto usa os 370 resultados das 37 primeiras rodadas e incorpora o placar simulado quando o jogo da rodada final envolve os dois clubes.
- Empates com três ou mais clubes ignoram o confronto direto, conforme leitura estrita do § 2º do Art. 15. A regra está documentada na página “Sobre” e coberta por testes.

### Simulação e cenários

- Edição manual de qualquer um dos dez jogos.
- Atalhos `1 · X · 2` e botões de incremento/decremento.
- **Simular pendentes**: preenche apenas jogos ainda sem placar.
- **Aleatório**: sorteia novamente os dez jogos.
- **Limpar**: volta ao cenário de 37 rodadas.
- **Restaurar original**: volta aos dados iniciais e à configuração padrão.
- Calculadora de cenários por clube, com objetivos recalculados em tempo real.
- Biblioteca de cenários salvos e histórico de alterações, ambos persistidos no navegador.
- Link de compartilhamento com o cenário codificado no próprio endereço.

### Análise esportiva

- “O que está em jogo” para os 20 clubes: título, Libertadores (grupos, preliminar e vaga extra), Sul-Americana, permanência e Z-4.
- Separação explícita entre situações **confirmadas** (garantia matemática) e **provisórias/em disputa**.
- Central do rebaixamento com pontos de corte, confrontos diretos e combinações.
- Central continental com faixas configuráveis.
- Nenhuma probabilidade é inventada: o site trabalha com possibilidades matemáticas e cenários, não com chances estimadas.

### Vagas continentais configuráveis

Na página **Continental** é possível ajustar:

- posições na fase de grupos da Libertadores (1–10);
- posições na fase preliminar (0–6);
- posições na Sul-Americana (0–10);
- vaga extra do Grêmio via Copa do Brasil.

Padrão: **5 + 2 + 6** vagas, com a vaga extra do Grêmio ativada. A soma é limitada a 16 clubes para manter o Z-4 isolado. A faixa da Sul-Americana se desloca conforme o número de classificados à Libertadores.

### Interface

- Tema escuro por padrão, com alternância para claro e preferência persistida.
- Layout responsivo de 360 px a telas largas, com tabelas roláveis no celular.
- Navegação por teclado, foco visível, `aria-label`, diálogos com foco preso e respeito a `prefers-reduced-motion`.
- Estados vazios, avisos de tabela parcial, toasts e confirmações.
- Escudos e logo oficiais servidos localmente; o SVG do Brasileirão é exibido sem alteração de proporção.

## Dados e fontes

- **Tabela inicial**: valores do briefing de 01/12/2026, conferidos com a cobertura da rodada final. A tabela da CBF é a autoridade final.
- **Jogos da 38ª rodada**: CBF/ge.globo — dez partidas em 02/12/2026, 21h30 de Brasília, todas simultâneas.
- **Confronto direto**: 370 partidas das 37 primeiras rodadas, obtidas no calendário completo da Série A 2026 do Transfermarkt. A classificação calculada a partir desses resultados foi validada contra a tabela inicial fornecida.
- **Regulamento**: REC 2026 da CBF (Art. 15).
- **Contexto jornalístico**: Folha de Pernambuco e ge.globo.
- **Logo**: Wikimedia Commons (Campeonato Brasileiro Série A 2024–2026).
- **Escudos**: páginas da Wikipédia em português, baixados e armazenados em `public/escudos/`.

Links completos e observações estão na página **Sobre** do próprio site.

## Testes

```bash
npm test
```

A suíte cobre:

- pontuação 3/1/0 e somas de jogos/gols;
- ordenação e todos os critérios de desempate;
- confronto direto apenas entre dois clubes;
- atribuição de zonas continentais e situações confirmadas/provisórias;
- validação e limites de configuração;
- simulação aleatória determinística com gerador injetável;
- codificação/decodificação de links compartilhados e tokens malformados;
- sanitização de resultados, configuração, cenários, histórico e persistência em `localStorage`.

Resultado atual: **82 testes em 4 arquivos, todos passando**.

## Estrutura

```text
src/
  components/     componentes de UI (tabela, cards, modais, gráficos)
  context/        estado global, persistência e ações
  data/           clubes, tabela inicial, jogos e confronto direto
  pages/          as dez páginas do site
  styles/         design system e responsividade
  test/           testes Vitest
  utils/          cálculo, simulação, compartilhamento e armazenamento
public/
  escudos/        escudos dos 20 clubes
  logo-brasileirao.svg
  sw.js           service worker (offline)
```

## Persistência e compartilhamento

- Chave de `localStorage`: `brasileirao-2026-grande-decisao:v1`.
- São persistidos resultados, configuração continental, cenários salvos, histórico e tema.
- Links usam o formato `#/simulador?c=<token>`, com os placares e a configuração codificados em base64url. O link não acessa dados locais de quem o criou.

## Limitações conhecidas

- **Cartões**: não há base confiável de cartões por clube nas 37 rodadas. Quando o empate chega aos critérios de cartões, a ordem anterior é preservada; nenhum número é inventado.
- **Modelo continental**: é configurável e não esgota todas as exceções do regulamento (títulos de outras competições, decisões da CBF, viradas de fase etc.). A página “Sobre” explica o recorte.
- **Sem dados ao vivo**: o site é uma ferramenta de simulação baseada no ponto de partida de 01/12/2026; não se conecta a placares em tempo real.
- **Confronto direto**: considera apenas partidas do campeonato, sem eventos extraordinários fora da competição.
- **Tabela inicial**: mantida conforme o briefing; divergências com a fonte oficial devem ser resolvidas em favor da CBF.

## Deploy

O build é totalmente estático:

```bash
npm run build
```

Publique o conteúdo de `dist/` em qualquer hospedagem estática. Como as rotas usam `#`, não é necessário configurar fallback de servidor. O `base` do Vite é `./`, então o site também funciona em subpastas.
