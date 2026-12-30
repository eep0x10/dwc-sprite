<div align="center">

<h1>DWCsprite-skill</h1>

<img src="docs/banner.png" width="100%" alt="DWC Sprite — Examon no alto de uma montanha ao pôr do sol, em pixel art">

**Uma skill para o Codex criar e revisar sprites no estilo de Digimon World Championship.**

<a href="SKILL.md"><img src="docs/codex.png" height="22" alt="Codex skill"></a>
<a href="assets/grade.cjs"><img src="docs/node.png" height="22" alt="Node 24"></a>
<a href="scripts/validar.py"><img src="docs/python.png" height="22" alt="Python 3.10+"></a>
<a href="requirements.txt"><img src="docs/pillow.png" height="22" alt="Pillow 9.1+"></a>

[Instalar](#instalar)　·　[Usar no Codex](#usar-no-codex)　·　[Gerar o Examon](#gerar-o-examon)　·　[Exportar GIFs](#exportar-gifs)　·　[Validar](#validar)

</div>

## Segunda criação: ShineGreymon Burst Mode

[![ShineGreymon Burst Mode v6: 16 poses aprovadas](references/shinegreymon-bm/previa.png)](references/shinegreymon-bm/ShineGreymonBM.png)

A [v6 aprovada](references/shinegreymon-bm.md) preserva a v4 e substitui somente
a cauda por placas prateadas, friso vermelho e chama na ponta. Postura, pernas,
pés e tempos continuam aprovados. O [exemplo reproduzível](examples/shinegreymon-bm/README.md)
inclui fontes, base de comparação e hashes de 49 arquivos gerados. A escala dos
dois repousos segue exatamente as caixas escolhidas do Imperialdramon FM.

Com os requisitos já instalados, execute na raiz:

```powershell
python scripts/verificar-exemplo-bm.py
node scripts/testar-escopo.cjs
python scripts/testar-gif.py
python scripts/testar-exportador.py
```

Os testes conferem reconstrução, caixas, alterações por camada e cada duração
GIF, incluindo exercícios que devem rejeitar mudanças fora do escopo. O estudo
continua separado do jogo; aprovação visual não é prova de integração.
[GIF de revisão](references/shinegreymon-bm/burst.gif) ·
[Tira de repouso](references/shinegreymon-bm/repouso.png) ·
[Guia técnico](docs/guia.md) · [Direitos e limites](examples/shinegreymon-bm/README.md#autoria-e-direitos)

## Examon em movimento

<p align="center">
  <a href="references/examon/examon.gif"><img src="references/examon/examon.gif" width="48%" alt="Examon caminha, defende, ataca e voa em uma paisagem ao entardecer"></a>
  <a href="references/examon/previa.png"><img src="references/examon/previa.png" width="48%" alt="Folha do Examon com 16 poses em quatro linhas de quatro quadros"></a>
</p>

<div align="center">

**Examon v4.4**　·　16 poses　·　78 × 78 px por quadro　·　15 cores + transparência

[GIF original](references/examon/examon.gif)　·　[Spritesheet PNG](references/examon/examon.png)　·　[Poses individuais](references/examon/poses/)　·　[Atlas JSON](references/examon/atlas.json)

</div>

O GIF mostra como as poses se conectam. Na folha, leia cada linha da esquerda para a direita. O cenário e a grade aparecem só nas prévias. Os PNGs do personagem têm fundo transparente.

| Linha | 1 | 2 | 3 | 4 |
| :--- | :--- | :--- | :--- | :--- |
| Movimento | Repouso A | Repouso B | Passo A | Passo B |
| Combate | Rugido | Investida | Defesa | Dano |
| Cuidados | Mordida | Brincadeira | Alegria | Sono |
| Ações | Salto | Voo | Mira | Disparo |

## Contorno v4.4 em contexto

[![Comparação de contorno em dois fundos de arena](references/examon/compare3.png)](references/examon/compare3.png)

Compare em **1×**, ao lado de sprites da mesma fase, antes de decidir no zoom. A v4.4 revisa a paleta e a tinta de borda conforme o material, mantendo o desenho. Os pixels opacos das 16 poses continuam exatamente nas mesmas posições da v4.3. O papel do preto interno nos detalhes e separações anatômicas deve permanecer. Isso não significa RGB interno idêntico à versão anterior. Metal, vermelho e equipamento não recebem uma tinta única. O callback opcional `outline` do renderizador não muda opacidade.

Na pose de repouso, o validador mediu mediana de borda **65** na v4.4 e **26** no repouso v4.3 preservado. São medidas deste Examon, não uma receita de luminosidade para outras espécies. A [revisão visual](references/revisao.md#examon-v44) explica como interpretar médias, medianas e proporções sem substituir a inspeção dos materiais.

<p align="center">
  <a href="references/examon/arena-teams.jpg"><img src="references/examon/arena-teams.jpg" width="30%" alt="Referência de apresentação dos sprites em arena de equipes"></a>
  <a href="references/examon/arena-raid.jpg"><img src="references/examon/arena-raid.jpg" width="30%" alt="Referência de apresentação do chefe e aliados em raid"></a>
</p>

As arenas mostram a escala e o contraste no simulador do iPhone 13 mini. A [beta 4 do idigipet](https://github.com/eep0x10/i-digipet/releases/tag/v3.0.0-beta.4) inclui essa paleta. Leia o [histórico da v4.3](references/revisao.md#examon-v43-histórico) para acompanhar os ajustes anatômicos.

## Instalar

Você precisa de **Git**, **Node.js 24** e **Python 3.10 ou superior**. No terminal, clone a skill e instale o Pillow em um ambiente local. Se você usa um `CODEX_HOME` personalizado, ajuste o destino para a pasta `skills` dele.

```sh
git clone https://github.com/eep0x10/DWCsprite-skill.git "$HOME/.codex/skills/dwcsprite-skill"
cd "$HOME/.codex/skills/dwcsprite-skill"
```

**Windows · PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
./.venv/Scripts/python.exe -m pip install -r requirements.txt
```

**macOS e Linux**

```sh
python3 -m venv .venv
. .venv/bin/activate
.venv/bin/python -m pip install -r requirements.txt
```

## Usar no Codex

Abra uma nova sessão, anexe uma imagem do personagem e escreva `$dwcsprite-skill`. Se quiser manter a escala de outro sprite, anexe também os dois quadros de repouso dele.

**Criar um personagem**

```text
Use $dwcsprite-skill com a imagem anexa. Faça primeiro as duas poses de repouso
e use o Examon v4.4 como referência de leitura e escala da fase. Preserve a silhueta do rosto
e mantenha as asas atrás do peito. Gere 16 poses, os PNGs transparentes,
o atlas JSON e uma prévia animada. Compare em 1× com sprites da mesma fase
sobre fundos de arena. Revise medianas e cores do contorno por material,
preservando preto interno e máscaras. Não uniformize tudo nem automatize
opacidade. Se a revisão for só de cor, prove as máscaras com --apenas-cor.
Valide os arquivos antes de entregar.
```

**Corrigir apenas algumas poses**

```text
Use $dwcsprite-skill para revisar a defesa e o voo. Na defesa, a asa cobre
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

Abra `estudo/examon.png` para ver a arte na escala original ou `estudo/previa.png` para inspecionar cada pixel. O [desenho do Examon](examples/examon.cjs) gera a folha de **312 × 312 px**. O GIF atual de referência tem uma sequência e um cenário próprios. O renderizador da folha não gera automaticamente essa animação.

| Arquivo gerado | Para que serve |
| --- | --- |
| `examon.png` e `atlas.json` | Folha 4 × 4, nomes, recortes e ponto de apoio de cada pose |
| `poses/` | Um PNG transparente para cada ação |
| `repouso.png` e `dupla.png` | Comparar altura e contato dos pés com o chão |
| `previa.png` e `destaques.png` | Inspecionar a folha inteira e três poses ampliadas |
| `contraste.png` | Conferir o contorno em fundos claro e escuro |

## Exportar GIFs

Com a folha e o atlas de `estudo` prontos, use o Python do ambiente virtual.
Os comandos abaixo criam cinco GIFs em `estudo/gifs` sem redesenhar as poses.

```sh
python scripts/exportar-gif.py estudo animations/repouso.json --saida estudo/gifs
python scripts/exportar-gif.py estudo animations/acoes.json --saida estudo/gifs
```

O primeiro perfil alterna as duas poses de repouso. O segundo gera caminhada,
ataque, defesa e descanso. São ciclos de prévia com fundo sólido. O GIF com
cenário do Examon continua separado. Para trocar poses, tempos ou adaptar nomes
de outro atlas, consulte o [guia de animações](docs/animacoes.md).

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
| Comparar tinta de borda com uma tira de referência | `--contorno modelo.png` |
| Revisão só de cor, preservando alfa por pose | `--base pasta-anterior --apenas-cor` |
| Conteúdo de um ZIP com o estudo na raiz | `--zip estudo.zip` |

### Como detectar uma asa sobre o peito

Um PNG pode ter as dimensões certas e ainda esconder parte do corpo. No Examon, o desenho reserva um mínimo de pixels claros para o peito em três poses. Se outra camada cobrir esses pixels, a geração para e indica a pose.

```js
if (guard || aim || glide) keep('chest', 45, [9, 10, 11])
```

Ao criar seu próprio desenho, use `part()` para ordenar as peças, `P()` para preencher formas, `L()` para linhas, `dot()` para detalhes e `at()` para deslocar um conjunto. Ajuste `keep()` às partes importantes do personagem.

`--contorno` compara a primeira pose da tira e relata média, mediana, proporção escura e tinta dominante. Avisos pedem revisão visual. `--apenas-cor` exige `--base` e compara todas as máscaras alfa, sem certificar sozinho o preto interno. Consulte o [guia técnico](docs/guia.md) para o callback por material.

O validador também detecta recortes incorretos, cores fora da paleta, pixels soltos e quadros idênticos. Silhuetas repetidas geram um aviso. Confira o movimento em tamanho real e ampliado para avaliar a anatomia.

---

**Projeto independente.** Revise o código de desenhos recebidos antes de executá-los. Os scripts funcionam localmente. A integração em um jogo depende da ordem, da duração e da orientação de cada ação.
