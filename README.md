<div align="center">

<img src="docs/banner.png" alt="DWC Sprite — Faísca desenha sua própria pixel art em uma mesa digitalizadora" width="440">

# DWC Sprite

**Crie uma folha de 16 poses em pixel art e confira se cada detalhe continua visível.**

[![Codex](https://img.shields.io/badge/Codex-skill-155e75?style=flat-square)](SKILL.md)
[![Node.js](https://img.shields.io/badge/Node.js-24-31794f?style=flat-square)](assets/grade.cjs)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square)](scripts/validar.py)
[![Pillow](https://img.shields.io/badge/Pillow-9.1%2B-7044aa?style=flat-square)](requirements.txt)

[Instalar](#instalar) · [Testar com o Faísca](#testar-com-o-faísca) · [Criar sua arte](#criar-sua-arte) · [Guia técnico](docs/guia.md)

</div>

A skill `$dwc-sprite` orienta o Codex a desenhar personagens na escala final, com paleta limitada e uma camada para cada parte do corpo. O processo nasceu de estudos para o idigipet inspirados na estética de *Digimon World Championship*.

## Examon em movimento

[![Examon em repouso, caminhada, combate, alimentação, salto e voo](references/examon/examon.gif)](references/examon/examon.gif)

**Estudo aprovado v4.3** · 16 poses · 15 cores · 78 × 78 px por pose. O GIF amplia os pixels em 5× e encadeia as ações em um ciclo de 22,56 segundos.

[Ver as 16 poses ampliadas](references/examon/previa.png) · [PNG original](references/examon/examon.png) · [Atlas JSON](references/examon/atlas.json) · [Comparar as correções](references/revisao.md#examon-v43)

Observe o peito quando a asa desce e o ombro quando o personagem levanta voo. Compare esses momentos com a folha estática para distinguir problemas no desenho de deslocamentos entre quadros.

## Como funciona

Uma asa pode cobrir o rosto mesmo quando o PNG está perfeito. Com `keep()`, você define quanto de uma peça precisa continuar visível depois de desenhar todas as camadas. Se a peça desaparecer, o gerador informa a pose e interrompe a exportação.

<div align="center">

<img src="docs/contraste.png" width="576" alt="Seis poses do robô Faísca sobre fundos claro e escuro, para conferir o contorno">

*Faísca, personagem original do exemplo. A prévia acima é produzida pelo gerador.*

</div>

## Instalar

Com Git, use o comando abaixo em um terminal. Se você personalizou `CODEX_HOME`, use a pasta `skills` desse diretório como destino.

```sh
git clone https://github.com/eep0x10/dwc-sprite.git "$HOME/.codex/skills/dwc-sprite"
cd "$HOME/.codex/skills/dwc-sprite"
```

Abra uma nova sessão do Codex e mencione `$dwc-sprite`. Anexe a referência do personagem e, se tiver, uma tira de repouso para orientar a escala.

> Use $dwc-sprite para desenhar meu personagem com a referência anexa. Comece pelas duas poses de repouso. Preserve o visor e a antena em todas as ações. Gere a folha, confira o contraste e entregue os PNGs e o atlas.

## Testar com o Faísca

Use Node.js 24 e Python 3.10 ou superior. Na pasta da skill, prepare o ambiente e execute o exemplo sem precisar de imagens externas. Os comandos criam a pasta `estudo`. Use um nome novo se ela já existir.

**PowerShell**

```powershell
python -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements.txt
node scripts/iniciar.cjs estudo
Copy-Item examples/faisca.cjs estudo/design.cjs
node estudo/grade.cjs
./.venv/Scripts/python.exe scripts/validar.py estudo
```

<details>
<summary>macOS e Linux</summary>

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
node scripts/iniciar.cjs estudo
cp examples/faisca.cjs estudo/design.cjs
node estudo/grade.cjs
.venv/bin/python scripts/validar.py estudo
```

</details>

A validação deve imprimir `OK faisca.png`, com 16 poses e 9 cores visíveis. Abra `estudo/previa.png` para inspecionar os quadros ampliados e `estudo/faisca.png` para ver o desenho em tamanho real.

## Criar sua arte

1. Execute `node scripts/iniciar.cjs meu-pet`. A pasta recebe um renderizador e um esboço de torso.
2. Substitua o esboço em `meu-pet/design.cjs` pelas poses do seu personagem. O [código do Faísca](examples/faisca.cjs) mostra como montar camadas, desenhar contornos e proteger os olhos.
3. Execute `node meu-pet/grade.cjs` e valide a nova pasta com o Python do ambiente acima. Compare a escala e as articulações com o [roteiro visual](references/revisao.md).

| Saída | O que conferir |
| --- | --- |
| Folha PNG e `atlas.json` | Grade 4 × 4, recortes e âncora inferior |
| `poses/` e `repouso.png` | Quadros separados e apoio dos pés |
| `previa.png` e `dupla.png` | Silhuetas, junções e detalhes ampliados |
| `destaques.png` e `contraste.png` | Poses principais e leitura em fundos claro e escuro |

## Documentação e limites

- [Guia técnico](docs/guia.md) · API de desenho, revisão entre versões, testes, privacidade e contribuição.
- [Instruções da skill](SKILL.md) · fluxo usado pelo Codex.
- [Revisão artística](references/revisao.md) · escala do personagem, sobreposições e integração com o idigipet.

O gerador executa a geometria definida em JavaScript. A folha de estudo precisa de sequenciamento e duração dos quadros para virar uma animação no jogo. A validação técnica ainda exige uma revisão visual da anatomia.

Projeto independente. Os arquivos de arte do jogo e as referências pessoais ficam fora deste repositório.
