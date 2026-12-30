# Animações reutilizáveis

O exportador usa apenas `atlas.json` e a folha PNG indicada em `file`. Cada
quadro vem do recorte `rect` da pose, ampliado por um fator inteiro. O fundo
preenche os pixels transparentes apenas no GIF. A posição dentro da célula é
preservada para manter o apoio dos pés. Não há interpolação ou deslocamento
automático do personagem.

## Escolher um ciclo

Execute na raiz do projeto com o ambiente Python ativo. Guarde as saídas em
uma pasta de trabalho separada das referências.

| Perfil | Saídas | Uso |
| --- | --- | --- |
| [Repouso](../animations/repouso.json) | `repouso.gif` | Duas poses de 270 ms |
| [Ações](../animations/acoes.json) | `caminhada.gif`, `ataque.gif`, `defesa.gif`, `descanso.gif` | Ciclos curtos para revisar gestos |
| [ShineGreymon BM](../animations/shinegreymon-bm.json) | `burst.gif`, `repouso.gif` | Sequência aprovada de 27 quadros em 7.580 ms e respiração |

```sh
python scripts/exportar-gif.py references/shinegreymon-bm animations/shinegreymon-bm.json --saida estudo/bm
python scripts/exportar-gif.py references/examon animations/acoes.json --saida estudo/acoes
```

Sem `--saida`, os GIFs ficam na pasta do atlas. Um nome já existente bloqueia
a exportação. Use `--force` somente para substituir prévias de trabalho.
O GIF de cenário do Examon e o gerador histórico do ShineGreymon permanecem
como referências independentes.

## Definir uma sequência

Copie um perfil e edite os pares `[pose, duração em milissegundos]`. Cada
chave de `animations` dá nome a um GIF. O exemplo gera `passos.gif`.

```json
{
  "version": 1,
  "scale": 4,
  "background": "101c37",
  "loop": 0,
  "animations": {
    "passos": [["stepA", 180], ["stepB", 180]]
  }
}
```

- Escolha uma escala inteira de 1 a 16 e uma cor RGB hexadecimal sem `#`.
- Use tempos inteiros de 10 a 655.350 ms em múltiplos de 10. Poses repetidas
  mantêm seus próprios tempos, inclusive em quadros consecutivos.
- Use `loop` igual a zero para repetição contínua ou de 1 a 65.535 para
  gravar um número de repetições no GIF.
- Os IDs correspondem aos nomes em `frames`. A posição da pose na grade pode
  mudar sem exigir edição da sequência, desde que seu ID continue o mesmo.

## Adaptar outro personagem

O Faísca chama as poses de rugido e mordida de `call` e `eat`. Para reutilizar
a sequência completa, passe o [mapa de nomes](../animations/faisca-aliases.json)
com `{"roar": "call", "bite": "eat"}`. Substitua `meu-pet` pela pasta da
folha gerada.

```sh
python scripts/exportar-gif.py meu-pet animations/shinegreymon-bm.json --aliases animations/faisca-aliases.json --saida estudo/faisca
```

O mapa aponta do nome usado no perfil para o ID real do atlas. É possível
incluir o objeto opcional `aliases` no perfil. O arquivo externo tem prioridade
em caso de repetição de uma chave. Um apelido não pode substituir outro ID real do atlas. Confira se o gesto tem o sentido desejado.
Se faltar uma pose equivalente, adapte a sequência.

## Verificar

Execute `python scripts/testar-exportador.py` para conferir recortes, tempos,
cores, repetição e proteção das saídas. Para comparar o exemplo completo com
os arquivos aprovados, execute também `python scripts/verificar-exemplo-bm.py`.
Revise o último quadro junto ao primeiro a 1× e ampliado. Esses GIFs servem
para inspeção visual. A integração ao jogo tem seu próprio contrato de ações.
