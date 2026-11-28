/* ============================================================
   UNIVIA IMOBILIÁRIA — CONFIGURAÇÃO E CATÁLOGO

   COMO CONFIGURAR:
   1. WhatsApp: informe o número completo com código do país,
      apenas números. Ex.: 595981234567 (sem +, espaços ou traços).
   2. Para publicar um imóvel, altere publicado para true.
   3. Troque os dados de exemplo pelos dados reais e adicione fotos.

   FOTOS:
   Crie uma pasta em fotos/<id-do-imovel>/ e adicione imagens.
   Ex.: fotos/studio-centro/1.jpg
   Depois informe os caminhos no campo fotos: ["fotos/studio-centro/1.jpg"]

   STATUS: "disponivel", "reservado" ou "alugado".
   PERÍODO: normalmente "mês". MOEDA: "USD" ou "PYG".
   ============================================================ */

window.UNIVIA = {
  whatsapp: "5533991535357", // WhatsApp de atendimento da UNIVIA: +55 33 99153-5357
  cidade: "Ciudad del Este",
  pais: "Paraguai",
  moedaPadrao: "USD"
};

window.IMOVEIS = [
  {
    id: "exemplo-studio-centro",
    publicado: false, // Mude para true somente depois de preencher com dados reais
    titulo: "Studio mobiliado perto das faculdades",
    tipo: "Studio",
    bairro: "Centro",
    preco: 350,
    moeda: "USD",
    periodo: "mês",
    quartos: 0,
    banheiros: 1,
    area: 32,
    mobiliado: true,
    status: "disponivel",
    descricao: "Exemplo de cadastro. Substitua esta descrição pelas informações reais do imóvel, incluindo os pontos fortes e a distância dos locais importantes.",
    diferenciais: ["Ar-condicionado", "Wi-Fi incluso", "Portaria 24h", "Lavanderia"],
    fotos: [],
    video: "",
    lat: null,
    lng: null,
    atualizadoEm: "2026-11-28",
    destaque: false
  },
  {
    id: "exemplo-apto-area-1",
    publicado: false, // Mude para true somente depois de preencher com dados reais
    titulo: "Apartamento de 2 quartos para dividir",
    tipo: "Apartamento",
    bairro: "Área 1",
    preco: 620,
    moeda: "USD",
    periodo: "mês",
    quartos: 2,
    banheiros: 2,
    area: 68,
    mobiliado: false,
    status: "disponivel",
    descricao: "Exemplo de cadastro. Atualize os dados, a descrição, o preço e as fotos antes de disponibilizar este imóvel aos clientes.",
    diferenciais: ["Sacada", "Garagem", "Segurança"],
    fotos: [],
    video: "",
    lat: null,
    lng: null,
    atualizadoEm: "2026-11-28",
    destaque: false
  }
];
