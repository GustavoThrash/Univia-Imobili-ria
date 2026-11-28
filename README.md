# UNIVIA Imobiliária — catálogo de imóveis

Site estático em HTML, CSS e JavaScript, preparado para publicação no **GitHub Pages**. Não precisa de servidor, banco de dados, Node.js ou instalação. O projeto funciona em hospedagem estática e também pode ser aberto localmente.

## Identidade e experiência visual

- Identidade visual alinhada à logo oficial da UNIVIA: azul-marinho, azul-celeste, branco e cinza.
- Layout responsivo com foco em uma boa experiência no celular.
- Cabeçalho fixo com navegação simplificada e menu móvel.
- Hero institucional, apresentação dos serviços, etapas do atendimento, seção sobre a UNIVIA e chamada para contato.
- Sistema de motion design com flutuação acentuada da marca, halos animados, órbitas, brilho, microinterações e efeitos de hover.
- Cadastro real do apartamento no Edifício GM, bairro Boquerón 2, com seis fotos locais, preço em guaranis e link para o Google Maps.
- Catálogo em cartões com foto de capa, preço, localização, características e disponibilidade.
- Detalhes do imóvel em janela própria, galeria com miniaturas, navegação por setas/teclado e vídeo.
- Busca por palavras e filtros por bairro, tipo, preço e quantidade de quartos.
- Ordenação por destaque, menor preço, maior preço ou atualização mais recente.
- Compartilhamento de link direto para cada imóvel.
- Contato pelo WhatsApp com mensagem que identifica o imóvel selecionado.

## 1. WhatsApp de atendimento

O WhatsApp de atendimento já está configurado para **+55 33 99153-5357**. Os botões de contato, o botão flutuante e os botões de interesse em cada imóvel abrem uma conversa direta com esse número. Nos imóveis, a mensagem pronta inclui o código e o título do imóvel escolhido.

O número fica no campo `whatsapp` do arquivo `dados/imoveis.js`, no formato internacional e somente com números:

```js
whatsapp: "5533991535357"
```

Para trocar o número futuramente, edite esse campo sem `+`, espaços ou traços e publique a alteração no GitHub.

## 2. Cadastre um imóvel

Edite o arquivo `dados/imoveis.js`. Copie um dos objetos de exemplo e substitua os dados. O catálogo já contém o apartamento real no Edifício GM, bairro Boquerón 2. O cadastro fictício de demonstração permanece no arquivo, mas está oculto com `publicado: false`.

Para publicar o imóvel depois de preencher os dados reais, altere:

```js
publicado: true
```

Exemplo de estrutura de cadastro:

```js
{
  id: "studio-centro-01",              // identificador único, sem espaços
  publicado: true,
  titulo: "Studio mobiliado no Centro",
  tipo: "Studio",                      // Studio, Apartamento, Quarto, Casa...
  bairro: "Centro",
  preco: 350,
  moeda: "USD",                        // USD ou PYG
  periodo: "mês",
  quartos: 0,                           // 0 = studio
  banheiros: 1,
  area: 32,
  mobiliado: true,                     // true, false ou omita se não souber
  status: "disponivel",                // disponivel, reservado ou alugado
  descricao: "Descrição real do imóvel...",
  diferenciais: ["Ar-condicionado", "Garagem", "Lavanderia"],
  fotos: [
    "fotos/studio-centro-01/1.jpg",
    "fotos/studio-centro-01/2.jpg"
  ],
  video: "",                           // link do YouTube ou caminho para .mp4/.webm
  mapa: "https://maps.app.goo.gl/...", // link do Google Maps (opcional)
  lat: null,                            // latitude real (opcional)
  lng: null,                            // longitude real (opcional)
  atualizadoEm: "2026-11-28",          // formato AAAA-MM-DD
  destaque: true,
  precoReferencia: "Aproximadamente R$ 1.650; câmbio pode variar." // observação opcional
}
```

Cada imóvel precisa ter um `id` diferente. Separe os objetos por vírgulas dentro da lista `window.IMOVEIS = [ ... ]`.

## 3. Adicione as fotos

1. Crie uma pasta em `fotos/` com o mesmo identificador do imóvel. Exemplo: `fotos/studio-centro-01/`.
2. Coloque as imagens nessa pasta, por exemplo `1.jpg`, `2.jpg`, `3.jpg`.
3. Informe os caminhos no campo `fotos`, como no exemplo acima.

