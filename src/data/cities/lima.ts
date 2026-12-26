import { defineCityPack } from "../schema";

export default defineCityPack({
  schemaVersion: 1,
  id: "lima",
  code: "LIM",
  name: "Lima",
  country: "PE",
  currency: { code: "PEN", symbol: "S/", locale: "es-PE" },
  center: [-77.015, -12.096],
  defaultZoom: 11.8,
  bounds: [
    [-77.2, -12.3],
    [-76.8, -11.9],
  ],
  verifiedAt: "2026-12-26",
  detourFactor: 1.35,
  speedKmh: { car: 22, transit: 15 },
  defaultOriginId: "parque-kennedy",
  origins: [
    {
      id: "campo-de-marte",
      label: "Campo de Marte",
      district: "Jesús María",
      lat: -12.068118,
      lon: -77.041894,
    },
    {
      id: "el-olivar",
      label: "Parque El Olivar",
      district: "San Isidro",
      lat: -12.101203,
      lon: -77.034758,
    },
    {
      id: "parque-kennedy",
      label: "Parque Kennedy",
      district: "Miraflores",
      lat: -12.121781,
      lon: -77.030422,
    },
    {
      id: "parque-felicidad",
      label: "Parque de la Felicidad",
      district: "San Borja",
      lat: -12.101501,
      lon: -76.988984,
    },
    {
      id: "jockey-plaza",
      label: "Jockey Plaza",
      district: "Surco",
      lat: -12.086204,
      lon: -76.975382,
    },
    {
      id: "parque-media-luna",
      label: "Plaza San Miguel",
      district: "San Miguel",
      lat: -12.07694,
      lon: -77.082718,
    },
    {
      id: "ovalo-la-fontana",
      label: "Óvalo La Fontana",
      district: "La Molina",
      lat: -12.073895,
      lon: -76.955556,
    },
  ],
  zones: [
    {
      id: "centro",
      name: "Centro y Jesús María",
      lat: -12.08,
      lon: -77.035,
      zoomTarget: 13.2,
      heroPerfumeId: "purple-melancholia",
    },
    {
      id: "miraflores",
      name: "Miraflores y San Isidro",
      lat: -12.121,
      lon: -77.03,
      zoomTarget: 13.8,
      heroPerfumeId: "delina",
    },
    {
      id: "sanborja",
      name: "San Borja y San Luis",
      lat: -12.095,
      lon: -77,
      zoomTarget: 13.6,
      heroPerfumeId: "la-bomba-intensa",
    },
    {
      id: "este",
      name: "Surco y La Molina",
      lat: -12.08,
      lon: -76.96,
      zoomTarget: 13.2,
      heroPerfumeId: "poison-girl",
    },
  ],
  stores: [
    {
      id: "salaverry",
      name: "Real Plaza Salaverry",
      shortName: "Salaverry",
      chain: "Sentua · Ripley · Falabella",
      category: "hub",
      zoneId: "centro",
      district: "Jesús María",
      address: "Av. General Felipe Salaverry 2370, Jesús María",
      lat: -12.089885,
      lon: -77.052716,
      pinOffset: [-24, -4],
      hours: "Lun a dom 10:00 a 22:00",
      contact: { web: "https://www.sentua.com/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 375,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 413,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 60,
              amount: 429,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 359,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 416,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 369,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 447,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "coco-mademoiselle",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "chance-tendre",
          availability: "consultar",
          tester: false,
          prices: [],
          note: "El EDT arranca en S/ 299 en la boutique oficial; confirmar tamaño y stock.",
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 460,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "ysl-libre-intense",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "ysl-black-opium",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "prada-paradoxe",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "bleu-de-chanel-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "dior-sauvage-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "acqua-di-gio-parfum",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "san-isidro",
      name: "Ripley y Falabella San Isidro",
      shortName: "San Isidro",
      chain: "Ripley · Falabella",
      category: "hub",
      zoneId: "centro",
      district: "San Isidro",
      address:
        "Calle Las Begonias 545 y Av. Paseo de la República 3220, San Isidro",
      lat: -12.09494,
      lon: -77.02523,
      pinOffset: [10, 14],
      hours: "Dom a jue 11:00 a 21:30 · vie y sáb 11:00 a 22:00",
      contact: { web: "https://simple.ripley.com.pe/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 375,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 654,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 413,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 60,
              amount: 429,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 416,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 369,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 447,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "coco-mademoiselle",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "chance-tendre",
          availability: "consultar",
          tester: false,
          prices: [],
          note: "El EDT arranca en S/ 299 en la boutique oficial; confirmar tamaño y stock.",
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 460,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "ysl-libre-intense",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "ysl-black-opium",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "prada-paradoxe",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "bleu-de-chanel-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "dior-sauvage-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "casa-flores",
      name: "Casa Flores Showroom Nicho",
      shortName: "Casa Flores",
      category: "nicho",
      zoneId: "miraflores",
      district: "Miraflores",
      address:
        "Showroom en Miraflores, zona Parque Kennedy (dirección al reservar)",
      lat: -12.1194,
      lon: -77.0365,
      pinOffset: [-88, 6],
      hours: "Lun a dom 10:00 a 22:00 con reserva previa",
      contact: { web: "https://casaflores.pe/" },
      offers: [
        {
          perfumeId: "delina",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 75,
              amount: 1700,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 5,
              amount: 170,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 10,
              amount: 300,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "oriana",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 75,
              amount: 1700,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 5,
              amount: 170,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 10,
              amount: 300,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "nishane-ani",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 1400,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 5,
              amount: 90,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 10,
              amount: 160,
              source: {
                kind: "web-oficial",
                url: "https://casaflores.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "baccarat-rouge-540",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "santal-33",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "byredo-gypsy-water",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "tom-ford-oud-wood",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "diptyque-philosykos",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "creed-aventus",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "decants-victoria",
      name: "Decants de Perfumes Showroom",
      shortName: "Decants",
      category: "nicho",
      zoneId: "centro",
      district: "La Victoria",
      address: "Showroom con atención los sábados en La Victoria",
      lat: -12.07055,
      lon: -77.01438,
      pinOffset: [16, -18],
      hours: "Sábados 11:30 a 17:00",
      contact: { web: "https://decantsdeperfumes.com/" },
      offers: [
        {
          perfumeId: "by-the-fireplace",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 5,
              amount: 55,
              source: {
                kind: "web-oficial",
                url: "https://decantsdeperfumes.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 10,
              amount: 100,
              source: {
                kind: "web-oficial",
                url: "https://decantsdeperfumes.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "delina",
          availability: "consultar",
          tester: false,
          prices: [
            {
              sizeMl: 5,
              amount: 65,
              source: {
                kind: "web-oficial",
                url: "https://decantsdeperfumes.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
          note: "El precio desde aplica a decant de 5 ml; el tamaño final se confirma en el showroom.",
        },
        {
          perfumeId: "nishane-ani",
          availability: "consultar",
          tester: false,
          prices: [],
          note: "Decants desde S/ 40; confirmar tamaño y disponibilidad del extrait.",
        },
        {
          perfumeId: "purple-melancholia",
          availability: "consultar",
          tester: false,
          prices: [
            {
              sizeMl: 5,
              amount: 35,
              source: {
                kind: "web-oficial",
                url: "https://decantsdeperfumes.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
      ],
    },
    {
      id: "la-rambla",
      name: "C.C. La Rambla San Borja",
      shortName: "La Rambla",
      chain: "Sentua · Ripley",
      category: "diseñador",
      zoneId: "sanborja",
      district: "San Borja",
      address: "Av. Javier Prado Este 2050, C.C. La Rambla, San Borja",
      lat: -12.089366,
      lon: -77.004806,
      pinOffset: [4, -14],
      hours: "Lun a dom 10:00 a 22:00",
      contact: { web: "https://www.sentua.com/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 375,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 413,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 359,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 416,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 369,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 447,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 460,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "ysl-libre-intense",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "prada-paradoxe",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "acqua-di-gio-parfum",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "sentua-alcazar",
      name: "Sentua Óvalo Gutiérrez",
      shortName: "Óvalo Gutiérrez",
      chain: "Sentua",
      category: "diseñador",
      zoneId: "miraflores",
      district: "Miraflores",
      address: "Av. Santa Cruz 814, C.C. Alcázar, Miraflores",
      lat: -12.110587,
      lon: -77.037463,
      pinOffset: [-34, -14],
      hours: "Lun a dom 10:00 a 21:00",
      contact: { web: "https://www.sentua.com/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 459,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 449,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 489,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 629,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 459,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 559,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
      ],
    },
    {
      id: "san-miguel",
      name: "Plaza San Miguel",
      shortName: "San Miguel",
      chain: "Beauty Pacific · Sentua · Ripley · Falabella",
      category: "hub",
      zoneId: "centro",
      district: "San Miguel",
      address: "Av. La Marina 2000, C.C. Plaza San Miguel, San Miguel",
      lat: -12.07694,
      lon: -77.082718,
      pinOffset: [-56, 4],
      hours: "Lun a dom 10:00 a 22:00",
      contact: { web: "https://www.beautypacific.com/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 375,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 413,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 60,
              amount: 429,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 359,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 416,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 369,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 447,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 460,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "dahab",
          availability: "alternativa",
          substitute: { label: "Xerjoff Erba Pura" },
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 999,
              source: {
                kind: "web-oficial",
                url: "https://www.beautypacific.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
          note: "Kajal Dahab no tiene stock retail en Lima; este es su primo olfativo más cercano en tienda.",
        },
        {
          perfumeId: "dior-sauvage-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "bleu-de-chanel-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "miraflores-kennedy",
      name: "Sentua Caracol y Falabella Miraflores",
      shortName: "Kennedy",
      chain: "Sentua · Falabella",
      category: "diseñador",
      zoneId: "miraflores",
      district: "Miraflores",
      address: "Av. José Larco 101 y Av. Arequipa 5280, Miraflores",
      lat: -12.11912,
      lon: -77.02896,
      pinOffset: [68, 0],
      hours:
        "Sentua lun a sáb 10:00 a 21:00 · Falabella lun a dom 11:00 a 21:30",
      contact: { web: "https://www.falabella.com.pe/" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 654,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 459,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 449,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 489,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 629,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 459,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 559,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "coco-mademoiselle",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "chance-tendre",
          availability: "consultar",
          tester: false,
          prices: [],
          note: "El EDT arranca en S/ 299 en la boutique oficial; confirmar tamaño y stock.",
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 575,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "prada-paradoxe",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "bleu-de-chanel-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "acqua-di-gio-parfum",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "wood-sage-sea-salt",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "fragancias-doradas-mf",
      name: "Fragancias Doradas Miraflores",
      shortName: "F. Doradas MF",
      category: "boutique",
      zoneId: "miraflores",
      district: "Miraflores",
      address: "Av. 28 de Julio 462, Int. 104, Miraflores",
      lat: -12.12688,
      lon: -77.030013,
      pinOffset: [74, 24],
      hours: "Mar a sáb 11:30 a 20:00 · dom 12:00 a 19:30",
      contact: { web: "https://fraganciasdoradas.com/" },
      offers: [
        {
          perfumeId: "la-nuit-tresor",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "poison-girl",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "good-girl",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "burberry-her",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "perfect",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "la-bomba",
          availability: "consultar",
          tester: true,
          prices: [],
        },
      ],
    },
    {
      id: "fragancias-doradas-sb",
      name: "Fragancias Doradas San Borja",
      shortName: "F. Doradas SB",
      category: "boutique",
      zoneId: "sanborja",
      district: "San Borja",
      address: "Av. San Luis 2678, San Borja",
      lat: -12.102716,
      lon: -76.994561,
      pinOffset: [22, 18],
      hours: "Lun a sáb 11:00 a 20:00 · dom 11:00 a 18:00",
      contact: { web: "https://fraganciasdoradas.com/" },
      offers: [
        {
          perfumeId: "la-nuit-tresor",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "poison-girl",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "good-girl",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "burberry-her",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "perfect",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "consultar",
          tester: true,
          prices: [],
        },
        {
          perfumeId: "la-bomba",
          availability: "consultar",
          tester: true,
          prices: [],
        },
      ],
    },
    {
      id: "beauty-pacific-marriott",
      name: "Beauty Pacific Boutique JW Marriott",
      shortName: "Beauty Pacific",
      category: "nicho",
      zoneId: "miraflores",
      district: "Miraflores",
      address: "Av. José Larco 1345, Tienda 3, Hotel JW Marriott, Miraflores",
      lat: -12.131717,
      lon: -77.029456,
      pinOffset: [-42, 42],
      hours: "Lun a vie 10:00 a 21:00 · sáb y dom 10:00 a 21:00",
      contact: { web: "https://www.beautypacific.com/" },
      offers: [
        {
          perfumeId: "dahab",
          availability: "alternativa",
          substitute: { label: "Xerjoff Erba Pura" },
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 999,
              source: {
                kind: "web-oficial",
                url: "https://www.beautypacific.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
          note: "Kajal Dahab no tiene stock retail en Lima; este es su primo olfativo más cercano en tienda.",
        },
        {
          perfumeId: "baccarat-rouge-540",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "wood-sage-sea-salt",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "diptyque-philosykos",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "jockey-plaza",
      name: "Jockey Plaza",
      shortName: "Jockey Plaza",
      chain: "Sentua · Dior · Chanel · Ripley · Falabella",
      category: "hub",
      zoneId: "este",
      district: "Santiago de Surco",
      address: "Av. Javier Prado Este 4200, C.C. Jockey Plaza, Surco",
      lat: -12.08565,
      lon: -76.9762,
      pinOffset: [24, -6],
      hours: "Lun a dom 10:00 a 21:30",
      contact: { web: "https://www.sentua.com/tienda-jockey-plaza" },
      offers: [
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-nuit-tresor",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 375,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.sentua.com/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "good-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 413,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 479,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "jimmy-choo",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 60,
              amount: 429,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 359,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 463,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "burberry-her",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 416,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "perfect",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 369,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 447,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "coco-mademoiselle",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://www.chanel.com/pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "chance-tendre",
          availability: "consultar",
          tester: false,
          prices: [],
          note: "El EDT arranca en S/ 299 en la boutique oficial; confirmar tamaño y stock.",
        },
        {
          perfumeId: "light-blue",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 450,
              source: {
                kind: "web-oficial",
                url: "https://www.falabella.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 460,
              source: {
                kind: "web-oficial",
                url: "https://simple.ripley.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "ysl-libre-intense",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "ysl-black-opium",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "prada-paradoxe",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "bleu-de-chanel-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "dior-sauvage-edp",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "acqua-di-gio-parfum",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "wood-sage-sea-salt",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
    {
      id: "maison-niche",
      name: "Maison Niche Parque La Molina",
      shortName: "Maison Niche",
      chain: "Maison Niche · Sentua",
      category: "nicho",
      zoneId: "este",
      district: "La Molina",
      address: "C.C. Parque La Molina, Av. La Universidad 2448, La Molina",
      lat: -12.075853,
      lon: -76.935843,
      pinOffset: [-36, 0],
      hours: "Lun a dom 10:00 a 21:00",
      contact: { web: "https://maisonniche.com.pe/" },
      offers: [
        {
          perfumeId: "delina",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 75,
              amount: 1719,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "oriana",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 75,
              amount: 1719,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "purple-melancholia",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 100,
              amount: 639,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 469,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 599,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "la-bomba-intensa",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 509,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 80,
              amount: 649,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "mon-guerlain",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 523,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "poison-girl",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 100,
              amount: 699,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "elie-saab",
          availability: "confirmado",
          tester: false,
          prices: [
            {
              sizeMl: 50,
              amount: 449,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
            {
              sizeMl: 90,
              amount: 579,
              source: {
                kind: "web-oficial",
                url: "https://maisonniche.com.pe/",
                checkedAt: "2026-12-25",
              },
            },
          ],
        },
        {
          perfumeId: "baccarat-rouge-540",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "santal-33",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "creed-aventus",
          availability: "consultar",
          tester: false,
          prices: [],
        },
        {
          perfumeId: "byredo-gypsy-water",
          availability: "consultar",
          tester: false,
          prices: [],
        },
      ],
    },
  ],
});
