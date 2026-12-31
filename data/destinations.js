/**
 * W Travel Global Group — Configuración global y catálogo de destinos.
 * Edita este archivo para actualizar tarifas, fechas disponibles, teléfonos o enlaces de pago.
 */

export const SITE_URL = "https://wtravelglobalgroup.com";

export const SITE_CONFIG = {
  siteUrl: SITE_URL,
  brand: {
    name: "W Travel Global Group",
    legalName: "W Travel Global Group S.A.S.",
    slogan: "TU PUENTE HACIA EL MUNDO",
    whatsapp: "+573136223071",
    whatsappDisplay: "+57 313 622 3071",
    phones: [
      { label: "Oficina principal · Medellín", number: "+57 601 555 0148", href: "tel:+576015550148" },
      { label: "Atención VIP · Móvil y WhatsApp", number: "+57 313 622 3071", href: "tel:+573136223071" }
    ],
    email: "hola@wtravelglobalgroup.com",
    address: "Medellín, Colombia · Atención virtual y presencial con cita previa",
    hours: "Lunes a sábado, 8:30 a.m. – 6:30 p.m. (COT)"
  },
  payment: {
    // Opciones soportadas en Fase 1: "manual" | "wompi" | "mercadopago" | "stripe"
    provider: "wompi",
    depositPercent: 40,
    // Configura aquí tu Payment Link global (o uno por destino abajo) para activar pago directo
    defaultPaymentLink: "",
    instructions:
      "Puedes separar tu cupo con el 40% de abono o cancelar el 100%. Al configurar tu Payment Link (Wompi, Mercado Pago o Stripe) el botón abrirá la pasarela directamente; mientras tanto, confirmamos tu reserva y enlace de pago por WhatsApp."
  }
};

export const SERVICES = [
  {
    id: "turismo",
    index: "01",
    title: "Turismo Internacional",
    description:
      "Circuitos nacionales e internacionales curados con alojamiento, traslados y experiencias auténticas para parejas, familias y grupos.",
    highlights: ["Paquetes llave en mano", "Grupos y viajes privados", "Asistencia 24/7"]
  },
  {
    id: "migratorios",
    index: "02",
    title: "Servicios Migratorios",
    description:
      "Acompañamiento documental y trámites de visas, permisos de residencia y regularización con rigor jurídico y seguimiento personalizado.",
    highlights: ["Visas y residencias", "Revisión documental", "Seguimiento de expediente"]
  },
  {
    id: "ejecutivos",
    index: "03",
    title: "Viajes Ejecutivos",
    description:
      "Logística de vuelos, hospedaje corporativo, salas de reuniones y traslados puntuales para que cada jornada rinda al máximo.",
    highlights: ["Gestión de agendas", "Tarifas corporativas", "Atención prioritaria"]
  },
  {
    id: "negocios",
    index: "04",
    title: "Negocios sin Fronteras",
    description:
      "Misiones comerciales, ferias internacionales y expansión de mercado: conectamos su empresa con oportunidades en el mundo.",
    highlights: ["Misiones comerciales", "Ferias y congresos", "Networking estratégico"]
  }
];

