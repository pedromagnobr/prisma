# Boas-vindas

Troque os caminhos abaixo por PNGs do seu cofre. Sem esses arquivos, as laterais ficam vazias e o ícone permanece centralizado.

Para comparar proporções, use uma imagem 5:1 à esquerda e uma 1:1 à direita. As duas ocupam áreas de mesma largura, com cada imagem centralizada. A quadrada acompanha a altura do ícone; a larga tem a altura ajustada para equilibrar a composição. As posições e a simetria são preservadas, sem distorção nem recorte.

## Padrão de inserção

```boas-vindas
perfil: nenhum
icone: sol
texto: **Boas-vindas**
trecho: nenhum
recuo: 0
escala: 175%-150%
calendario: hoje
setas: hierarquia
png-direito: nenhum
png-esquerdo: nenhum
```

## Ícone Prisma

O nome `prisma` usa o ícone nativo `pyramid`, com o contorno e a cor de destaque do tema.

```boas-vindas
perfil: nenhum
texto: **Boas-vindas**
icone: prisma
png-esquerdo: nenhum
png-direito: nenhum
recuo: 0
```

## Com imagens

```boas-vindas
perfil: perfil
texto: **Boas-vindas** ao *meu cofre*
png-esquerdo: [[Anexos/imagem1.png]]
icone: leitura
png-direito: [[Anexos/imagem3.png]]
```

## Trecho, recuo e escala em par

No celular, ou quando o texto não cabe, entram o trecho, o segundo recuo e a segunda escala.

```boas-vindas
perfil: nenhum
texto: **Boas-vindas** ao meu cofre
trecho: **Boas-vindas**
icone: sol
recuo: 0-3
escala: 175%-150%
setas: hierarquia
```

## Data da nota

Mostra acima do ícone o dia da propriedade `criado` desta nota, como `23/dez · quarta`. Troque por `hoje`, `modificado` ou pelo nome de outra propriedade de data. Sem a propriedade, nada aparece.

```boas-vindas
perfil: nenhum
texto: **Boas-vindas**
icone: sol
calendario: criado
```

## Setas pela data de criação

As setas seguem a propriedade `criado` das notas da mesma pasta, da mais antiga para a mais recente. Troque por `modificado` ou pelo nome de outra propriedade de data. Se esta nota não tiver a propriedade, o elemento mostra um aviso.

```boas-vindas
perfil: nenhum
texto: **Boas-vindas**
icone: sol
setas: criado
```

## Mini pesquisa

```boas-vindas
perfil: nenhum
texto: !((.aqui|Pesquisar nesta nota))
icone: procurar
setas: nenhum
```

## Outro ícone

```boas-vindas
perfil: nenhum
texto: Hora de organizar as ideias
png-esquerdo:
icone: cafe
png-direito:
```

## Somente a frase

```boas-vindas
perfil: nenhum
texto: **Boas-vindas**
png-esquerdo: nenhum
icone: nenhum
png-direito: nenhum
```

## Somente o ícone

```boas-vindas
perfil: nenhum
texto: nenhum
icone: cafe
png-esquerdo: nenhum
png-direito: nenhum
recuo: 0
```

Frase vazia, omitida ou `nenhum` não reserva uma linha adicional.

Se o campo `icone` estiver vazio ou ausente, aparece o sol. Use `icone: nenhum` para ocultar. Para testar a posição das imagens, use `recuo: 0`, `1`, `2` ou `3` em um bloco com imagens: quanto maior o número, mais perto do centro elas ficam. Sem esse campo, o recuo é `0`. Os ícones `nota-diaria` e `relogio` mostram o calendário e o relógio. Os nomes `data` e `hora` não são aceitos como ícone em Boas-vindas.

## Usar o modelo de outra nota

O exemplo abaixo usa o perfil chamado `perfil` de uma nota chamada Sumário. Se ele não existir, usa a frase e o ícone locais.

```boas-vindas
perfil: [[Sumário]].perfil.perfil
texto: Boas-vindas
png-esquerdo:
icone: sol
png-direito:
```

## Links na frase

```boas-vindas
perfil: nenhum
texto: Abrir o [[Sumário|início]] ou o [Índice](https://p.pedromx.com/indice/)
png-esquerdo:
icone: favorito
png-direito:
```

## Anexo como link

```boas-vindas
perfil: nenhum
texto: Consultar [[Anexos/manual.pdf|o manual]]
png-esquerdo:
icone: nota
png-direito:
```
