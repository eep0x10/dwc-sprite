<div align="center">

<img src="docs/banner.png" width="100%" alt="DWC Sprite — Examon no alto de uma montanha ao pôr do sol, em pixel art">

**Uma skill para o Codex criar e revisar sprites no estilo de Digimon World Championship.**

[![Codex](https://img.shields.io/badge/Codex-%24dwc--sprite-D05249?style=flat-square)](SKILL.md)
[![Node.js](https://img.shields.io/badge/Node.js-24-385386?style=flat-square)](assets/grade.cjs)
[![Python](https://img.shields.io/badge/Python-3.10%2B-385386?style=flat-square)](scripts/validar.py)
[![Pillow](https://img.shields.io/badge/Pillow-9.1%2B-385386?style=flat-square)](requirements.txt)

[Instalar](#instalar)　·　[Usar no Codex](#usar-no-codex)　·　[Gerar o Examon](#gerar-o-examon)　·　[Validar](#validar)

</div>

## Examon em movimento

<p align="center">
  <a href="references/examon/examon.gif"><img src="docs/examon-demo.gif" width="48%" alt="Examon caminha, defende, ataca e voa em uma paisagem ao entardecer"></a>
  <a href="references/examon/previa.png"><img src="docs/atlas-preview.png" width="48%" alt="Folha do Examon com 16 poses em quatro linhas de quatro quadros"></a>
</p>

<div align="center">

**Examon v4.3**　·　16 poses　·　78 × 78 px por quadro　·　15 cores + transparência

[GIF original](references/examon/examon.gif)　·　[Spritesheet PNG](references/examon/examon.png)　·　[Poses individuais](references/examon/poses/)　·　[Atlas JSON](references/examon/atlas.json)

</div>

O GIF mostra como as poses se conectam. Na folha, leia cada linha da esquerda para a direita. O cenário e a grade aparecem só nas prévias. Os PNGs do personagem têm fundo transparente.

| Linha | 1 | 2 | 3 | 4 |
| :--- | :--- | :--- | :--- | :--- |
| Movimento | Repouso A | Repouso B | Passo A | Passo B |
| Combate | Rugido | Investida | Defesa | Dano |
| Cuidados | Mordida | Brincadeira | Alegria | Sono |
| Ações | Salto | Voo | Mira | Disparo |

## Instalar

Você precisa de **Git**, **Node.js 24** e **Python 3.10 ou superior**. No terminal, clone a skill e instale o Pillow em um ambiente local. Se você usa um `CODEX_HOME` personalizado, ajuste o destino para a pasta `skills` dele.

```sh
git clone https://github.com/eep0x10/dwc-sprite.git "$HOME/.codex/skills/dwc-sprite"
cd "$HOME/.codex/skills/dwc-sprite"
```

**Windows · PowerShell**

```powershell
python -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements.txt
```

**macOS e Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

## Usar no Codex

Abra uma nova sessão, anexe uma imagem do personagem e escreva `$dwc-sprite`. Se quiser manter a escala de outro sprite, anexe também os dois quadros de repouso dele.

**Criar um personagem**

```text
Use $dwc-sprite com a imagem anexa. Faça primeiro as duas poses de repouso
e use o Examon v4.3 como referência de escala. Preserve a silhueta do rosto
e mantenha as asas atrás do peito. Gere 16 poses, os PNGs transparentes,
o atlas JSON e uma prévia animada. Valide os arquivos antes de entregar.
```

**Corrigir apenas algumas poses**

```text
Use $dwc-sprite para revisar a defesa e o voo. Na defesa, a asa cobre
a garra. No voo, o ombro se solta do tronco. Salve uma nova versão,
compare com a anterior e confirme que as outras 14 poses continuam iguais.
```

A referência orienta o desenho em JavaScript. O Codex define a anatomia, a paleta e os gestos. O renderizador exporta os pixels e o validador confere o resultado.

## Gerar o Examon

Para reproduzir a folha do topo sem uma sessão do Codex, execute estes comandos na pasta da skill. O inicializador cria uma pasta nova chamada `estudo`. Se ela já existir, escolha outro nome.

```sh
node scripts/iniciar.cjs estudo
node -e "require('node:fs').copyFileSync('examples/examon.cjs', 'estudo/design.cjs')"
node estudo/grade.cjs
```

Abra `estudo/examon.png` para ver a arte na escala original ou `estudo/previa.png` para inspecionar cada pixel. O [desenho do Examon](examples/examon.cjs) gera a folha de **312 × 312 px**. A animação do topo tem uma sequência e um cenário próprios.

| Arquivo gerado | Para que serve |
| --- | --- |
| `examon.png` e `atlas.json` | Folha 4 × 4, nomes, recortes e ponto de apoio de cada pose |
| `poses/` | Um PNG transparente para cada ação |
| `repouso.png` e `dupla.png` | Comparar altura e contato dos pés com o chão |
| `previa.png` e `destaques.png` | Inspecionar a folha inteira e três poses ampliadas |
| `contraste.png` | Conferir o contorno em fundos claro e escuro |

## Validar

Compare o seu resultado com os 16 quadros aprovados. No **PowerShell**, use o comando abaixo.

```powershell
./.venv/Scripts/python.exe scripts/validar.py estudo --base references/examon
```

No **macOS ou Linux**, use o Python do ambiente local.

```sh
.venv/bin/python scripts/validar.py estudo --base references/examon
```

O resultado esperado começa com `OK examon.png`. As figuras em repouso ocupam **59 × 52** e **58 × 50** pixels. O espaço transparente completa a célula de 78 × 78 e mantém os pés alinhados.

| Para conferir | Opções do validador |
| --- | --- |
| Escala de repouso | `--referencia references/examon/repouso.png` |
| Uma revisão que alterou só defesa e voo | `--base references/examon --mudar guard glide` |
| Conteúdo de um ZIP com o estudo na raiz | `--zip estudo.zip` |

### Como detectar uma asa sobre o peito

Um PNG pode ter as dimensões certas e ainda esconder parte do corpo. No Examon, o desenho reserva um mínimo de pixels claros para o peito em três poses. Se outra camada cobrir esses pixels, a geração para e indica a pose.

```js
if (guard || aim || glide) keep('chest', 45, [9, 10, 11])
```

Ao criar seu próprio desenho, use `part()` para ordenar as peças, `P()` para preencher formas, `L()` para linhas, `dot()` para detalhes e `at()` para deslocar um conjunto. Ajuste `keep()` às partes importantes do personagem.

O validador também detecta recortes incorretos, cores fora da paleta, pixels soltos e quadros idênticos. Silhuetas repetidas geram um aviso. Confira o movimento em tamanho real e ampliado para avaliar a anatomia.

---

**Projeto independente.** Revise o código de desenhos recebidos antes de executá-los. Os scripts funcionam localmente. A integração em um jogo depende da ordem, da duração e da orientação de cada ação.
