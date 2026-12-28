```pesquisa-nativa
foco: falso
texto: Pesquisar na nota
pagina-inicial: [[Exemplo Pesquisa Nativa#Projetos]]
favorito: [[Exemplo Pesquisa Nativa#Referências]]
elementos: prisma, pagina-inicial, favorito, nota-diaria, h2, h3, h4, h5, tags, link-interno, link-externo, anexos, configuracoes, barra-lateral, retroceder, prosseguir, explorador-de-arquivos, procurar, marcadores, troca-rapida
perfil: perfil
```

# *Projetos*

Planejamento da próxima semana. #planejamento

Digite “planejamento” ou selecione um filtro. Experimente também “ágil”,
“referências” e os níveis de títulos. Troque material.pdf por um anexo do seu cofre.
Para usar somente a pesquisa, troque a linha `elementos` por `elementos: nenhum`.
Para mostrar apenas Barra Lateral e Explorador de Arquivos, use `elementos: barra-lateral, explorador-de-arquivos`.
Para começar a digitar ao abrir esta nota, use `foco: verdadeiro`.
Somente a primeira caixa com o foco ativo será escolhida.

## Referências

Consulte [[Exemplo Pesquisa Nativa#Detalhes|os detalhes]] para revisar o planejamento ágil.

Documentação oficial: [Obsidian](https://obsidian.md).

## Anexos

Material de planejamento: ![[material.pdf]]

Também é anexo: [[material.pdf]]. Já ![[Exemplo Pesquisa Nativa.md]] continua sendo link interno.

### Tarefas

- [ ] Revisar planejamento
- [ ] Organizar referências

#### Detalhes

Planejamento com títulos de nível quatro.

Texto normal, **negrito**, *itálico* e ==destaque== mantêm as cores do tema.
O botão no canto superior direito de cada resultado seleciona o título
e todas as suas subseções no corpo original desta mesma nota.

##### Revisão

Planejamento com títulos de nível cinco.

###### Conclusão

Planejamento com títulos de nível seis.

# Outra seção

## Pesquisa de outra nota

Troque Sumário pelo nome de uma nota existente. Esta incorporação mostra somente a caixa de pesquisa, mesmo que haja perfis na nota:

!((Sumário))

Para usar uma pesquisa com perfil configurado, digite `#` após a nota e escolha o perfil:

```markdown
!((Sumário#perfil))
((Sumário#perfil))
```

A incorporação usa a configuração indicada; o link sem `!` abre a pesquisa existente e focaliza o campo. Perfil inexistente mostra o bloco nativo **Prisma: Perfil de pesquisa inválido.**, sem escolher outro perfil.

É possível personalizar somente o texto exibido:

```markdown
!((Sumário|Texto personalizado))
!((Sumário#perfil|Texto personalizado))
((Sumário#perfil|Texto personalizado))
```

Essas formas mostram exatamente **Texto personalizado**. Sem `|Texto personalizado`, o link mostra **Pesquisar em Sumário**, a incorporação com perfil mostra o campo `texto` do perfil e a incorporação sem perfil mostra **Pesquisa**. `((Sumário))` e `((Sumário|Texto personalizado))` mostram um bloco de código nativo com **Prisma: Perfil de pesquisa inválido.**, no lugar de um link. Nenhuma pesquisa ou cabeçalho é criado na nota.

Links e incorporações válidos aparecem no filtro **Links internos**, inclusive com perfil e nome personalizado. As sugestões e a prévia também funcionam no editor dos resultados.

Este trecho pertence a outra seção de primeiro nível e não faz parte
do conteúdo da seção anterior.

#

Conteúdo oculto da busca por estar subordinado a um título vazio.

## Subseção nomeada

Este conteúdo volta a aparecer na busca, pois tem seu próprio título.

# Busca por campos

## Equipamento de demonstração

Site: Unidade 2
Departamento: Operações
Setor: Manutenção

Pesquise `unidade 2 manutencao` ou `manutenção unidade 2`. As palavras pertencem ao mesmo registro e podem estar em linhas diferentes. Uma seção curta aparece com seu conteúdo direto completo. Outros títulos, linhas de tabela e itens de lista não fornecem partes de uma mesma correspondência.

# Diárias de demonstração

- [[2099-12-01]]
- [[2099-12-02]]
- [[2099-12-03]]

Pesquise o segundo dia da lista: a prévia deve mostrar somente o link dessa data.

## Nota futura

[[Nota futura de demonstração]]

Deixe a nota de destino sem criar para conferir o estilo mais claro.
Enquanto o destino não existir, esse trecho aparece na busca por texto, mas fica fora do filtro Links internos.
Se criar a nota vazia, o link continua claro e passa a ser filtrado como link interno; ao preenchê-la, volta ao estilo normal.

# Citação editável

![[Exemplo Pesquisa Nativa#Referências]]

O lápis da citação edita Referências na nota Exemplo. O lápis do resultado
edita a seção que contém esta explicação e a referência. Aplique com o ✓
ou Ctrl+Enter; use o X para descartar. Ao copiar esta nota, mantenha o nome
Exemplo Pesquisa Nativa.md ou ajuste o link acima para o nome escolhido.
