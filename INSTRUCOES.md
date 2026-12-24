====================================================================
GUIA RÁPIDO — COMO LIGAR O SERVIDOR E JOGAR COM SEU AMIGO
====================================================================

// -----------------------------------------------------------------
// PASSO 1: LIGAR O RADMIN VPN
// -----------------------------------------------------------------
// 1. Abra o Radmin VPN no Windows e conecte na sala de vocês.
// 2. Clique com o botão direito no SEU IP do Radmin (ex: 26.x.x.x) -> Copiar endereço IP.

// -----------------------------------------------------------------
// PASSO 2: LIGAR O SERVIDOR AQUI NO VS CODE
// -----------------------------------------------------------------
// 1. Abra o terminal abaixo (atalho: Ctrl + ' ou menu Terminal -> New Terminal).
// 2. Copie e cole as duas linhas abaixo no terminal e aperte Enter:

fnm env --use-on-cd | Out-String | Invoke-Expression
node pokemon-showdown start --no-security

// 3. Aguarde aparecer "Worker 1 now listening on 0.0.0.0:8000".
// 4. Deixe o VS Code aberto/minimizado enquanto estiverem jogando.
// (Nota: NÃO precisa rodar "npm install" nem "node build" de novo!).

// -----------------------------------------------------------------
// PASSO 3: ENTRAR NO JOGO (NAVEGADOR)
// -----------------------------------------------------------------
// - VOCÊ abre no navegador: http://localhost:8000
// - SEU AMIGO abre no navegador: http://SEU_IP_DO_RADMIN.psim.us
//   (Alternativa caso o link acima falhe: http://SEU_IP_DO_RADMIN:8000)
// - Ambos clicam em "Choose name" (canto superior direito) e escolhem um nome único sem espaços.

// -----------------------------------------------------------------
// PASSO 4: MONTAR OS TIMES E BATALHAR
// -----------------------------------------------------------------
// 1. Abra o arquivo "custom-builder.html" no navegador (duplo clique nele na pasta).
// 2. Edite os 6 Pokémon (Tipos, Status Base, Habilidade, Item e Golpes).
// 3. Clique em "Copiar Time para o Showdown".
// 4. No Showdown: Teambuilder -> New Team -> Import from text or URL -> Ctrl + V -> Save.
// 5. No Lobby (direita), clique no nome do seu amigo -> Challenge -> [Gen 9] Custom Game -> Challenge!

// -----------------------------------------------------------------
// EXTRAS & SOLUÇÃO DE PROBLEMAS
// -----------------------------------------------------------------
// - Para desligar o servidor no terminal: clique no terminal e aperte Ctrl + C.
// - Se você editar algum arquivo .ts no futuro (ex: sim/pokemon.ts), lembre-se de rodar:
//   node build
// - Se o seu amigo não conseguir conectar no seu IP, libere o Node.js no Firewall do Windows.
====================================================================

====================================================================
RESUMO TÉCNICO DO PROJETO — THEN WE FIGHT (POKÉMON SHOWDOWN MOD)
====================================================================

// -----------------------------------------------------------------
// 1. LINKS & REPOSITÓRIO
// -----------------------------------------------------------------
// - Repositório GitHub: https://github.com
// - Site Online (Hub + Teambuilder): https://github.io
// - Teambuilder Direto: https://github.io

// -----------------------------------------------------------------
// 2. COMO FUNCIONA A MECÂNICA DE CUSTOMIZAÇÃO (PROTOCOLO "z")
// -----------------------------------------------------------------
// - O Custom Teambuilder codifica os Tipos e Status Base customizados dentro do
//   apelido (nickname) do Pokémon no formato de 17 caracteres:
//   z + [Tipo1 (2 letras)] + [Tipo2 (2 letras)] + [6 Base Stats em Hex (12 chars)]
//   Exemplo: zFaDrc8c84e6d5564 -> Fairy/Dragon + Status Base em Hexadecimal.
// - Ao entrar na batalha, o servidor lê esse prefixo "z", restaura o nome original
//   da espécie e aplica os novos tipos e status base diretamente no motor.

// -----------------------------------------------------------------
// 3. ARQUIVOS MODIFICADOS E CRIADOS NO PROJETO
// -----------------------------------------------------------------
// - sim/pokemon.ts (linhas ~350 a 380):
//   Intercepta o apelido iniciado em "z" (17 chars), decodifica os 2 tipos e os 6
//   status base em hexadecimal e sobrescreve this.species e this.baseSpecies.
//
// - sim/battle-actions.ts (linha ~193, dentro de switchIn):
//   Envia o evento `this.battle.add('-start', pokemon, 'typechange', pokemon.types.join('/'));`
//   para atualizar visualmente os ícones de tipo no balão do Pokémon na arena.
//
// - config/formats.ts (linha ~24):
//   Adiciona a seção "Then We Battle" e o formato `[Gen 9] Then We Battle` no topo
//   da lista de batalhas, liberando qualquer golpe, habilidade, item e status.
//
// - config/config.js (final do arquivo):
//   Define `exports.port = Number(process.env.PORT) || 8000;`, `exports.proxyip` e
//   `exports.noguestsecurity = true;` para rodar sem restrições em rede local/VPN.
//
// - custom-builder.html / custom-builder.css / custom-builder.js:
//   Interface web do Teambuilder customizado (salva times no localStorage do navegador,
//   permite editar tipos, base stats, EVs, natureza, item, habilidade e golpes).
//
// - index.html:
//   Página inicial (Hub) hospedada no GitHub Pages com botão para o Teambuilder
//   e conexão rápida via IP do Radmin VPN (http://IP:8000) ou localhost:8000.
//
// - Ligar-Servidor.bat:
//   Atalho executável no Windows para ativar o Node (fnm) e iniciar o servidor
//   com duplo clique (`node pokemon-showdown start --no-security`).

// -----------------------------------------------------------------
// 4. REGRAS DE MANUTENÇÃO FUTURA
// -----------------------------------------------------------------
// - Editou arquivos .ts (pasta sim/ ou config/formats.ts)?
//   -> Rode `node build` no terminal do VS Code antes de iniciar o servidor.
// - Editou o site (index.html ou custom-builder.*)?
//   -> Abra o GitHub Desktop -> Commit to main -> Push origin (atualiza o site online).
// - Vai pedir ajuda para uma IA no futuro?
//   -> Informe o link público: https://github.com
====================================================================
