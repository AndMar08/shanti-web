/* ESTE ES EL ÚNICO ARCHIVO QUE NECESITAS EDITAR para cambiar precios, servicios, teléfono o ubicación. */
const SHANTI = {
  // Número de WhatsApp con indicativo del país (57), sin espacios ni signos
  whatsapp: "573118657230",
  telefonoVisible: "311 865 7230",
  instagram: "shantispamovil",

  ubicacion: {
    municipio: "San Francisco, Cundinamarca",
    // Cuando tengas el punto exacto, escribe aquí las coordenadas de Google Maps entre comillas.
    // Formato: "latitud,longitud". Mientras diga null, el mapa llega solo hasta el pueblo.
    puntoExacto: null,
    // Indicaciones del último tramo (desvío, vereda, portería, parqueadero). null = no se muestra.
    ultimoTramo: null,
    // Fotos de la llegada, en orden. Mientras esté vacío no se muestra nada. Ejemplo:
    // { foto: "img/llegada-1.jpg", texto: "Toma el desvío a la derecha" }
    llegada: []
  },

  // Bono de descuento. Se oculta solo después de la fecha "hasta" (año-mes-día). null = sin bono.
  bono: { porcentaje: 20, aplica: "todas nuestras terapias de relajación", hasta: "2027-03-31" },

  // Horario de EJEMPLO: cámbialo por el real. dias: 0 domingo, 1 lunes ... 6 sábado.
  agenda: { dias: [0, 1, 2, 3, 4, 5, 6], abre: "09:00", cierra: "18:00", cada: 60, pausa: 30, cupos: 1, cerrados: [] },

  // Dirección del conector de Google (Calendar + Drive + correo). null = las reservas van por WhatsApp.
  google: null,

  diasMinimos: 2, // días de anticipación para reservar

  grupos: [
    { id: "pareja", nombre: "En pareja", foto: "img/cabina-pareja.jpg", alt: "Camillas de Shanti preparadas con toallas y mantas bordadas",
      intro: "Circuitos y masajes para compartir, relajarse y conectar." },
    { id: "rituales", nombre: "Rituales", foto: "img/jacuzzi.jpg", alt: "Jacuzzi frente al ventanal con vista a la montaña",
      intro: "Experiencias largas, en simultáneo y con jacuzzi." },
    { id: "individual", nombre: "Para una persona", foto: "img/aromas.jpg", alt: "Esencias verdes en recipientes de vidrio",
      intro: "Cuidado facial, terapia para deportistas y masaje para niños." }
  ],

  servicios: [
    { grupo: "pareja", nombre: "Circuito Renacer", minutos: "80 min", precio: 285000, por: "pareja",
      texto: "Masaje con cañas de bambú para trabajar los tejidos profundos. Va en dos etapas: primero la terapia con la profesional y luego la meditación guiada.",
      incluye: ["Masaje manual relajante y descontracturante", "Masaje con cañas de bambú", "Aromaterapia", "Masaje capilar", "Meditación guiada", "Velo facial de aloe vera y pepino"] },
    { grupo: "pareja", nombre: "Circuito Termal", minutos: "80 min", precio: 299000, por: "pareja",
      texto: "Calor que relaja, con piedras volcánicas o cocoterapia. Va en dos etapas: primero la terapia y luego la manta térmica o la meditación.",
      incluye: ["Masaje manual relajante y descontracturante", "Masaje con piedras volcánicas o cocoterapia", "Aromaterapia", "Masaje capilar y masaje podal", "Meditación guiada o manta térmica tipo sauna", "Exfoliación corporal"] },
    { grupo: "pareja", nombre: "Chorros de Sensación", minutos: "60 min", precio: 360000, por: "pareja", simultaneo: true,
      texto: "Ritual relajante con aceite de vela termal para soltar las tensiones acumuladas.",
      incluye: ["Masaje manual relajante", "Masaje podal", "Aromaterapia", "Masaje capilar", "Velo facial hidratante", "Piedras volcánicas y piedras del Himalaya"] },
    { grupo: "pareja", nombre: "Terapia Zen", minutos: "60 min", precio: 375000, por: "pareja", simultaneo: true,
      texto: "Masaje manual combinado con la vibración del bambú, inspirado en la paz de la montaña.",
      incluye: ["Masaje manual relajante", "Masaje podal", "Aromaterapia", "Masaje capilar", "Técnica de percusiones", "Meditación guiada", "Vaporización corporal"] },
    { grupo: "rituales", nombre: "Ritual Ancestral", minutos: "2 horas", precio: 445000, por: "pareja", simultaneo: true,
      texto: "Una experiencia ceremonial en la quietud de la naturaleza, para relajar cuerpo y mente y descansar de verdad.",
      incluye: ["Meditación de bienvenida y manta tipo sauna", "Aromaterapia", "Masaje capilar", "Masaje relajante con pindas termoherbales", "Masaje podal", "Cocoterapia", "Lodo volcánico", "Inmersión en jacuzzi con hierbas"] },
    { grupo: "rituales", nombre: "Ritual de la Montaña", minutos: "3 horas", precio: 539000, por: "pareja", simultaneo: true,
      texto: "El más completo. Tres horas para descargar el estrés, con ritual de cacao y circuito de jacuzzi.",
      incluye: ["Meditación de bienvenida", "Aromaterapia", "Masaje capilar", "Masaje relajante con liberación muscular", "Masaje podal", "Piedra terapéutica", "Exfoliación de café", "Vaporización", "Ritual de cacao", "Circuito de jacuzzi y sales de baño"] },
    { grupo: "individual", nombre: "Limpieza facial profunda", minutos: "60 min", precio: 150000, por: "persona",
      texto: "La rutina facial completa, para recuperar la luminosidad y la frescura de la piel.",
      incluye: ["Masaje facial en cara y cuello", "Jabón espumoso", "Tónico hidratante", "Mascarilla de arcilla según el tipo de piel", "Velo hidratante", "Fototerapia facial", "Exfoliación de labios", "Vaporización", "Maderoterapia facial", "Extracción si es necesario", "Protector solar"] },
    { grupo: "individual", nombre: "Limpieza facial", minutos: "40 min", precio: 100000, por: "persona",
      texto: "La versión exprés: limpia, revitaliza y refresca el rostro en poco tiempo.",
      incluye: ["Jabón espumoso", "Tónico hidratante", "Mascarilla según el tipo de piel", "Vaporización", "Extracción si es necesario", "Protector solar"] },
    { grupo: "individual", nombre: "Terapia de percusión", minutos: "60 min", precio: 160000, por: "persona",
      texto: "Percusiones y vibraciones rítmicas para soltar la musculatura. Especial para deportistas.",
      incluye: ["Maniobras de masaje manual profundo", "Estiramiento muscular", "Masaje con percutor", "Aromaterapia"] },
    { grupo: "individual", nombre: "Masaje infantil", minutos: "45 min", precio: 100000, por: "persona",
      texto: "Un rato de calma y mimos para los más pequeños.",
      incluye: ["Masaje corporal", "Masaje con semillas de coco", "Masaje capilar", "Masaje facial", "Masaje podal", "Maderoterapia", "Chocolaterapia facial con velo"] }
  ],

  espacios: [
    { nombre: "Recepción", video: "recepcion", texto: "Llegas, respiras y te recibimos frente al ventanal." },
    { nombre: "Cabina con vista", video: "cabina-vista", texto: "Vidrio de lado a lado, balcón y bosque. Tiene espacio para dos personas al tiempo." },
    { nombre: "Cabina de luz baja", video: "luz-baja", texto: "Paredes con textura de piedra, luz cálida y silencio, para desconectarte del todo." },
    { nombre: "Jacuzzi", video: "jacuzzi", texto: "Frente a la montaña. Hace parte de los dos rituales." }
  ],

  tecnicas: [
    { nombre: "Cañas de bambú", texto: "Cañas que ruedan y presionan para llegar a los tejidos profundos.", en: ["Circuito Renacer"] },
    { nombre: "Piedras volcánicas", texto: "Piedras calientes que se apoyan y deslizan sobre el cuerpo.", en: ["Circuito Termal", "Chorros de Sensación"] },
    { nombre: "Vela termal", texto: "Una vela que se derrite en aceite tibio para el masaje.", en: ["Chorros de Sensación"] },
    { nombre: "Pindas termoherbales", texto: "Saquitos de tela con hierbas, tibios, que se presionan sobre la piel.", en: ["Ritual Ancestral"] },
    { nombre: "Lodo volcánico", texto: "Se aplica sobre la piel como mascarilla corporal.", en: ["Ritual Ancestral"] },
    { nombre: "Café y cacao", texto: "Exfoliación con café y un ritual de cacao.", en: ["Ritual de la Montaña"] },
    { nombre: "Maderoterapia", texto: "Masaje con piezas de madera que siguen la forma del rostro o del cuerpo.", en: ["Limpieza facial profunda", "Masaje infantil"] },
    { nombre: "Percutor", texto: "Golpes rápidos y rítmicos para soltar la musculatura.", en: ["Terapia de percusión"] }
  ],

  preguntas: [
    ["¿Con cuánta anticipación reservo?", "Con dos días o más. Escoge el servicio y la fecha en esta página y nos envías el mensaje por WhatsApp."],
    ["¿A qué hora debo llegar?", "15 minutos antes de tu cita. Si llegas tarde, el tiempo del tratamiento se reduce en proporción. Puedes agregar tiempo extra por un valor adicional, si hay espacio en la agenda."],
    ["¿Puedo cambiar o cancelar?", "Avísanos mínimo 8 horas antes para reprogramar o cambiar el horario. De lo contrario se cobra el 50 % del costo de la reserva."],
    ["En pareja, ¿nos atienden al mismo tiempo?", "Sí en Chorros de Sensación, Terapia Zen, Ritual Ancestral y Ritual de la Montaña. Los circuitos Renacer y Termal van en dos etapas."],
    ["¿Van a mi hotel o a mi casa?", "Sí, somos spa móvil. Según la ubicación, el clima y la movilidad puede haber retrasos. Si pasa, te avisamos de inmediato."],
    ["¿Atienden niños?", "Sí. El masaje infantil dura 45 minutos y está pensado para ellos."],
    ["Estoy en embarazo o tengo una condición de salud. ¿Puedo ir?", "Cuéntanos por WhatsApp antes de reservar y consúltalo con tu médico. Así revisamos si el servicio es adecuado para ti."]
  ],

  galeria: [
    ["img/terraza.jpg", "Cabina con balcón y ventanales hacia la montaña", "La cabina abre al balcón"],
    ["img/piedras.jpg", "Piedras volcánicas y aceites sobre el mueble de la cabina", "Piedras y aceites a la mano"],
    ["img/cabina-pareja.jpg", "Tres camillas preparadas con toallas", "Listas para recibirte"],
    ["img/recepcion.jpg", "Recepción con el letrero dorado de Shanti", "Recepción"],
    ["img/camilla-vista.jpg", "Camillas frente a la ventana con vista al valle", "Camillas frente al valle"],
    ["img/jacuzzi.jpg", "Jacuzzi frente al ventanal", "Jacuzzi con vista"],
    ["img/cabina-noche.jpg", "Cabina de luz baja con dos camillas negras", "Cabina de luz baja"],
    ["img/camilla.jpg", "Camilla con almohada y manta bordadas", "Lencería bordada"],
    ["img/aromas.jpg", "Esencias en recipientes de vidrio sobre la pared", "Aromaterapia"],
    ["img/cabina-montana.jpg", "Cabina doble rodeada de bosque", "Cabina doble"]
  ]
};
