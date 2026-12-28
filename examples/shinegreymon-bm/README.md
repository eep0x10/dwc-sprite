# ShineGreymon Burst Mode · v6 aprovada

Segundo estudo da skill. A v4 foi aprovada com revisão restrita à cauda. A v6
mantém postura, pernas, pés, rosto, corpo, asas e animação da v4 e troca a cauda
de fogo por placas prateadas, friso vermelho e chama apenas na ponta.

O exemplo preserva fontes do estudo local fornecido pelo usuário: `design.cjs`,
`modelos.json` e `grade.cjs`. A pasta `base/` contém a v4 de comparação;
`aprovacao.json` registra SHA-256 dos arquivos gerados aprovados em cada versão.
Os dados de `modelos.json` representam as poses locais usadas como base. São
necessários para reproduzir este desenho; não são um novo modelo anatômico
obrigatório para outros personagens. Não foram incluídos arquivos do jogo,
capturas pessoais ou referências externas do usuário.

Da raiz da skill, com Node 24 e Python 3.10+ com Pillow 9.1+ já disponíveis:

```powershell
python scripts/verificar-exemplo-bm.py
node scripts/testar-escopo.cjs
python scripts/testar-gif.py
```

O primeiro comando usa uma pasta temporária, reconstrói as duas versões e a
remove ao terminar. Compara 49 arquivos gerados aos hashes aprovados, incluindo
PNG, atlas, poses e GIFs. Compara também os seis arquivos de referência,
valida cada folha, exige as duas caixas de repouso e verifica escopo e tempo.
Os testes negativos exercitam alterações indevidas de pé, preenchimento,
camada, sobreposição, paleta, poses, lado, pausas, loop e contagem de quadros.

Para gerar uma cópia editável sem sobrescrever a aprovação, crie uma pasta
nova e copie somente os três arquivos de fonte antes de executar o gerador:

```powershell
New-Item -ItemType Directory -Path estudo-bm
Copy-Item examples/shinegreymon-bm/design.cjs,examples/shinegreymon-bm/grade.cjs,examples/shinegreymon-bm/modelos.json estudo-bm
node estudo-bm/grade.cjs
python scripts/validar.py estudo-bm --referencia references/shinegreymon-bm/repouso.png
```

O gerador específico deste exemplo também produz `burst.gif` e `repouso.gif`;
isso não adiciona exportação GIF ao renderizador genérico da skill.

Grade 4 × 4; célula de 78 × 78; orientação à esquerda; âncora (39, 78).
Caixas de repouso: (9, 26, 68, 78) e (10, 28, 68, 78), dimensões 59 × 52 e
58 × 50. O modelo escolhido no estudo foi Imperialdramon FM. A tira de
aprovação reproduz essas caixas, sem redistribuir o sprite original do modelo.
O GIF principal contém 27 quadros, 7580 ms e loop infinito; a respiração contém
dois quadros de 270 ms. A sequência de IDs está preservada no gerador e os
hashes fixam o conteúdo e a ordem do GIF aprovado.

Aprovação visual do usuário e testes de arquivos não comprovam execução no
jogo. Este exemplo é um estudo separado; integração, deslocamento, colisão,
física e apresentação no jogo permanecem sem teste aqui.

## Autoria e direitos

Digimon e seus personagens pertencem aos respectivos titulares. Este material
é um estudo de fã fornecido no trabalho local, sem afiliação oficial. A inclusão
como exemplo não concede licença sobre personagens, referências ou sprites de
terceiros e não altera os direitos dos materiais já existentes. Não há autorização
nova de redistribuição comercial ou publicação externa implícita nesta atualização.
Não foi adicionada uma licença geral ao repositório.
