# Pesquisa nativa

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

Pesquise e edite nesta nota com a experiência nativa do Obsidian.

**Autor:** [pedromagnobr](https://pedromx.com) · **Obsidian:** 1.7.2 ou posterior, desktop e mobile.

## Instalação

Este componente faz parte do plugin **Prisma**. Instale e ative somente Prisma para usar os três blocos. Desative a versão independente deste componente. Consulte o [README do Prisma](README.md).

## Inserir

A lupa da barra lateral e o comando **Inserir a pesquisa nativa** inserem:

````markdown
```pesquisa-nativa
perfil: nenhum
foco-escrita: falso
foco-leitura: falso
texto: Pesquisar na nota
elementos: todos
pagina-inicial: [Índice](https://p.pedromx.com/indice/)
favorito: [Prisma](https://community.obsidian.md/plugins/prisma)
site: [Pedro Azevedo](https://pedromx.com)
```
````

A caixa funciona no modo de leitura e na visualização ao vivo, com o cursor fora do bloco. No modo de código-fonte, aparece o próprio bloco.

## Campos

| Campo | Função | Se vazio ou ausente |
| --- | --- | --- |
| `foco-escrita` | Foco automático na visualização ao vivo: `verdadeiro` ou `falso` | `falso` |
| `foco-leitura` | Foco automático no modo de leitura: `verdadeiro` ou `falso` | `falso` |
| `texto` | Dica exibida na caixa vazia | `Pesquisar na nota` |
| `elementos` | Botões disponíveis e ordem | `todos` |
| `pagina-inicial` | Destino interno ou externo da Página Inicial | Ao clicar: Página inicial não configurada |
| `site` | Destino externo do botão Site | Ao clicar: Site não configurado |
| `favorito` | Nota, link, protocolo ou comando escolhido pelo usuário | Página do Prisma na comunidade Obsidian |
| `perfil` | Nome do modelo ou referência a outro bloco | Usa os valores locais |

O comando de inserção preenche Página Inicial, Favorito e Site conforme o exemplo acima. Sem configuração, Favorito abre https://community.obsidian.md/plugins/prisma. Página Inicial e Site exigem seus destinos. Nota Diária é um acionamento nativo e não usa campo no bloco.

Sem configurações, a caixa se comporta como este bloco:

````markdown
```pesquisa-nativa
foco-escrita: falso
foco-leitura: falso
texto: Pesquisar na nota
elementos: todos
pagina-inicial:
site:
favorito:
perfil:
```
````

Exemplos de destinos:

```text
pagina-inicial: [[Página Inicial]]
site: https://pedromx.com
favorito: [[Pasta/Minha Nota#Seção]]
```

Cada campo deve aparecer uma única vez. Nomes de campo não diferenciam maiúsculas de minúsculas.

## Foco ao abrir a nota

Use `foco-escrita: verdadeiro` para chegar à caixa já podendo digitar na visualização ao vivo, ou `foco-leitura: verdadeiro` para fazer o mesmo em leitura. Em cada modo, apenas a primeira caixa com o foco correspondente ativo, na ordem da nota, recebe o foco. Os campos vazios ou ausentes equivalem a `falso`.

Esses campos fazem parte da configuração herdada do perfil. Eles atuam na abertura comum da nota e ao alternar entre leitura e edição, conforme o modo atual. Links para títulos, blocos, posições específicas, coordenadas da nota e o acesso direto por `((Nota))` preservam o destino solicitado. Quando os campos estão desativados, não alteram a posição nem o foco escolhido por outro plugin. Uma interação do usuário encerra a tentativa automática, para preservar a escolha de onde clicar ou digitar.

O foco é reavaliado ao entrar na nota, reabrir o aplicativo e alternar leitura e edição. Abrir e fechar menus e painéis laterais não dispara outra tentativa. O retorno nativo ao primeiro caractere não é tratado como navegação direcionada.

## Incorporar a pesquisa de outra nota

Use `!((Sumário))` para exibir uma pesquisa genérica vinculada ao conteúdo de Sumário. Sem `#perfil`, essa incorporação usa somente `tags`, `link-interno`, `link-externo`, `anexos` e `h1` a `h6`, nessa ordem. Não herda a primeira pesquisa nem qualquer perfil existente. A nota não precisa conter uma caixa de pesquisa. Sem nome personalizado, o campo mostra **Pesquisando em Sumário**.

```markdown
!((Sumário))
!((Sumário|Texto personalizado))
```

A segunda forma mostra exatamente **Texto personalizado**, sem prefixo. O nome personalizado muda somente o texto exibido; o conteúdo pesquisado continua sendo o da nota citada.

Para incorporar a configuração de um perfil existente, informe-o após `#`:

```markdown
!((Sumário#perfil))
!((Sumário#perfil|Texto personalizado))
```

Nesse caso, usa a primeira caixa com o perfil `perfil`, na ordem do arquivo. O perfil diferencia maiúsculas e minúsculas. Se ele não existir, a incorporação mostra o bloco nativo **Prisma: Perfil de pesquisa inválido.**, sem escolher outro perfil.

A forma sem exclamação abre a nota e focaliza uma pesquisa já existente. Ela exige um perfil válido. O perfil é validado ao renderizar a citação, e alterações na nota de origem atualizam a validação. Um perfil ausente ou inexistente exibe o bloco nativo **Prisma: Perfil de pesquisa inválido.**, sem link ativo.

```markdown
((Sumário#perfil))
((Sumário#perfil|Texto personalizado))
```

`((Sumário))` e `((Sumário|Texto personalizado))` exibem, no lugar da citação, um bloco de código nativo com **Prisma: Perfil de pesquisa inválido.** A mensagem termina com ponto final e substitui também qualquer nome personalizado. Não há link nem aviso ao clicar, e nenhuma pesquisa ou cabeçalho é criado na nota. Essa exigência se mantém mesmo que a nota tenha apenas uma pesquisa ou um único perfil.

Sem nome personalizado, `((Sumário#perfil))` mostra **Pesquisar em Sumário** e `!((Sumário#perfil))` mostra **Pesquisando em Sumário**, usando o nome da nota sem a pasta. Com `|texto`, mostram exatamente **texto**, sem prefixo. O nome é herdado da citação, independentemente do campo `texto` ou do perfil de origem.

Ao digitar `((` ou `!((`, o menu nativo sugere notas. Depois de `#`, sugere somente os perfis das caixas `pesquisa-nativa` daquela nota, identificados como **Perfil**. Títulos e conteúdo não aparecem nessa lista. As sugestões preservam um nome personalizado já escrito após o cursor. Depois de `|`, a lista continua aberta usando a renderização nativa de **Exibir texto** do Obsidian. Ela mostra o nome digitado, permite confirmá-lo com Enter e oferece aliases da nota quando disponíveis. Tab confirma e seleciona o texto para edição. A nota e o perfil escolhidos são preservados.

Use o caminho completo quando houver notas de mesmo nome, como `!((Pasta/Minha nota))`. Links e incorporações válidos são classificados como **Links internos** no filtro. O perfil após `#` faz parte do destino e não é classificado como etiqueta. Exemplos dentro de blocos de código não são incorporados.

Na visualização ao vivo, ao avançar ou voltar com o cursor até o início, o interior ou o fim de uma referência, a sintaxe original reaparece para edição. Entrar por teclado em uma pesquisa incorporada não transfere o foco ao campo. Clicar no campo continua permitindo pesquisar normalmente.

A citação de acesso rápido mantém uma representação em linha enquanto valida o perfil. A caixa de erro nativa só é criada se a validação falhar, evitando reservar altura de bloco para um link válido e deixar uma linha extra abaixo dele no Android. Esse comportamento é o mesmo no desktop e não remove linhas do conteúdo da nota.

As duas formas renderizam em leitura, visualização ao vivo e resultados da pesquisa. As sugestões também funcionam no editor nativo dos resultados. A incorporação mantém os filtros e a edição dos resultados na nota de origem. O botão de expandir leva ao trecho dessa nota. As preferências do copiador seguem o modo da nota em que a caixa é exibida.

O acesso por um link com perfil válido funciona mesmo com `foco-escrita` e `foco-leitura` desativados e preserva o destino em relação ao posicionamento automático. Ctrl+Clique ou o botão do meio abrem em outra guia. Nenhuma pesquisa ou cabeçalho é criado na nota durante essa navegação.

O Favorito padrão abre https://community.obsidian.md/plugins/prisma no navegador, sem depender de um README local.

## Prisma

Não existem subdivisões ou grupos. `todos` é a opção completa e deve ser usado sozinho.

Use `elementos: nenhum` para exibir somente a caixa de pesquisa, sem a linha de filtros ou botões de navegação. `nenhum` também deve ser usado sozinho. O X dentro do campo continua disponível para limpar o texto.

A linha de filtros não exibe barra de rolagem. No celular, arraste horizontalmente quando necessário. No PC com mouse, ao passar sobre o menu, setas discretas e um desvanecimento nas bordas indicam os filtros fora da área visível. Clique na seta para chegar ao fim ou voltar ao início. Quando todos os filtros cabem, as setas não aparecem. Elas também podem ser usadas pelo teclado.

Clicar no espaço vazio fora do campo não ativa a escrita; a entrada programada pela Coordenada Inteligente continua levando o foco à pesquisa.

Ordem de `todos`:

```text
pagina-inicial, favorito, nota-diaria, tags, h1, h2, h3, h4, h5, h6, link-interno, link-externo, anexos, troca-rapida, barra-lateral, configuracao, explorador-de-arquivos, procurar, marcadores, site
```

Para mudar a ordem ou escolher apenas alguns botões, liste cada um individualmente:

```text
elementos: favorito, site, pagina-inicial, tags, h2, link-interno
elementos: h1, h2, h3, h4, h5, h6, tags, link-interno, link-externo, anexos
```

Cada linha é uma alternativa. Use apenas uma linha `elementos:` por caixa. Elementos repetidos, desconhecidos ou uma mistura de `todos` com outros nomes geram um aviso para corrigir o bloco.

O X de limpar filtros aparece automaticamente quando há um filtro selecionado. Ele não precisa ser listado.



## Perfis

`perfil: [[Nota]]` é inválido e gera um aviso. Para herdar outro bloco, informe a referência completa: `perfil: [[Nota]].perfil.perfil` ou `perfil: [[Nota]].linha.13`. Nomes locais de modelo, `perfil: nenhum` e campo vazio continuam válidos.

O comportamento segue o Relógio Transparente. Um nome identifica um bloco como modelo:

````markdown
```pesquisa-nativa
texto: Pesquisar nesta nota
elementos: todos
pagina-inicial: [[Página Inicial]]
site: https://pedromx.com
favorito: [[Minha Nota]]
perfil: perfil
```
````

O nome por si só identifica a configuração desse bloco; ele não procura outros perfis no cofre.

Para usar o modelo da nota Sumário:

````markdown
```pesquisa-nativa
texto: Busca local
elementos: tags, link-interno
pagina-inicial:
site: https://pedromx.com
favorito:
perfil: [[Sumário]].perfil.perfil
```
````

Também é possível apontar para a linha em que começa o bloco:

```text
perfil: [[Sumário]].linha.13
```

A contagem começa em 1 na linha da abertura do bloco, incluindo YAML e linhas vazias da nota. Use a linha do bloco `pesquisa-nativa`, e não uma linha interna de configuração.

- Os nomes de perfil diferenciam maiúsculas de minúsculas. Use `_` em vez de espaços.
- `perfil: nenhum`, o campo vazio ou ausente usam apenas a configuração local.
- Uma referência válida usa a configuração completa do modelo, sem misturá-la com os valores locais.
- Referências encadeadas são aceitas. Ciclos, referências inexistentes e modelos incoerentes fazem a caixa usar silenciosamente o que está escrito no próprio bloco.
- Ao alterar, renomear, criar ou remover uma nota usada como modelo, os perfis são reavaliados. A busca digitada é preservada.
- Os links internos copiados do modelo são resolvidos a partir da nota em que o modelo foi definido.
- O perfil compartilha a configuração; a pesquisa continua limitada à nota que contém cada caixa.
- Nenhuma mensagem de sincronização ou descrição ao passar o mouse é exibida.

## Busca e resultados

A busca percorre os títulos e o conteúdo das seções da própria nota. Ignora diferenças de maiúsculas, minúsculas e acentos. Todas as palavras digitadas devem ocorrer no mesmo resultado.

Os títulos e o conteúdo são renderizados pelo Markdown nativo. Por exemplo, `# *Importante*` aparece como um título em itálico.

Blocos do Relógio Transparente são renderizados pelo próprio plugin nos resultados, quando ele está ativo. O Copiar Seção também disponibiliza seus botões nos títulos dos resultados, respeitando os níveis, o modo de exibição e as opções de cópia configurados nele. A cópia usa a seção original da nota, incluindo ou excluindo subseções conforme essas opções.

Nos links `[[...]]` e `![[...]]`, o destino sem extensão ou com extensão `.md` pertence a Links internos quando a nota existe. Destinos inexistentes são tratados como texto pelo filtro; sua aparência apagada permanece igual. Qualquer outra extensão pertence a Anexos. A presença de `!` não muda essa classificação. Apelidos e referências a títulos não interferem nela.

Os filtros h1–h6 preservam a prévia completa da seção, incluindo subseções até o próximo título nomeado de nível igual ou superior. Buscar pelo próprio título também pode mostrar a seção completa. Títulos vazios, como `#` puro, e o conteúdo diretamente subordinado a eles ficam fora da busca e da prévia. Eles não bloqueiam subseções nomeadas seguintes.

Os filtros de links, etiquetas e anexos mostram os trechos correspondentes de cada seção, sem limitar sua quantidade; prévias longas permitem rolar todo o conteúdo pela barra lateral. Na busca por texto, se o conteúdo direto da seção tiver até dez linhas e 800 caracteres, a prévia mostra esse conteúdo completo. Seções maiores mostram os trechos que comprovam a correspondência. Listas, tabelas, buscas por data e filtros de tipos mantêm a seleção específica. Resultados no título vêm primeiro, seguidos dos que reúnem as palavras na mesma linha e, depois, dos que as encontram em linhas diferentes. Links e formatação Markdown permanecem completos; o botão de expandir dá acesso à seção original.

Buscas mais específicas consideram o início das palavras: `relat` encontra `relatório`, e `data` não encontra `metadados`. As palavras podem aparecer em qualquer ordem, em linhas ou parágrafos diferentes do conteúdo direto da mesma seção. O título da própria seção participa da busca. Conteúdos de subseções distintas, linhas diferentes de uma tabela e itens diferentes de uma lista não são combinados. Números de itens de listas não contam como conteúdo pesquisado. Um número completo, como `2`, não corresponde a `20` ou `12`. Datas precisam aparecer de forma contínua: ao digitar `2026-12-02`, a prévia não inclui os outros dias daquele mês. A digitação parcial de uma data continua funcionando.

Cada trecho é exibido uma única vez. Prévias completas não repetem suas subseções como resultados separados. Itens repetidos na mesma seção são reunidos; ocorrências em seções diferentes e links com destinos diferentes permanecem disponíveis.

Links para notas ainda não criadas usam o estilo de link não resolvido do tema. Notas existentes, mas vazias ou contendo somente propriedades e comentários, recebem a mesma aparência mais clara. Ao criar ou preencher a nota, o estilo é atualizado. Essa verificação é armazenada em cache para evitar releituras desnecessárias.

As prévias com conteúdo além da altura visível têm uma barra própria à direita, mostrada ao passar o mouse pela seção e sempre disponível no celular, inclusive em links internos, links externos, anexos e filtros de títulos. Setas de subir e descer ficam abaixo dos controles de edição e expansão quando há rolagem. O conteúdo é renderizado antes de medir a rolagem; mover a barra não refaz a pesquisa nem o Markdown. Seções curtas permanecem inteiras. Todos os trechos correspondentes permanecem acessíveis pela rolagem. No computador, use a roda do mouse, arraste a barra, clique nas setas ou use o teclado ao focar a prévia. No celular, arrastar o texto rola a própria seção; arrastar o texto do título também rola essa seção quando há conteúdo escondido. Arrastar a área vazia move a lista de resultados. Se a seção couber na prévia, ou o gesto pelo título partir do limite do conteúdo naquela direção, o gesto move os resultados. Links, edição e expansão continuam disponíveis.

Citações expandidas, como `![[Nota]]` e `![[Nota#Título]]`, preservam a moldura, identificação, controles e acesso à origem do Obsidian. Conteúdo incorporado maior que a prévia pode ser percorrido pela rolagem do resultado. As dicas ao passar o mouse ficam ocultas em toda a pesquisa e nos seus resultados. Os controles próprios da caixa continuam sem dicas ao passar o mouse.

O botão de expandir seleciona o título e o conteúdo subordinado no corpo original da mesma nota, fora da busca. A mesma guia entra em edição quando necessário, sem abrir outra nota ou guia.

## Editar nos resultados

O lápis abre o editor nativo do Obsidian dentro do resultado. Você pode alterar o título, o texto e a formatação sem sair da busca. Ao editar uma prévia compacta, o editor mostra a seção original completa, incluindo suas subseções, para que o texto omitido da prévia seja preservado.

- **✓** ou **Ctrl+Enter** (Cmd+Enter no macOS) aplica a edição à nota de origem.
- **X** descarta o rascunho da edição. A nota permanece como estava.
- Alterar a pesquisa ou escolher outro filtro conclui a edição antes de atualizar os resultados.

Enquanto você digita no editor, os resultados permanecem estáveis. As alterações são aplicadas ao concluir, não a cada tecla. Links, sugestões e recursos de edição disponíveis no editor incorporado seguem o Obsidian e suas configurações.

Uma citação expandida tem seu próprio lápis, que edita a nota citada. Em `![[Nota#Título]]`, edita somente a seção citada e suas subseções; em `![[Nota#^bloco]]`, somente o bloco; em `![[Nota]]`, a nota citada inteira. O botão de abrir a origem fica ao lado do lápis. Quando o resultado contém somente uma citação Markdown existente, os controles da seção externa são omitidos para evitar dois lápis para o mesmo contexto. Resultados com texto próprio e uma citação mantêm os controles de cada conteúdo.

Se a origem for alterada em outra guia enquanto você edita, o plugin verifica o trecho antes de gravar. Mudanças fora dele são preservadas quando é possível localizar a mesma região com segurança. Um conflito dentro do trecho mantém o rascunho e não sobrescreve a outra edição.

Use **Pesquisa nativa: Recuperar edição de resultado** na paleta de comandos para retomar um rascunho interrompido. A janela permite aplicar a edição ou copiar o rascunho para resolver um conflito. Rascunhos são locais e não fazem parte do kit de distribuição.

O editor incorporado utiliza uma interface interna do Obsidian, com detecção de disponibilidade. Caso uma versão do aplicativo não ofereça esse editor, a pesquisa continua funcionando e a tentativa de edição informa a indisponibilidade. A edição direta foi verificada no Obsidian 1.15.1 para Windows.

Os resultados aparecem em grupos de 40, com **Mostrar mais** quando necessário. Propriedades YAML e os próprios blocos da caixa são excluídos da pesquisa.

## Filtros e navegação

- Apenas um filtro pode ficar ativo. Clicar em outro troca a seleção; clicar no ativo o desmarca.
- Selecionar um filtro exibe os resultados mesmo sem texto digitado.
- `h1` a `h6` selecionam o nível do título; etiquetas, links e anexos selecionam o tipo de conteúdo.
- Os filtros de tipos mostram o trecho ou subtítulo correspondente, sem repetir a seção inteira acima dele.
- Sem texto nem filtro ativo, o espaço de resultados fica oculto.
- O X dentro da caixa apaga a busca. O X da faixa apaga o filtro. Escape apaga a busca.
- Os botões de navegação preservam a busca e o filtro.
- Marcadores abre a guia nativa Marcadores, que deve estar ativada no Obsidian.

## Aparência e foco

A moldura externa do bloco e o botão nativo de editar bloco ficam ocultos nos três elementos, inclusive ao passar o mouse ou focar o bloco. As divisórias do relógio e os contornos próprios dos campos e filtros da pesquisa são preservados.

Fundo transparente, fonte e cores herdadas do tema e do CSS do Obsidian. A lupa e os ícones mantêm a cor normal. Apenas o contorno recebe a cor de destaque ao focar a caixa ou selecionar um filtro.

Os botões ficam à esquerda e na mesma linha, alinhados à borda da caixa. A faixa de filtros não tem barra de rolagem: no celular, arraste; no PC, use as setas que aparecem ao passar o mouse quando necessário. A contagem de resultados mantém seu recuo próprio.

Não há descrições ao passar o mouse. Os nomes acessíveis dos controles são mantidos para leitores de tela.

Quando a navegação direciona o foco ao próprio bloco, ele é transferido para a escrita. Sem foco automático habilitado, abrir a nota ou passar o mouse não captura o foco. Botões e links escolhidos continuam sendo os alvos da navegação.

## Exemplos

Copie `Exemplo Pesquisa Nativa.md` para o cofre para experimentar os filtros e definir o perfil chamado `perfil`. `Exemplo Perfil Pesquisa Nativa.md` mostra uma caixa que usa esse modelo.

A busca é local, não altera a nota e não coleta dados. Destinos externos são abertos apenas quando seus botões são acionados. O código em `main.js` é legível, sem comentários, e não exige compilação.

Licença MIT. Veja `LICENSE`.

## Atalhos nativos

**Barra Lateral** (`barra-lateral`) alterna a barra lateral esquerda e vem antes do Explorador de Arquivos. **Explorador de Arquivos** (`explorador-de-arquivos`) usa o ícone de pasta simples. Etiquetas fica antes de h1 na ordem de `todos`.

Nota Diária abre ou cria a diária no cofre atual, usando o recurso nativo do Obsidian. Troca rápida abre o seletor nativo de notas. Ambos são botões sem campo próprio no bloco.

`explorador-de-arquivos`, `procurar`, `marcadores` e `configuracao` abrem os recursos nativos do Obsidian. São somente ações e não usam campos extras no bloco. `tags` é o nome do elemento Etiquetas.

A lupa da faixa lateral mostra a dica **Inserir a pesquisa nativa**. Os controles da caixa continuam sem dicas ao passar o mouse.

## Favorito

O campo `favorito` define o destino do botão de estrela. Aceita `[[Minha nota]]`, links Markdown, endereços externos, protocolos de aplicativos e comandos nativos como `comando: switcher:open`. Um texto simples é tratado como nome de nota.

O padrão de inserção é `[Prisma](https://community.obsidian.md/plugins/prisma)`. O comando já preenche esse link; campo vazio ou omitido usa o mesmo destino. Referências ao antigo README padrão também abrem essa página, sem modificar o texto da nota. Favoritos personalizados continuam usando o destino configurado. Não existe campo `nota` nem elemento `nota`: use o acionamento `nota-diaria` ou configure `favorito`.
