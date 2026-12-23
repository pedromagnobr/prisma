# Modelo do relógio

Copie esta nota para uma pasta visível do cofre e mantenha o nome **Exemplo Relógio Transparente.md**, usado pela referência abaixo.

O relógio não mostra descrições ao passar o mouse. A identificação do botão de inserir permanece na barra lateral.

```relogio-transparente
perfil: perfil
ajuste: 0ms
formato: 24h
fuso: UTC-03:00
linhas: verdadeiro
```

## Mesmo perfil

O relógio abaixo usa a configuração do perfil `perfil`. Mude o formato do modelo para `12h` para observar os dois acompanharem a alteração.

```relogio-transparente
perfil: [[Exemplo Relógio Transparente]].perfil.perfil
ajuste: 0ms
formato: 24h
fuso: UTC-03:00
```

## Horário local independente

Sem o campo fuso, este relógio segue o fuso do aparelho. `nenhum` mantém sua configuração independente dos outros.

```relogio-transparente
perfil: nenhum
ajuste: 0ms
formato: 12h
```

## Sem linhas

```relogio-transparente
perfil: nenhum
formato: 24h
linhas: falso
```

## Ajuste de exibição

Este relógio mostra um segundo a mais que o horário UTC-03:00, sem alterar o horário do aparelho.

```relogio-transparente
perfil: nenhum
ajuste: +1000ms
formato: 24h
fuso: UTC-03:00
```
