# Pesquisa nativa

**Repositório:** [pedromagnobr/prisma](https://github.com/pedromagnobr/prisma)

Pesquise e edite nesta nota com a experiência nativa do Obsidian.

**Autor:** [pedromagnobr](https://pedromx.com) · **Obsidian:** 1.7.2 ou posterior, desktop e mobile.

## Instalação

Este componente faz parte do plugin **Prisma**. Instale e ative somente Prisma para usar todos os blocos. Desative a versão independente deste componente. Consulte o [README do Prisma](README.md).

## Inserir

Os binóculos da barra lateral e o comando **Inserir a pesquisa nativa** inserem:

````markdown
```pesquisa-nativa
perfil: nenhum
elementos: prisma, pagina-inicial, favorito, nota-diaria, h2, h3, h4, h5, tags, link-interno, link-externo, anexos, configuracoes, barra-lateral, retroceder, prosseguir, explorador-de-arquivos, procurar, marcadores, troca-rapida
texto: Pesquisar na nota
trecho: nenhum
invertido: falso
foco: falso
pagina-inicial: https://pedromx.com/pagina-inicial
favorito: https://pedromx.com/obsidian
```
````

A caixa funciona no modo de leitura e na visualização ao vivo, com o cursor fora do bloco. No modo de código-fonte, aparece o próprio bloco.

## Campos

| Campo | Função | Se vazio ou ausente |
| --- | --- | --- |
| `foco` | Foco automático ao abrir a nota: `verdadeiro` ou `falso` | Ausente: `falso` |
| `texto` | Dica exibida na caixa vazia | `Pesquisar na nota` |
| `trecho` | Dica mais curta, usada no celular ou quando `texto` não cabe | Sem trecho |
| `invertido` | `verdadeiro` mostra os resultados acima da caixa | Ausente: `falso` |
| `elementos` | Botões disponíveis e ordem | [Lista padrão](#botões-padrão) |
| `pagina-inicial` | Destino interno ou externo da Página Inicial | Ao clicar: Página inicial não configurada |
| `favorito` | Nota, link, protocolo ou comando escolhido pelo usuário | https://pedromx.com/prisma |
| `n1` a `n6` | Notas dos botões `n1` a `n6`, somente links internos | Necessário se o botão estiver em `elementos` |
| `u1` a `u6` | Endereços dos botões `u1` a `u6`, somente links externos | Necessário se o botão estiver em `elementos` |
| `perfil` | Nome do modelo ou referência a outro bloco | Usa os valores locais |

`texto` e `trecho` aceitam **negrito** e *itálico*, como `**Pesquisar** na *nota*`. Nenhuma outra formatação tem efeito: cor, marcação, links e HTML aparecem como texto. Para mostrar um asterisco ou sublinhado literal, use `\*` ou `\_`.

O comando de inserção preenche Página Inicial e Favorito conforme o exemplo acima. Sem configuração, Favorito abre https://pedromx.com/prisma. Página Inicial exige um destino. Nota Diária é um acionamento nativo e não usa campo no bloco.

Sem configurações, a caixa se comporta como este bloco:

````markdown
```pesquisa-nativa
elementos: prisma, pagina-inicial, favorito, nota-diaria, h2, h3, h4, h5, tags, link-interno, link-externo, anexos, configuracoes, barra-lateral, retroceder, prosseguir, explorador-de-arquivos, procurar, marcadores, troca-rapida
texto: Pesquisar na nota
trecho:
invertido: falso
foco: falso
pagina-inicial:
favorito:
perfil:
```
````

Exemplos de destinos:

```text
pagina-inicial: [[Página Inicial]]
favorito: [[Pasta/Minha Nota#Seção]]
n1: [[Projetos]]
u1: https://pedromx.com
```

Cada campo deve aparecer uma única vez. Nomes de campo não diferenciam maiúsculas de minúsculas.

## Foco ao abrir a nota

Use `foco: verdadeiro` para abrir a nota já podendo digitar na caixa, tanto na visualização ao vivo quanto em leitura. Apenas a primeira caixa com o foco ativo, na ordem da nota, recebe o foco. O campo ausente equivale a `falso`.

Esse campo faz parte da configuração herdada do perfil e atua ao abrir a nota. Links para títulos, blocos ou posições específicas preservam o destino solicitado. Com `foco: falso`, o plugin não coloca o foco na caixa e vale o posicionamento padrão do Prisma. Uma interação do usuário encerra a tentativa automática, para preservar a escolha de onde clicar ou digitar.

Alternar entre leitura e edição, trocar de guia ou de janela e abrir menus ou painéis laterais preserva a posição, sem aplicar o foco de novo.

## Incorporar a pesquisa de outra nota

Use `!((Sumário))` para exibir uma pesquisa compacta vinculada ao conteúdo de Sumário. Sem `#perfil`, a incorporação mostra somente a caixa, sem a linha de botões, e não herda nenhuma pesquisa da nota. A nota não precisa conter uma caixa de pesquisa. Sem nome personalizado, o campo mostra **Pesquisa**.

```markdown
!((Sumário))
!((Sumário|Texto personalizado))
```

A segunda forma mostra exatamente **Texto personalizado**, sem prefixo. O nome personalizado muda somente o texto exibido; o conteúdo pesquisado continua sendo o da nota citada.

Para acrescentar um único botão à caixa compacta, informe o elemento após `##`:

```markdown
!((Sumário##link-interno))
!((Sumário##nota-diaria|Texto personalizado))
```

Valem os filtros e atalhos de `elementos`, exceto `pagina-inicial`, `favorito`, `n1` a `n6` e `u1` a `u6`. `b1` a `b6` também valem, como em `!((Sumário##b1))`.

Use `.aqui` no lugar do nome para indicar a nota em que a expressão está escrita, como em `!((.aqui))`, `!((.aqui#perfil))` e `((.aqui#perfil|Texto personalizado))`. `((.aqui))` cria um link com o nome da própria nota.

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

Sem nome personalizado, `((Sumário#perfil))` mostra **Pesquisar em Sumário**, usando o nome da nota sem a pasta, e `!((Sumário#perfil))` mostra o campo `texto` do perfil. Com `|texto`, os dois mostram exatamente **texto**, sem prefixo.

O link com o binóculo mostra a prévia da nota de destino, nas mesmas regras dos links internos do Obsidian: no texto em edição, posicione o mouse segurando `Ctrl` (`Cmd` no Mac); em incorporações, no Boas-vindas, nos resultados da pesquisa e na leitura, basta posicionar o mouse. É preciso que o plugin nativo de prévia de página (Page preview) esteja ativo.

Ao digitar `((` ou `!((`, o menu nativo sugere notas. Depois de `#`, sugere somente os perfis das caixas `pesquisa-nativa` daquela nota, identificados como **Perfil**. Em `!((`, depois de `##`, sugere os elementos, identificados como **Filtro** ou **Atalho**. Títulos e conteúdo não aparecem nessa lista. As sugestões preservam um nome personalizado já escrito após o cursor. Depois de `|`, a lista continua aberta usando a renderização nativa de **Exibir texto** do Obsidian. Ela mostra o nome digitado, permite confirmá-lo com Enter e oferece aliases da nota quando disponíveis. Tab confirma e seleciona o texto para edição. A nota e o perfil escolhidos são preservados.

Use o caminho completo quando houver notas de mesmo nome, como `!((Pasta/Minha nota))`. Links e incorporações válidos são classificados como **Links internos** no filtro. O perfil após `#` faz parte do destino e não é classificado como etiqueta. Exemplos dentro de blocos de código não são incorporados.

Na visualização ao vivo, ao avançar ou voltar com o cursor até o início, o interior ou o fim de uma referência, a sintaxe original reaparece para edição. Entrar por teclado em uma pesquisa incorporada não transfere o foco ao campo. Clicar no campo continua permitindo pesquisar normalmente.

A citação de acesso rápido mantém uma representação em linha enquanto valida o perfil. A caixa de erro nativa só é criada se a validação falhar, evitando reservar altura de bloco para um link válido e deixar uma linha extra abaixo dele no Android. Esse comportamento é o mesmo no desktop e não remove linhas do conteúdo da nota.

As duas formas renderizam em leitura, visualização ao vivo e resultados da pesquisa. As sugestões também funcionam no editor nativo dos resultados. A incorporação mantém os filtros e a edição dos resultados na nota de origem. O botão de expandir leva ao trecho dessa nota. As preferências do copiador seguem o modo da nota em que a caixa é exibida.

O acesso por um link com perfil válido funciona mesmo com `foco: falso` e preserva o destino em relação ao posicionamento automático. Ctrl+Clique ou o botão do meio abrem em outra guia. Nenhuma pesquisa ou cabeçalho é criado na nota durante essa navegação.

O Favorito padrão abre https://pedromx.com/prisma no navegador, sem depender de um README local.

## Elementos

Não existem subdivisões ou grupos. Liste em `elementos` cada botão que quiser, na ordem desejada.

Use `elementos: nenhum` para exibir somente a caixa de pesquisa, sem a linha de filtros ou botões de navegação. `nenhum` também deve ser usado sozinho. O X dentro do campo continua disponível para limpar o texto.

A linha de filtros não exibe barra de rolagem. No celular, arraste horizontalmente quando necessário. No PC com mouse, ao passar sobre o menu, setas discretas e um desvanecimento nas bordas indicam os filtros fora da área visível. Com até oito botões visíveis, cada clique avança um botão; com mais, a seta leva ao fim ou ao início. Quando todos os filtros cabem, as setas não aparecem. Elas também podem ser usadas pelo teclado.

Clicar no espaço vazio fora do campo não ativa a escrita.

### Botões padrão

O bloco inserido pelo Prisma já vem com estes botões, que também aparecem quando o campo `elementos` está vazio ou ausente:

```text
prisma, pagina-inicial, favorito, nota-diaria, h2, h3, h4, h5, tags, link-interno, link-externo, anexos, configuracoes, barra-lateral, retroceder, prosseguir, explorador-de-arquivos, procurar, marcadores, troca-rapida
```

`retroceder` e `prosseguir` abrem a nota anterior e a seguinte da pasta, ou da pasta vizinha do mesmo nível quando a atual termina, na mesma altura de rolagem em que você estava. As pastas da raiz do cofre não se ligam entre si.

Estes outros botões podem ser acrescentados à lista:

- `h1` e `h6` filtram os cabeçalhos desses níveis.
- `criar` cria uma nova nota e a abre, como o link `obsidian://new`. A nota usa o nome e a pasta padrão do Obsidian.
- `voltar` e `avancar` usam o voltar e avançar do próprio Obsidian. Até a versão 3.0.9, eles seguiam a ordem da pasta, como `retroceder` e `prosseguir` fazem agora.
- `url-global` abre o mesmo link do comando **Prisma: Acessar a URL global**. O destino é definido somente no [elemento Prisma](README.md#campos-url-global-pagina-inicial-e-favorito).
- `n1` a `n6` e `u1` a `u6` exigem o campo de mesmo nome.
- `b1` a `b6` apertam os [seus botões](README.md#seus-botões) 1 a 6, com o nome e o ícone definidos no elemento Prisma da nota Prisma. Enquanto o botão não existir, a pesquisa mostra um aviso no lugar da caixa.

```text
elementos: retroceder, prosseguir, url-global, h1, n1, u1, tags
n1: [[Projetos]]
u1: https://pedromx.com
```

Para mudar a ordem ou escolher apenas alguns botões, liste cada um individualmente:

```text
elementos: favorito, pagina-inicial, tags, h2, link-interno
elementos: h1, h2, h3, h4, h5, h6, tags, link-interno, link-externo, anexos
```

Cada linha é uma alternativa. Use apenas uma linha `elementos:` por caixa. Elementos repetidos ou desconhecidos geram um aviso para corrigir o bloco.

O X de limpar filtros aparece automaticamente quando há um filtro selecionado. Ele não precisa ser listado.

## Perfis

`perfil: [[Nota]]` é inválido e gera um aviso. Para herdar outro bloco, informe a referência completa: `perfil: [[Nota]].perfil.perfil` ou `perfil: [[Nota]].linha.13`. Nomes locais de modelo, `perfil: nenhum` e campo vazio continuam válidos.

O comportamento segue o Relógio Transparente. Um nome identifica um bloco como modelo:

````markdown
```pesquisa-nativa
texto: Pesquisar nesta nota
elementos: prisma, pagina-inicial, favorito, nota-diaria, h2, h3, h4, h5, tags, link-interno, link-externo, anexos, configuracoes, barra-lateral, retroceder, prosseguir, explorador-de-arquivos, procurar, marcadores, troca-rapida
pagina-inicial: [[Página Inicial]]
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

Clicar nos binóculos inverte a ordem dos resultados; clicar de novo volta à ordem original. Para mostrar os resultados acima da caixa, use `invertido: verdadeiro`.

Os títulos e o conteúdo são renderizados pelo Markdown nativo. Por exemplo, `# *Importante*` aparece como um título em itálico.

Os blocos do Relógio Transparente também aparecem nos resultados. Os copiadores do Prisma aparecem nos títulos dos resultados e copiam a seção original da nota, com as mesmas combinações de teclas descritas no [README do Prisma](README.md#copiadores). Se o Copiar Seção ou o Copy Section estiver ativo, valem os botões e as opções dele.

Nos links `[[...]]` e `![[...]]`, o destino sem extensão ou com extensão `.md` pertence a Links internos quando a nota existe. Destinos inexistentes são tratados como texto pelo filtro; sua aparência apagada permanece igual. Qualquer outra extensão pertence a Anexos. A presença de `!` não muda essa classificação. Apelidos e referências a títulos não interferem nela.

O filtro **Links internos** também mostra os endereços do próprio Obsidian, como `[Nova nota](obsidian://new)`, e os links de pesquisa `((...))` e `!((...))`. O filtro **Links externos** mostra os sites, com `http` ou `https`, e os endereços de outros aplicativos, como `mailto:`, `tel:` e `spotify:`. Um trecho com os dois tipos aparece nos dois filtros. Um endereço de aplicativo escrito sem `[texto](endereço)` nem `<endereço>` não vira link no Obsidian e conta como texto. Links quebrados ficam fora: o link para uma nota que não existe e o link de pesquisa sem nota ou sem perfil válido.

Os filtros h1–h6 preservam a prévia completa da seção, incluindo subseções até o próximo título nomeado de nível igual ou superior. Buscar pelo próprio título também pode mostrar a seção completa. Títulos vazios, como `#` puro, e o conteúdo diretamente subordinado a eles ficam fora da busca e da prévia. Eles não bloqueiam subseções nomeadas seguintes.

Os filtros de links, etiquetas e anexos mostram os trechos correspondentes de cada seção, sem limitar sua quantidade nem a altura da prévia. Quando o link, a etiqueta ou o anexo está no título, como em `## Compras #casa`, o filtro mostra a seção como o filtro daquele nível de título: a prévia completa, incluindo subseções. Um resultado nunca mostra só o título de uma seção que tem conteúdo. Na busca por texto, se o conteúdo direto da seção tiver até dez linhas e 800 caracteres, a prévia mostra esse conteúdo completo. Seções maiores mostram os trechos que comprovam a correspondência. Listas, tabelas, buscas por data e filtros de tipos mantêm a seleção específica. Resultados no título vêm primeiro, seguidos dos que reúnem as palavras na mesma linha e, depois, dos que as encontram em linhas diferentes. Links e formatação Markdown permanecem completos; o botão de expandir dá acesso à seção original.

Buscas mais específicas consideram o início das palavras: `relat` encontra `relatório`, e `data` não encontra `metadados`. As palavras podem aparecer em qualquer ordem, em linhas ou parágrafos diferentes do conteúdo direto da mesma seção. O título da própria seção participa da busca. Conteúdos de subseções distintas, linhas diferentes de uma tabela e itens diferentes de uma lista não são combinados. Números de itens de listas não contam como conteúdo pesquisado. Um número completo, como `2`, não corresponde a `20` ou `12`. Datas precisam aparecer de forma contínua: ao digitar `2026-12-02`, a prévia não inclui os outros dias daquele mês. A digitação parcial de uma data continua funcionando.

Cada trecho é exibido uma única vez. Prévias completas não repetem suas subseções como resultados separados. Itens repetidos na mesma seção são reunidos; ocorrências em seções diferentes e links com destinos diferentes permanecem disponíveis.

Links para notas ainda não criadas usam o estilo de link não resolvido do tema. Notas existentes, mas vazias ou contendo somente propriedades e comentários, recebem a mesma aparência mais clara. Ao criar ou preencher a nota, o estilo é atualizado. Essa verificação é armazenada em cache para evitar releituras desnecessárias.

Quando há vários resultados, prévias longas têm altura limitada; um resultado único aparece maior. Mesmo limitada, a prévia mostra ao menos três linhas de conteúdo, sem contar os subtítulos, até 75% da altura da janela. Use as setas de subir e descer, ao lado dos controles de edição e expansão, para percorrer o conteúdo. Prévias de filtros de links, etiquetas e anexos, e as de seções curtas, aparecem inteiras, sem essa rolagem. A seção com o link, a etiqueta ou o anexo no título segue a altura dos filtros h1–h6. A seta de subir fica apagada no começo do conteúdo, e a de descer some quando não há mais para onde descer.

Citações expandidas, como `![[Nota]]` e `![[Nota#Título]]`, preservam a moldura, identificação, controles e acesso à origem do Obsidian. As dicas ao passar o mouse ficam ocultas em toda a pesquisa e nos seus resultados. Os controles próprios da caixa continuam sem dicas ao passar o mouse.

O botão de expandir seleciona o título e o conteúdo subordinado no corpo original da mesma nota, fora da busca. A mesma guia entra em edição quando necessário, sem abrir outra nota ou guia.

## Editar nos resultados

O lápis abre o editor nativo do Obsidian dentro do resultado. Você pode alterar o título, o texto e a formatação sem sair da busca. Ao editar uma prévia compacta, o editor mostra a seção original completa, incluindo suas subseções, para que o texto omitido da prévia seja preservado.

- **✓** ou **Ctrl+Enter** (Cmd+Enter no macOS) aplica a edição à nota de origem.
- **X** descarta o rascunho da edição. A nota permanece como estava.
- Alterar a pesquisa ou escolher outro filtro conclui a edição antes de atualizar os resultados.

Enquanto uma seção está em edição, os outros resultados da mesma caixa mostram um lápis riscado, porque só uma edição fica aberta por vez. Enquanto você digita no editor, os resultados permanecem estáveis. As alterações são aplicadas ao concluir, não a cada tecla. Links, sugestões e recursos de edição disponíveis no editor incorporado seguem o Obsidian e suas configurações.

Uma citação expandida tem seu próprio lápis, que edita a nota citada. Em `![[Nota#Título]]`, edita somente a seção citada e suas subseções; em `![[Nota#^bloco]]`, somente o bloco; em `![[Nota]]`, a nota citada inteira. O botão de abrir a origem fica ao lado do lápis. Quando o resultado contém somente uma citação Markdown existente, os controles da seção externa são omitidos para evitar dois lápis para o mesmo contexto. Resultados com texto próprio e uma citação mantêm os controles de cada conteúdo.

Se a origem for alterada em outra guia enquanto você edita, o plugin verifica o trecho antes de gravar. Mudanças fora dele são preservadas quando é possível localizar a mesma região com segurança. Um conflito dentro do trecho mantém o rascunho e não sobrescreve a outra edição.

Se a edição for interrompida, o rascunho fica guardado neste aparelho. Clique no lápis do mesmo resultado para retomá-lo. Enquanto houver um rascunho pendente, os outros resultados da mesma nota não abrem para edição.

O editor incorporado utiliza uma interface interna do Obsidian, com detecção de disponibilidade. Caso uma versão do aplicativo não ofereça esse editor, a pesquisa continua funcionando e a tentativa de edição informa a indisponibilidade. A edição direta foi verificada no Obsidian 1.15.1 para Windows.

Os resultados aparecem em grupos de 40, com **Mostrar mais** quando necessário. Propriedades YAML e os próprios blocos da caixa são excluídos da pesquisa.

## Filtros e navegação

- Apenas um filtro pode ficar ativo. Clicar em outro troca a seleção; clicar no ativo o desmarca.
- Selecionar um filtro exibe os resultados mesmo sem texto digitado.
- `h1` a `h6` selecionam o nível do título; etiquetas, links e anexos selecionam o tipo de conteúdo.
- Os filtros de tipos mostram o trecho ou subtítulo correspondente, sem repetir a seção inteira acima dele. Quando o link, a etiqueta ou o anexo está no próprio título, o conteúdo da seção também aparece.
- Sem texto nem filtro ativo, o espaço de resultados fica oculto.
- O X dentro da caixa apaga a busca. O X da faixa apaga o filtro. Escape apaga a busca.
- Os botões de navegação preservam a busca e o filtro.
- Marcadores abre a guia nativa Marcadores, que deve estar ativada no Obsidian.

## Aparência e foco

A moldura externa do bloco e o botão nativo de editar bloco ficam ocultos em todos os elementos, inclusive ao passar o mouse ou focar o bloco. As divisórias do relógio e os contornos próprios dos campos e filtros da pesquisa são preservados.

Fundo transparente, fonte e cores herdadas do tema e do CSS do Obsidian. O texto da caixa usa 115% do tamanho do texto da nota; a mini pesquisa mantém o tamanho normal. Os binóculos e os outros ícones mantêm a cor normal. Apenas o contorno recebe a cor de destaque ao focar a caixa ou selecionar um filtro.

Os botões ficam à esquerda e na mesma linha, alinhados à borda da caixa. A faixa de filtros não tem barra de rolagem: no celular, arraste; no PC, use as setas que aparecem ao passar o mouse quando necessário. A contagem de resultados mantém seu recuo próprio.

Não há descrições ao passar o mouse. Os nomes acessíveis dos controles são mantidos para leitores de tela.

Quando a navegação direciona o foco ao próprio bloco, ele é transferido para a escrita. Sem `foco: verdadeiro`, abrir a nota ou passar o mouse não captura o foco. Botões e links escolhidos continuam sendo os alvos da navegação.

## Exemplos

Baixe [Exemplo Pesquisa Nativa.md](Exemplo%20Pesquisa%20Nativa.md) do repositório e coloque a nota no seu cofre para experimentar os filtros e definir o perfil chamado `perfil`. [Exemplo Perfil Pesquisa Nativa.md](Exemplo%20Perfil%20Pesquisa%20Nativa.md) mostra uma caixa que usa esse modelo. As notas de exemplo não vêm com a instalação do plugin.

A busca é local, não altera a nota e não coleta dados. Destinos externos são abertos apenas quando seus botões são acionados. O código em `main.js` não exige compilação e é legível, exceto o motor do copiador, incluído em versão compactada.

Consulte [LICENSE](LICENSE) e [NOTICE](NOTICE) para as licenças do Prisma e de cada componente.

## Atalhos nativos

**Barra Lateral** (`barra-lateral`) alterna a barra lateral esquerda. **Explorador de Arquivos** (`explorador-de-arquivos`) usa o ícone de pasta simples.

Nota Diária abre ou cria a diária no cofre atual, usando o recurso nativo do Obsidian. Troca rápida abre o seletor nativo de notas. Ambos são botões sem campo próprio no bloco. **Prisma** (`prisma`) faz o mesmo que o [botão Prisma](README.md#campo-acao): abre a nota Prisma ou, com ela trancada, segue o campo `acao`.

`explorador-de-arquivos`, `procurar`, `marcadores` e `configuracoes` abrem os recursos nativos do Obsidian. São somente ações e não usam campos extras no bloco. `tags` é o nome do elemento Etiquetas.

Os binóculos da faixa lateral mostram a dica **Inserir a pesquisa nativa**. Os controles da caixa continuam sem dicas ao passar o mouse.

## Favorito

O campo `favorito` define o destino do botão de estrela. Aceita `[[Minha nota]]`, links Markdown, endereços externos, protocolos de aplicativos e comandos nativos como `comando: switcher:open`. Um texto simples é tratado como nome de nota.

O comando de inserção preenche `https://pedromx.com/obsidian`. Com o campo vazio ou omitido, o botão abre https://pedromx.com/prisma. Não existe campo `nota` nem elemento `nota`: use `nota-diaria`, `favorito` ou os botões `n1` a `n6`.