export const DESTINATIONS = [
  {
    id: "rincon-del-mar",
    slug: "rincon-del-mar",
    pageUrl: "destino-rincon-del-mar.html",
    name: "Rincón del Mar, Sucre",
    region: "Caribe colombiano · Sucre",
    country: "Colombia",
    category: "Playa y descanso",
    profile: "Parejas y familias",
    focus: "Playa, descanso, alojamiento y traslado",
    durationLabel: "4 días / 3 noches",
    tagline: "El Caribe sereno para desconectar y compartir",
    summary:
      "Aguas cálidas, manglares, cabañas frente al mar y una rutina diseñada para que parejas y familias disfruten sin preocupaciones. Incluye alojamiento, traslados y experiencias costeras con acompañamiento W Travel Global Group.",
    heroImage:
      "https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=1600&q=82",
    heroAlt: "Playa de arena blanca, mar turquesa y palmeras en el Caribe colombiano",
    priceAdult: 1290000,
    priceChild: 890000,
    childMaxAge: 11,
    groupRate: {
      minTravelers: 6,
      pricePerPerson: 1150000,
      appliesTo: "adults",
      label: "Tarifa grupal desde 6 adultos"
    },
    availableDates: [
      "2027-01-15",
      "2027-02-12",
      "2027-03-19",
      "2027-04-16",
      "2027-05-21",
      "2027-06-18",
      "2027-07-16",
      "2027-08-20"
    ],
    inclusions: [
      "Alojamiento 3 noches en hotel boutique o cabaña frente al mar (habitación doble o familiar)",
      "Traslado ida y vuelta desde aeropuerto Las Brujas (Corozal) o Santa Marta hasta Rincón del Mar",
      "Desayuno diario tipo americano o criollo",
      "Tour guiado por manglares y senderos costeros",
      "Tiempo libre en playa con sillas y sombrillas",
      "Asistencia W Travel Global Group 24/7 durante el viaje"
    ],
    exclusions: [
      "Tiquetes aéreos hacia Corozal, Sincelejo o Santa Marta",
      "Almuerzos y cenas (recomendaciones gastronómicas locales incluidas)",
      "Excursiones opcionales: Archipiélago de San Bernardo, paseo en catamarán o kayak",
      "Seguro de viaje y gastos personales",
      "Impuestos locales o tasas turísticas no especificadas en el plan"
    ],
    conditions: [
      {
        title: "Temporada y clima",
        description:
          "Temperatura promedio entre 27 °C y 32 °C. La temporada seca va de diciembre a abril; en época de lluvias los traslados marítimos o terrestres pueden ajustarse por seguridad."
      },
      {
        title: "Reservas y abono",
        description:
          "El cupo se separa con un abono del 40% del valor total. El saldo restante se cancela mínimo 15 días antes de la fecha de salida."
      },
      {
        title: "Tarifa para niños",
        description:
          "Aplica para menores entre 3 y 11 años acompañados de un adulto responsable, sujeta a disponibilidad de cama adicional."
      },
      {
        title: "Equipaje y documentación",
        description:
          "Se recomienda equipaje liviano, bloqueador biodegradable y documento de identidad vigente para registro hotelero y traslados."
      }
    ],
    itinerary: [
      {
        day: 1,
        title: "Llegada al Caribe y traslado a Rincón del Mar",
        description:
          "Recepción en el aeropuerto, traslado privado hacia la costa y check-in frente al mar. Tarde de bienvenida y primer atardecer caribeño.",
        activities: [
          "Recogida en aeropuerto Las Brujas (Corozal) o punto acordado",
          "Traslado terrestre con conductor asignado",
          "Check-in en alojamiento frente al mar y bebida de bienvenida",
          "Caminata de reconocimiento por el pueblo costero y la playa"
        ]
      },
      {
        day: 2,
        title: "Manglares, snorkel y descanso en playa",
        description:
          "Mañana de exploración guiada del ecosistema de manglares y tarde libre para disfrutar del mar con total tranquilidad.",
        activities: [
          "Desayuno incluido en el alojamiento",
          "Recorrido guiado por el bosque de manglares y avistamiento de aves",
          "Tiempo de baño y sesión introductoria de snorkel",
          "Tarde libre en playa y atardecer en el malecón"
        ]
      },
      {
        day: 3,
        title: "Experiencia caribeña opcional o descanso total",
        description:
          "Elija entre una excursión opcional hacia el Archipiélago de San Bernardo o un día completo de descanso y gastronomía local.",
        activities: [
          "Desayuno incluido",
          "Opción A: salida opcional a Isla Tintipán y Santa Cruz del Islote",
          "Opción B: jornada libre de descanso en cabaña y playa",
          "Cena de despedida sugerida con cocina caribeña"
        ]
      },
      {
        day: 4,
        title: "Desayuno, cierre y traslado de regreso",
        description:
          "Última mañana frente al mar antes del check-out y traslado coordinado hacia el aeropuerto para su regreso.",
        activities: [
          "Desayuno incluido",
          "Check-out y acompañamiento en equipaje",
          "Traslado de regreso al aeropuerto",
          "Cierre de asistencia W Travel Global Group"
        ]
      }
    ],
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        alt: "Playa de arena blanca con mar turquesa en Rincón del Mar, Sucre"
      },
      {
        url: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1000&q=80",
        alt: "Orilla del mar Caribe con palmeras y aguas serenas"
      },
      {
        url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=80",
        alt: "Olas suaves del Caribe colombiano al amanecer"
      },
      {
        url: "https://images.unsplash.com/photo-1520454974749-611b7248ffdb?auto=format&fit=crop&w=1000&q=80",
        alt: "Atardecer dorado sobre el horizonte marino en Sucre"
      },
      {
        url: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1000&q=80",
        alt: "Entorno costero de descanso ideal para parejas y familias"
      }
    ],
    paymentLink: "",
    paymentLinkDeposit: ""
  },
  {
    id: "tatacoa",
    slug: "tatacoa",
    pageUrl: "destino-tatacoa.html",
    name: "Desierto de la Tatacoa, Huila",
    region: "Alto Magdalena · Huila",
    country: "Colombia",
    category: "Naturaleza y astronomía",
    profile: "Naturaleza y grupos",
    focus: "Senderos, experiencia astronómica y condiciones del plan",
    durationLabel: "3 días / 2 noches",
    tagline: "Cielo estrellado, laberintos de barro y aventura compartida",
    summary:
      "Un paisaje árido de belleza singular a pocas horas de Neiva: senderos guiados entre formaciones de arcilla, miradores naturales y observación astronómica bajo uno de los cielos más limpios de Colombia.",
    heroImage:
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1600&q=82",
    heroAlt: "Formaciones rocosas y senderos del Desierto de la Tatacoa bajo luz cálida",
    priceAdult: 780000,
    priceChild: 520000,
    childMaxAge: 11,
    groupRate: {
      minTravelers: 6,
      pricePerPerson: 690000,
      appliesTo: "all",
      label: "Tarifa grupal desde 6 viajeros"
    },
    availableDates: [
      "2027-01-22",
      "2027-02-19",
      "2027-03-12",
      "2027-04-09",
      "2027-05-14",
      "2027-06-11",
      "2027-07-09",
      "2027-08-13"
    ],
    inclusions: [
      "Traslado ida y vuelta Neiva – Cusco (Tatacoa) – Neiva en vehículo 4x4",
      "Alojamiento 2 noches en posada rural con habitación privada",
      "Desayunos diarios e hidratación durante los traslados",
      "Guía local certificado para senderos e interpretación geológica",
      "Sesión nocturna de observación astronómica con guía y telescopio",
      "Asistencia W Travel Global Group durante todo el recorrido"
    ],
    exclusions: [
      "Tiquetes aéreos o transporte terrestre hasta Neiva",
      "Almuerzos y cenas (opciones gastronómicas locales en Cusco y Villavieja)",
      "Ingreso a piscinas minerales o atractivos privados opcionales",
      "Seguro de viaje, linterna frontal y equipo personal de caminata",
      "Propinas y gastos personales"
    ],
    conditions: [
      {
        title: "Clima extremo",
        description:
          "Días secos y soleados entre 28 °C y 38 °C; noches frescas entre 16 °C y 20 °C. Llevar gorra, gafas UV, bloqueador solar, ropa transpirable y chaqueta ligera para la noche."
      },
      {
        title: "Dificultad de los senderos",
        description:
          "Nivel moderado sobre terreno arcilloso, pedregoso y con desniveles. Es obligatorio calzado cerrado con buen agarre. No recomendado para movilidad reducida sin coordinación previa."
      },
      {
        title: "Experiencia astronómica",
        description:
          "La observación con telescopio depende de la fase lunar y nubosidad. En noches de luna llena se ajusta el horario y el enfoque hacia planetas y constelaciones visibles."
      },
      {
        title: "Conectividad y logística",
        description:
          "Señal celular intermitente dentro del desierto. Los traslados desde Neiva salen en horarios programados; recomendamos llegar a Neiva antes de las 2:00 p.m."
      }
    ],
    itinerary: [
      {
        day: 1,
        title: "Llegada a Neiva y Laberinto de Cusco",
        description:
          "Recepción en Neiva, traslado hacia el sector de Cusco e inmersión guiada en las formaciones rojizas al atardecer.",
        activities: [
          "Recogida en aeropuerto Benito Salas (Neiva) o terminal de transportes",
          "Traslado 4x4 hacia el desierto con parada de hidratación en Villavieja",
          "Check-in en posada rural y tiempo de descanso",
          "Recorrido interpretativo por el Laberinto de Cusco al atardecer"
        ]
      },
      {
        day: 2,
        title: "Senderos, Los Hoyos y noche astronómica",
        description:
          "Caminata temprana por los paisajes grises y rojizos de la Tatacoa y sesión astronómica nocturna con telescopios.",
        activities: [
          "Desayuno incluido y salida temprana para evitar el pico de calor",
          "Caminata guiada por el Valle de los Xilópalos y sector Los Hoyos",
          "Tarde libre de descanso o visita opcional a piscina mineral",
          "Observación astronómica nocturna guiada con telescopio"
        ]
      },
      {
        day: 3,
        title: "Amanecer en el mirador y regreso a Neiva",
        description:
          "Últimas fotografías con la primera luz del día, desayuno local y retorno coordinado hacia Neiva.",
        activities: [
          "Amanecer en mirador natural con café huilense de origen",
          "Desayuno incluido y check-out",
          "Parada fotográfica en mirador de Villavieja",
          "Traslado de regreso a Neiva y cierre de acompañamiento"
        ]
      }
    ],
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=1000&q=80",
        alt: "Formaciones desérticas y dunas bajo luz dorada"
      },
      {
        url: "https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=1000&q=80",
        alt: "Estratos rocosos y cañones áridos del desierto"
      },
      {
        url: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1000&q=80",
        alt: "Vía Láctea y cielo nocturno despejado sobre el desierto"
      },
      {
        url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1000&q=80",
        alt: "Observación astronómica de estrellas y constelaciones"
      },
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80",
        alt: "Sendero natural para caminatas guiadas en grupo"
      }
    ],
    paymentLink: "",
    paymentLinkDeposit: ""
  }
];
