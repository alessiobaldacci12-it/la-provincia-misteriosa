// La Provincia Misteriosa — Letterando
// Elenco aggiornato delle 110 province e unità territoriali equivalenti
// (province, città metropolitane, liberi consorzi e circoscrizioni equiparate),
// con la Sardegna nel nuovo assetto: Gallura Nord-Est Sardegna e
// Sulcis Iglesiente al posto di Olbia-Tempio e Carbonia-Iglesias.
// lat/lon sono le coordinate del capoluogo (per le province con più
// capoluoghi, un punto intermedio): servono per distanza, direzione e pin.

const province = [
  // Piemonte
  { nome: "Alessandria", regione: "Piemonte", lat: 44.91, lon: 8.62 },
  { nome: "Asti", regione: "Piemonte", lat: 44.90, lon: 8.21 },
  { nome: "Biella", regione: "Piemonte", lat: 45.56, lon: 8.05 },
  { nome: "Cuneo", regione: "Piemonte", lat: 44.39, lon: 7.55 },
  { nome: "Novara", regione: "Piemonte", lat: 45.45, lon: 8.62 },
  { nome: "Torino", regione: "Piemonte", lat: 45.07, lon: 7.69 },
  { nome: "Verbano-Cusio-Ossola", regione: "Piemonte", lat: 45.92, lon: 8.55, alias: ["Verbano", "Verbania", "Cusio", "Ossola"] },
  { nome: "Vercelli", regione: "Piemonte", lat: 45.32, lon: 8.42 },
  // Valle d'Aosta
  { nome: "Aosta", regione: "Valle d'Aosta", lat: 45.74, lon: 7.32, alias: ["Valle d'Aosta"] },
  // Lombardia
  { nome: "Bergamo", regione: "Lombardia", lat: 45.70, lon: 9.67 },
  { nome: "Brescia", regione: "Lombardia", lat: 45.54, lon: 10.21 },
  { nome: "Como", regione: "Lombardia", lat: 45.81, lon: 9.08 },
  { nome: "Cremona", regione: "Lombardia", lat: 45.13, lon: 10.02 },
  { nome: "Lecco", regione: "Lombardia", lat: 45.86, lon: 9.39 },
  { nome: "Lodi", regione: "Lombardia", lat: 45.31, lon: 9.50 },
  { nome: "Mantova", regione: "Lombardia", lat: 45.16, lon: 10.79 },
  { nome: "Milano", regione: "Lombardia", lat: 45.46, lon: 9.19 },
  { nome: "Monza e della Brianza", regione: "Lombardia", lat: 45.58, lon: 9.27, alias: ["Monza", "Brianza", "Monza e Brianza"] },
  { nome: "Pavia", regione: "Lombardia", lat: 45.18, lon: 9.16 },
  { nome: "Sondrio", regione: "Lombardia", lat: 46.17, lon: 9.87 },
  { nome: "Varese", regione: "Lombardia", lat: 45.82, lon: 8.83 },
  // Trentino-Alto Adige
  { nome: "Bolzano", regione: "Trentino-Alto Adige", lat: 46.50, lon: 11.35, alias: ["Alto Adige"] },
  { nome: "Trento", regione: "Trentino-Alto Adige", lat: 46.07, lon: 11.12, alias: ["Trentino"] },
  // Veneto
  { nome: "Belluno", regione: "Veneto", lat: 46.14, lon: 12.22 },
  { nome: "Padova", regione: "Veneto", lat: 45.41, lon: 11.88 },
  { nome: "Rovigo", regione: "Veneto", lat: 45.07, lon: 11.79 },
  { nome: "Treviso", regione: "Veneto", lat: 45.67, lon: 12.24 },
  { nome: "Venezia", regione: "Veneto", lat: 45.44, lon: 12.34 },
  { nome: "Verona", regione: "Veneto", lat: 45.44, lon: 10.99 },
  { nome: "Vicenza", regione: "Veneto", lat: 45.55, lon: 11.54 },
  // Friuli-Venezia Giulia
  { nome: "Gorizia", regione: "Friuli-Venezia Giulia", lat: 45.94, lon: 13.62 },
  { nome: "Pordenone", regione: "Friuli-Venezia Giulia", lat: 45.96, lon: 12.66 },
  { nome: "Trieste", regione: "Friuli-Venezia Giulia", lat: 45.65, lon: 13.77 },
  { nome: "Udine", regione: "Friuli-Venezia Giulia", lat: 46.07, lon: 13.23 },
  // Liguria
  { nome: "Genova", regione: "Liguria", lat: 44.41, lon: 8.93 },
  { nome: "Imperia", regione: "Liguria", lat: 43.89, lon: 8.03 },
  { nome: "La Spezia", regione: "Liguria", lat: 44.11, lon: 9.82, alias: ["Spezia"] },
  { nome: "Savona", regione: "Liguria", lat: 44.31, lon: 8.48 },
  // Emilia-Romagna
  { nome: "Bologna", regione: "Emilia-Romagna", lat: 44.49, lon: 11.34 },
  { nome: "Ferrara", regione: "Emilia-Romagna", lat: 44.84, lon: 11.62 },
  { nome: "Forlì-Cesena", regione: "Emilia-Romagna", lat: 44.18, lon: 12.14, alias: ["Forlì", "Cesena", "Forli-Cesena"] },
  { nome: "Modena", regione: "Emilia-Romagna", lat: 44.65, lon: 10.93 },
  { nome: "Parma", regione: "Emilia-Romagna", lat: 44.80, lon: 10.33 },
  { nome: "Piacenza", regione: "Emilia-Romagna", lat: 45.05, lon: 9.70 },
  { nome: "Ravenna", regione: "Emilia-Romagna", lat: 44.42, lon: 12.20 },
  { nome: "Reggio Emilia", regione: "Emilia-Romagna", lat: 44.70, lon: 10.63, alias: ["Reggio nell'Emilia"] },
  { nome: "Rimini", regione: "Emilia-Romagna", lat: 44.06, lon: 12.57 },
  // Toscana
  { nome: "Arezzo", regione: "Toscana", lat: 43.46, lon: 11.88 },
  { nome: "Firenze", regione: "Toscana", lat: 43.77, lon: 11.25 },
  { nome: "Grosseto", regione: "Toscana", lat: 42.76, lon: 11.11 },
  { nome: "Livorno", regione: "Toscana", lat: 43.55, lon: 10.31 },
  { nome: "Lucca", regione: "Toscana", lat: 43.84, lon: 10.51 },
  { nome: "Massa-Carrara", regione: "Toscana", lat: 44.04, lon: 10.14, alias: ["Massa", "Carrara"] },
  { nome: "Pisa", regione: "Toscana", lat: 43.72, lon: 10.40 },
  { nome: "Pistoia", regione: "Toscana", lat: 43.93, lon: 10.92 },
  { nome: "Prato", regione: "Toscana", lat: 43.88, lon: 11.10 },
  { nome: "Siena", regione: "Toscana", lat: 43.32, lon: 11.33 },
  // Umbria
  { nome: "Perugia", regione: "Umbria", lat: 43.11, lon: 12.39 },
  { nome: "Terni", regione: "Umbria", lat: 42.56, lon: 12.64 },
  // Marche
  { nome: "Ancona", regione: "Marche", lat: 43.62, lon: 13.52 },
  { nome: "Ascoli Piceno", regione: "Marche", lat: 42.85, lon: 13.57, alias: ["Ascoli"] },
  { nome: "Fermo", regione: "Marche", lat: 43.16, lon: 13.72 },
  { nome: "Macerata", regione: "Marche", lat: 43.30, lon: 13.45 },
  { nome: "Pesaro e Urbino", regione: "Marche", lat: 43.91, lon: 12.91, alias: ["Pesaro", "Urbino"] },
  // Lazio
  { nome: "Frosinone", regione: "Lazio", lat: 41.64, lon: 13.35 },
  { nome: "Latina", regione: "Lazio", lat: 41.47, lon: 12.90 },
  { nome: "Rieti", regione: "Lazio", lat: 42.40, lon: 12.86 },
  { nome: "Roma", regione: "Lazio", lat: 41.90, lon: 12.50 },
  { nome: "Viterbo", regione: "Lazio", lat: 42.42, lon: 12.11 },
  // Abruzzo
  { nome: "Chieti", regione: "Abruzzo", lat: 42.35, lon: 14.17 },
  { nome: "L'Aquila", regione: "Abruzzo", lat: 42.35, lon: 13.40, alias: ["Aquila"] },
  { nome: "Pescara", regione: "Abruzzo", lat: 42.46, lon: 14.21 },
  { nome: "Teramo", regione: "Abruzzo", lat: 42.66, lon: 13.70 },
  // Molise
  { nome: "Campobasso", regione: "Molise", lat: 41.56, lon: 14.66 },
  { nome: "Isernia", regione: "Molise", lat: 41.59, lon: 14.23 },
  // Campania
  { nome: "Avellino", regione: "Campania", lat: 40.91, lon: 14.79 },
  { nome: "Benevento", regione: "Campania", lat: 41.13, lon: 14.78 },
  { nome: "Caserta", regione: "Campania", lat: 41.07, lon: 14.33 },
  { nome: "Napoli", regione: "Campania", lat: 40.85, lon: 14.27 },
  { nome: "Salerno", regione: "Campania", lat: 40.68, lon: 14.77 },
  // Puglia
  { nome: "Bari", regione: "Puglia", lat: 41.12, lon: 16.87 },
  { nome: "Barletta-Andria-Trani", regione: "Puglia", lat: 41.23, lon: 16.28, alias: ["Barletta", "Andria", "Trani"] },
  { nome: "Brindisi", regione: "Puglia", lat: 40.63, lon: 17.94 },
  { nome: "Foggia", regione: "Puglia", lat: 41.46, lon: 15.54 },
  { nome: "Lecce", regione: "Puglia", lat: 40.35, lon: 18.17 },
  { nome: "Taranto", regione: "Puglia", lat: 40.47, lon: 17.24 },
  // Basilicata
  { nome: "Matera", regione: "Basilicata", lat: 40.67, lon: 16.60 },
  { nome: "Potenza", regione: "Basilicata", lat: 40.64, lon: 15.81 },
  // Calabria
  { nome: "Catanzaro", regione: "Calabria", lat: 38.91, lon: 16.59 },
  { nome: "Cosenza", regione: "Calabria", lat: 39.30, lon: 16.25 },
  { nome: "Crotone", regione: "Calabria", lat: 39.08, lon: 17.12 },
  { nome: "Reggio Calabria", regione: "Calabria", lat: 38.11, lon: 15.65, alias: ["Reggio di Calabria"] },
  { nome: "Vibo Valentia", regione: "Calabria", lat: 38.68, lon: 16.10, alias: ["Vibo"] },
  // Sicilia
  { nome: "Agrigento", regione: "Sicilia", lat: 37.31, lon: 13.58 },
  { nome: "Caltanissetta", regione: "Sicilia", lat: 37.49, lon: 14.06 },
  { nome: "Catania", regione: "Sicilia", lat: 37.51, lon: 15.09 },
  { nome: "Enna", regione: "Sicilia", lat: 37.57, lon: 14.28 },
  { nome: "Messina", regione: "Sicilia", lat: 38.19, lon: 15.55 },
  { nome: "Palermo", regione: "Sicilia", lat: 38.12, lon: 13.36 },
  { nome: "Ragusa", regione: "Sicilia", lat: 36.93, lon: 14.73 },
  { nome: "Siracusa", regione: "Sicilia", lat: 37.07, lon: 15.29 },
  { nome: "Trapani", regione: "Sicilia", lat: 38.02, lon: 12.51 },
  // Sardegna
  { nome: "Cagliari", regione: "Sardegna", lat: 39.22, lon: 9.11 },
  { nome: "Gallura Nord-Est Sardegna", regione: "Sardegna", lat: 40.92, lon: 9.50, alias: ["Gallura", "Olbia", "Olbia-Tempio", "Tempio Pausania"] },
  { nome: "Medio Campidano", regione: "Sardegna", lat: 39.51, lon: 8.82, alias: ["Sanluri", "Villacidro"] },
  { nome: "Nuoro", regione: "Sardegna", lat: 40.32, lon: 9.33 },
  { nome: "Ogliastra", regione: "Sardegna", lat: 39.90, lon: 9.60, alias: ["Lanusei", "Tortolì"] },
  { nome: "Oristano", regione: "Sardegna", lat: 39.90, lon: 8.59 },
  { nome: "Sassari", regione: "Sardegna", lat: 40.73, lon: 8.56 },
  { nome: "Sulcis Iglesiente", regione: "Sardegna", lat: 39.24, lon: 8.53, alias: ["Sulcis", "Carbonia", "Iglesias", "Carbonia-Iglesias"] }
];

if (typeof window !== "undefined") {
  window.provinceList = province;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = province;
}