Use fotos reais e nítidas, preferencialmente horizontais (16:9 ou 4:3), em JPG ou WebP. As imagens do cadastro `exemplo-studio-centro` são geradas por IA e servem somente como demonstração; não representam um imóvel real. A primeira imagem da lista será a capa do cartão. As imagens seguintes aparecerão na galeria do detalhe.

Se um imóvel ainda não tiver fotos, o site mostra um espaço visual da própria UNIVIA no lugar da imagem.

## 4. Vídeos e localização

- **YouTube:** cole o link do vídeo no campo `video`. O site reconhece links comuns do YouTube e exibe o vídeo nos detalhes do imóvel.
- **Vídeo próprio:** coloque um arquivo `.mp4` ou `.webm` dentro da pasta do imóvel e informe o caminho, por exemplo `fotos/studio-centro-01/tour.mp4`.
- **Mapa:** informe `mapa` com um link curto do Google Maps (`https://maps.app.goo.gl/...`) ou `lat` e `lng` com as coordenadas reais. O site exibirá o botão “Ver localização no mapa”.

## 5. Atualize a disponibilidade

O filtro de preço cria opções separadas por moeda (guaranis e dólares), para não comparar diretamente valores de moedas diferentes. O campo `status` aceita:

- `"disponivel"` — aparece no catálogo normalmente.
- `"reservado"` — aparece quando o visitante marcar a opção para incluir imóveis indisponíveis.
- `"alugado"` — aparece quando o visitante marcar a opção para incluir imóveis indisponíveis.

Para retirar um imóvel do site sem apagar o cadastro, use `publicado: false`.

## 6. Publique no GitHub Pages

1. Descompacte o ZIP e entre na pasta `univia-imobiliaria`.
2. Crie um repositório no GitHub e envie **o conteúdo desta pasta** (não envie apenas o ZIP).
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub publicar e copie o endereço exibido na mesma tela.

Sempre que alterar `dados/imoveis.js`, adicionar fotos ou mudar o site, faça commit/push para o GitHub. O GitHub Pages publica as atualizações automaticamente.

## Administração e limites

Este projeto é um site estático. Para manter a compatibilidade com o GitHub Pages, os cadastros ficam no arquivo `dados/imoveis.js`; não existe painel administrativo com login nem banco de dados. Para adicionar, editar ou remover imóveis, edite esse arquivo e publique as alterações no GitHub. Quando `mobiliado` for omitido, a ficha mostra “Não informado”.

## Estrutura de pastas

```text
univia-imobiliaria/
├── index.html
├── .nojekyll
├── README.md
├── assets/
│   ├── univia-logo.png
│   └── univia-simbolo.png
├── css/
│   └── style.css
├── dados/
│   └── imoveis.js
├── fotos/
│   ├── apartamento-boqueron-2-lago/\n│   │   ├── 1.jpg ... 6.jpg\n│   │   └── LEIA-ME.txt\n│   └── <id-do-imovel>/
└── js/
    └── app.js
```

**Antes de divulgar o link:** confira o preço e as condições do anúncio, teste as seis fotos, o botão do mapa e o WhatsApp pelo endereço do GitHub Pages em um celular.


## Imóvel já cadastrado nesta versão

- **Apartamento compacto próximo ao Lago da República**
- Edifício GM, Rua Ñanduti, bairro Boquerón 2, Ciudad del Este.
- Aluguel: **₲ 1.800.000/mês**.
- Referência informada: aproximadamente **R$ 1.650**, sujeita à variação cambial.
- 1 quarto, cozinha ampla, banheiro e ar-condicionado.
- Água e coleta de lixo incluídas; energia elétrica à parte.
- Garantia equivalente a um aluguel, com possibilidade de dividir em 2 parcelas.
- Taxa imobiliária equivalente a um aluguel, também com possibilidade de dividir em 2 parcelas.
- Seis fotos em `fotos/apartamento-boqueron-2-lago/`.
- Botão de mapa vinculado ao link fornecido no cadastro.

O imóvel de demonstração anterior foi mantido no arquivo, mas está desativado (`publicado: false`) e não aparece aos visitantes.
