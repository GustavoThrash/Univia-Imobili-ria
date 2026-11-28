/* ============================================================
   UNIVIA IMOBILIÁRIA — CONFIGURAÇÃO E CATÁLOGO

   Para cadastrar um novo imóvel, copie o objeto do anúncio real,
   altere o id e informe os caminhos das fotos em fotos/<id>/.
   ============================================================ */

window.UNIVIA = {
  whatsapp: "5533991535357",
  cidade: "Ciudad del Este",
  pais: "Paraguai",
  moedaPadrao: "USD"
};

window.IMOVEIS = [
  {
    id: "apartamento-boqueron-2-lago",
    publicado: true,
    demonstracao: false,
    titulo: "Apartamento compacto próximo ao Lago da República",
    tipo: "Apartamento",
    bairro: "Boquerón 2",
    preco: 1800000,
    moeda: "PYG",
    periodo: "mês",
    quartos: 1,
    banheiros: 1,
    status: "disponivel",
    descricao: "Apartamento compacto no Edifício GM, localizado na Rua Ñanduti, no bairro Boquerón 2, em Ciudad del Este. Fica próximo ao Lago da República e atrás do Club Social Acaray, em uma região com acesso conveniente às universidades UCP e UNIDA.\n\nO imóvel conta com 1 quarto, cozinha ampla, banheiro e ar-condicionado.\n\nÁgua e coleta de lixo estão incluídas no aluguel. Energia elétrica é cobrada separadamente.\n\nCondições de locação: garantia no valor de 1 aluguel, com possibilidade de pagamento em 2 parcelas. A taxa imobiliária equivale a 1 aluguel e também pode ser dividida em 2 parcelas.",
    precoReferencia: "Aproximadamente R$ 1.650 • conversão de referência; o valor em reais pode variar conforme o câmbio.",
    diferenciais: [
      "Próximo ao Lago da República",
      "Próximo à UCP e à UNIDA",
      "Cozinha ampla",
      "Ar-condicionado",
      "Água incluída",
      "Coleta de lixo incluída"
    ],
    fotos: [
      "fotos/apartamento-boqueron-2-lago/1.jpg",
      "fotos/apartamento-boqueron-2-lago/2.jpg",
      "fotos/apartamento-boqueron-2-lago/3.jpg",
      "fotos/apartamento-boqueron-2-lago/4.jpg",
      "fotos/apartamento-boqueron-2-lago/5.jpg",
      "fotos/apartamento-boqueron-2-lago/6.jpg"
    ],
    mapa: "https://maps.app.goo.gl/h495UBX9qiGMj7UT8",
    video: "",
    atualizadoEm: "2026-11-28",
    destaque: true
  },
  {
    id: "exemplo-studio-centro",
    publicado: false,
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
    destaque: false
  }
];
