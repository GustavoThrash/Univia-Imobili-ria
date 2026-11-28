/* ============================================================
   UNIVIA IMOBILIÁRIA - ARQUIVO DE DADOS
   Para cadastrar um imóvel novo: copie um bloco { ... } abaixo,
   cole logo depois (com vírgula no final) e troque os dados.
   Fotos: crie a pasta fotos/<id-do-imovel>/ e suba as imagens.
   ============================================================ */

window.UNIVIA = {
  whatsapp: "595900000000"   // país + DDD + número, só dígitos
};

window.IMOVEIS = [
  {
    id: "exemplo-studio-centro",            // único, sem espaços
    titulo: "Studio mobiliado perto das faculdades",
    tipo: "Studio",                          // Studio, Apartamento, Quarto, Casa...
    bairro: "Centro",
    preco: 350,                              // US$ por mês
    quartos: 1, banheiros: 1, area: 32,      // área em m²
    mobiliado: true,
    status: "disponivel",                    // "disponivel" ou "alugado"
    descricao: "Studio claro e silencioso, a poucos minutos a pé do comércio e do transporte. Ideal para quem mora sozinho.",
    diferenciais: ["Ar-condicionado", "Wi-Fi incluso", "Portaria 24h", "Lavanderia"],
    fotos: [],                               // ex.: ["fotos/exemplo-studio-centro/1.jpg", "fotos/exemplo-studio-centro/2.jpg"]
    video: "",                               // link do YouTube ou "fotos/<id>/tour.mp4"
    lat: -25.5097, lng: -54.6111             // botão direito no Google Maps > clique nas coordenadas para copiar
  },
  {
    id: "exemplo-apto-area-1",
    titulo: "Apartamento de 2 quartos para dividir",
    tipo: "Apartamento",
    bairro: "Área 1",
    preco: 620,
    quartos: 2, banheiros: 2, area: 68,
    mobiliado: false,
    status: "disponivel",
    descricao: "Dois quartos amplos, sacada e cozinha integrada. Perfeito para dois colegas dividirem o aluguel.",
    diferenciais: ["Sacada", "Garagem", "Segurança"],
    fotos: [],
    video: "",
    lat: -25.5190, lng: -54.6030
  }
];
