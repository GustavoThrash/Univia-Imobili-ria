# Univia Imobiliária

Site estático (HTML + CSS + JS) para publicar no **GitHub Pages**. Sem instalação e sem servidor.

## Publicar
1. Crie um repositório no GitHub e envie todos os arquivos desta pasta.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Em alguns minutos o link do site aparece na mesma tela. Envie esse link aos clientes.

## Cadastrar um imóvel novo
1. Crie a pasta `fotos/<id-do-imovel>/` e suba as fotos (`1.jpg`, `2.jpg`...). Use fotos de até 300 KB para o site abrir rápido.
2. Abra `dados/imoveis.js`, copie um bloco `{ ... }`, cole depois dele (com vírgula) e preencha os dados.
3. Salve (commit). O site atualiza sozinho.

**Latitude e longitude:** no Google Maps, clique com o botão direito no imóvel e clique nos números que aparecem para copiar.

**Vídeos:** o mais prático é subir no YouTube como "não listado" e colar o link em `video`. Também funciona um `.mp4` na pasta do imóvel (limite do GitHub: 100 MB por arquivo).

**Imóvel alugado:** troque `status` para `"alugado"`. Ele vai para o fim da lista, marcado como alugado.

**WhatsApp:** troque o número em `dados/imoveis.js` (`whatsapp`), só dígitos, com código do país (Paraguai: 595).

Os dois imóveis que vêm no arquivo são exemplos. Apague-os depois de cadastrar os seus.
