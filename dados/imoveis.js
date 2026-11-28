/* ============================================================
   UNIVIA IMOBILIÁRIA — CONFIGURAÇÃO E CATÁLOGO

   O imóvel abaixo é FICTÍCIO e serve apenas para demonstrar o site.
   Antes de divulgar o link aos clientes, substitua dados e fotos por
   informações reais ou altere publicado para false.

   Para cadastrar: copie o objeto, altere o id e preencha os campos.
   Fotos: fotos/<id-do-imovel>/1.jpg, 2.jpg etc.
   ============================================================ */

window.UNIVIA = {
  whatsapp: "5533991535357", // +55 33 99153-5357
  cidade: "Ciudad del Este",
  pais: "Paraguai",
  moedaPadrao: "USD"
};

window.IMOVEIS = [
  {
    id: "exemplo-studio-centro",
    publicado: true,
    demonstracao: true,
    titulo: "Studio mobiliado contemporâneo | Exemplo",
    tipo: "Studio",
    bairro: "Centro (exemplo)",
    preco: 350,
    moeda: "USD",
    periodo: "mês",
    quartos: 0,
    banheiros: 1,
    area: 32,
    mobiliado: true,
    status: "disponivel",
    descricao: "ANÚNCIO FICTÍCIO PARA DEMONSTRAÇÃO. Este studio foi criado apenas para mostrar como os imóveis aparecerão no catálogo da UNIVIA. Preço, localização, metragem e características são ilustrativos e não correspondem a uma oferta real.",
    diferenciais: ["Ambiente integrado", "Ar-condicionado", "Mobiliado", "Sacada ilustrativa"],
    fotos: [
      "fotos/exemplo-studio-centro/1.jpg",
      "fotos/exemplo-studio-centro/2.jpg",
      "fotos/exemplo-studio-centro/3.jpg"
    ],
    video: "",
    lat: null,
    lng: null,
    atualizadoEm: "2026-11-28",
    destaque: true
  }
];
