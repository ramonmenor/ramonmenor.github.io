// La historia del caso: sitios, cosas que se tocan, conversaciones y acusación.
// No sabe nada de la pantalla: habla con el motor a través de `j`, así se puede recorrer entera en una prueba.
//   j.di([...])      líneas: 'texto' lo dice Nina; ['toni', 'texto'], otro
//   j.elige([...])   devuelve el índice de la opción elegida
//   j.F              lo que ya ha pasado      j.da / j.quita / j.tiene   objetos
//   j.pista(id)      la apunta en la libreta  j.sabe(id)   ¿está apuntada?
//   j.ve(sitio)      cambia de escenario      j.anima(cual)

export const OBJETOS = {
  lupa: 'Lupa', timbre: 'Timbre', chocolate: 'Chocolate', cucharilla: 'Cucharilla', lentejuela: 'Lentejuela', guinda: 'Guinda picada', haba: 'Haba de oro',
};
export const PISTAS = {
  hueco: ['El agujero', 'El haba salió por un agujero estrecho que acaba en punta. No lo hicieron unos dedos ni un cuchillo.'],
  lentejuela: ['La lentejuela', 'Estaba pegada al azúcar del roscón. Doña Engracia no lleva lentejuelas para trabajar.'],
  huellas: ['Las huellas', 'Van de la puerta al roscón y vuelven. El zapato acaba en una punta rizada.'],
  campanilla: ['La campanilla muda', 'Alguien le metió dentro un trozo del programa de la cabalgata. Por eso no sonó.'],
  azucar: ['La barbilla de Toni', 'Tiene azúcar. Se comió dos guindas, pero del tarro, no del roscón.'],
  claraboya: ['La claraboya', 'Estuvo abierta toda la noche. La abrió Toni, por el calor del horno.'],
  tres: ['Las tres de la mañana', 'Don Anselmo entró a esa hora y el haba seguía en su sitio. Desapareció después.'],
  sombra: ['La estrella 42', 'A las cinco, algo pasó volando por delante del telescopio de doña Pura. Hacía «chac, chac».'],
  guinda: ['La guinda en la nieve', 'Está junto a la claraboya, en la azotea, y tiene un picotazo.'],
  patas: ['Las pisadas de tres dedos', 'Van por la nieve desde la claraboya hasta la chimenea.'],
  nido: ['El nido de la antena', 'Con el telescopio se ve que dentro brilla algo amarillo.'],
};
export const GENTE = {
  engracia: ['Doña Engracia', 'La dueña de la pastelería. El haba era de su abuela.'],
  toni: ['Toni', 'El aprendiz. Vigilaba el roscón con los ojos cerrados.'],
  anselmo: ['Don Anselmo', 'Concejal de Fiestas y rey Gaspar. Tiene llave de la tienda.'],
  pura: ['Doña Pura', 'La vecina del ático. Lleva toda la noche contando estrellas.'],
  urraca: ['La urraca', 'Vive en la antena. Mira los botones como si fueran suyos.'],
};

// Una conversación: temas que aparecen cuando toca y se apagan cuando ya se han hablado
async function charla(j, temas) {
  for (;;) {
    const l = temas.filter((t) => !t.si || t.si(j)), k = await j.elige([...l.map((t) => ({ t: t.t, ya: j.F[`t:${t.t}`] })), { t: 'Nada más', sale: true }]);
    if (k >= l.length) return;
    j.F[`t:${l[k].t}`] = 1;
    if (await l[k].f(j) === 'fin') return;
  }
}

// ---------- Doña Engracia ----------
export async function empieza(j) {
  await j.di([
    ['engracia', 'Nina, hija, menos mal que has bajado.'],
    ['engracia', '¿Te acuerdas del haba de oro, la de mi abuela? Todos los años la meto en el roscón de la plaza.'],
    ['engracia', 'La puse a medianoche. Ahora he ido a echarle el azúcar y hay un agujero. El haba no está.'],
    '¿Ha llamado a la policía?',
    ['engracia', 'Vienen a las once, y el roscón se corta a las nueve. Tú encontraste al gato del quinto.'],
    'Estaba en el sexto.',
    ['engracia', 'Pues eso. Toma, la lupa de leer las caducidades. El obrador está ahí, detrás de la cortina.'],
  ]);
  j.da('lupa'); j.F.empezado = 1; j.conoce('engracia');
}
async function pideChocolate(j) {
  await j.di(['¿Me pone un chocolate? Es para una testigo.', ['engracia', '¿Para Pura? Dile que la taza me la devuelva, que ya tiene once. Lleva cucharilla de plata, de las buenas.']]);
  j.da('chocolate'); j.F.chocolate = 1;
}
const engracia = (j) => charla(j, [
  { t: '¿Quién tiene llave de la tienda?', f: () => j.di([['engracia', 'Yo. Y don Anselmo, el concejal: el roscón es del ayuntamiento y viene a ver cómo crece.'], ['engracia', 'Pero si alguien abre, suena la campanilla de la puerta, y yo duermo justo encima.'], '¿Y sonó anoche?', ['engracia', 'Ni una vez.']]) },
  { t: '¿Quién se quedó en el obrador?', f: () => j.di([['engracia', 'Toni, el aprendiz. Lo dejé vigilando. Vigilar se le da regular.']]) },
  { t: '¿Por qué es de oro?', f: () => j.di([['engracia', 'A quien le toca el haba, paga el roscón. Mi abuela decía que, si hay que pagar, al menos que sea bonita.'], '¿Y cuánto cuesta este?', ['engracia', 'Doce kilos, con su nata. Novecientos euros.'], 'Novecientos euros son un buen motivo.']) },
  { t: 'Toni no se despierta', si: () => j.F.toniVisto && !j.F.toni, f: () => j.di([['engracia', 'A ese no lo levanta ni una charanga. Yo uso el timbre del mostrador, pegado a la oreja.']]) },
  { t: '¿Me pone un chocolate?', si: () => j.F.quiereChoco && !j.F.chocolate, f: () => pideChocolate(j) },
  { t: 'Ya sé lo que pasó', si: () => j.F.toni && j.F.anselmo && j.F.urraca && !j.F.explicado, f: () => acusa(j) },
  { t: 'Aquí tiene su haba', si: () => j.F.explicado && j.tiene('haba'), f: () => acaba(j) },
]);

// ---------- Toni ----------
async function despierta(j) {
  j.suena('timbre');
  await j.di([['toni', '¡Las palmeras! ¡Ya salen, ya salen!'], 'Toni, falta el haba de oro.', ['toni', '¿Qué haba? Ah, el haba. Ay, el haba.']]);
  j.F.toni = 1; j.quita('timbre'); j.conoce('toni');
  await j.di(['Se ha apartado de la escalera. Ya se puede subir.']);
}
const toni = (j) => charla(j, [
  { t: '¿Oíste algo?', f: () => j.di([['toni', 'Nada. A las dos me senté a descansar los ojos, y han descansado muchísimo.']]) },
  { t: '¿Quién abrió la claraboya?', f: async () => { await j.di([['toni', 'Yo. Con el horno puesto esto parecía agosto. ¿Se ha quedado abierta toda la noche?'], 'Toda la noche.', ['toni', 'Pues por ahí no cabe una persona, ¿eh? Lo sé porque lo he intentado… digo, porque se ve.'], 'Nadie que pese más que yo, desde luego.']); j.pista('claraboya'); } },
  { t: 'Tienes azúcar en la barbilla', si: () => j.F.azucar, f: async () => { await j.di([['toni', 'Vale. Fueron dos guindas. Pero del tarro de la tienda, no del roscón. Lo juro por mi masa madre.'], ['toni', 'No se lo digas a la jefa.']]); j.pista('azucar'); } },
  { t: '¿Qué hay en la azotea?', f: () => j.di([['toni', 'La ropa tendida, la antena y doña Pura con su telescopio. No le tapes el cielo, que muerde.']]) },
]);

// ---------- Don Anselmo ----------
async function aprieta(j, prueba, lineas) {
  j.F[`ans:${prueba}`] = 1; await j.di(lineas);
  if (!j.F.confiesa && ['lentejuela', 'huellas', 'campanilla'].filter((p) => j.F[`ans:${p}`]).length >= 2) {
    await j.di([
      ['anselmo', 'Está bien, está bien. Entré a las tres, con mi llave, y metí el papel en la campanilla para no despertar a nadie.'],
      '¿Para llevarse el haba?',
      ['anselmo', '¡Para saber dónde estaba! A quien le toca, paga. El año pasado me tocó a mí. Y el anterior también.'],
      ['anselmo', 'Hoy corto yo, así que quería ver qué trozo tenía que darle a otro.'],
      '¿Y el haba seguía allí?',
      ['anselmo', 'Debajo de una guinda. No la toqué. Me marché porque entraba un frío horrible por el techo.'],
    ]);
    j.F.confiesa = 1; j.pista('tres'); return 'fin';
  }
}
async function anselmo(j) {
  if (!j.F.anselmo) { await j.di([['anselmo', 'Jo, jo, jo. ¿Has sido buena este año?'], 'Ese es Papá Noel. Y usted es don Anselmo, el concejal.', ['anselmo', 'Soy Gaspar hasta mediodía. Lo pone en el contrato.']]); j.F.anselmo = 1; j.conoce('anselmo'); }
  await charla(j, [
    { t: '¿Qué hace aquí tan temprano?', f: () => j.di([['anselmo', 'Cuidar la carroza y esperar a las nueve. He dormido tres horas y la corona me aprieta.']]) },
    { t: '¿Ha entrado en la pastelería?', si: () => !j.F.confiesa, f: () => j.di([['anselmo', '¿Yo? En absoluto. Ni a las tres de la mañana ni a ninguna otra hora.'], 'No he dicho ninguna hora.', ['anselmo', 'Vaya frío, ¿verdad?']]) },
    { t: 'Enseñarle la lentejuela', si: () => j.tiene('lentejuela') && !j.F['ans:lentejuela'], f: () => aprieta(j, 'lentejuela', LENTEJUELA) },
    { t: 'Mirarle los zapatos', si: () => j.sabe('huellas') && !j.F['ans:huellas'], f: () => aprieta(j, 'huellas', [['anselmo', '¿Qué miras?'], 'Sus zapatos. Acaban en una punta rizada y tienen harina en la suela.', ['anselmo', 'Será nieve.'], 'La nieve no huele a bizcocho.']) },
    { t: 'Preguntarle por la campanilla', si: () => j.sabe('campanilla') && !j.F['ans:campanilla'], f: () => aprieta(j, 'campanilla', ['Alguien ha atascado la campanilla con un trozo de su programa.', ['anselmo', 'Los programas los tiene todo el pueblo.'], 'Este lleva media firma. La suya, de concejal.']) },
    { t: '¿Vio a Toni cuando entró?', si: () => j.F.confiesa, f: () => j.di([['anselmo', 'Dormido contra la escalera, roncando en si bemol. Si es un ladrón, es el más tranquilo que he visto.']]) },
  ]);
}
const LENTEJUELA = [['anselmo', 'Lentejuelas como esa hay miles.'], 'En su capa falta una, justo a la altura de la mesa del obrador.', ['anselmo', 'La capa es de alquiler. Vendría así.']];

// ---------- Doña Pura ----------
async function daChocolate(j) {
  j.quita('chocolate');
  await j.di([
    ['pura', 'Ay, qué gloria. La cucharilla llévatela: el chocolate se bebe.'],
    ['pura', 'A ver. Gente no ha subido nadie. Pero a las cinco algo me pasó por delante del telescopio.'],
    ['pura', 'Lo apunté como estrella cuarenta y dos. Luego hizo «chac, chac, chac» y lo taché.'],
    'Las estrellas no hacen ruido.',
    ['pura', 'Por eso lo taché. Mira tú, si quieres. Pero no me muevas Júpiter mucho rato.'],
  ]);
  j.da('cucharilla'); j.F.chocoDado = 1; j.pista('sombra');
}
async function pura(j) {
  if (!j.F.pura) { await j.di([['pura', 'Quita de ahí, que me tapas Júpiter.'], 'Doña Pura, ¿lleva aquí toda la noche?', ['pura', 'Desde las dos. Hay lluvia de estrellas. Cuarenta y una, llevo.']]); j.F.pura = 1; j.conoce('pura'); }
  await charla(j, [
    { t: '¿Ha visto a alguien por aquí?', si: () => !j.F.chocoDado, f: async () => { await j.di([['pura', 'Puede. Pero a estas horas tengo la memoria congelada. Con un chocolate de Engracia se me pasaría.']]); j.F.quiereChoco = 1; } },
    { t: 'Darle el chocolate', si: () => j.tiene('chocolate'), f: async () => { await daChocolate(j); return 'fin'; } },
    { t: '¿Qué pájaro es ese?', f: async () => { await j.di([['pura', 'Una urraca. Se me llevó un pendiente en octubre y la llave del buzón en noviembre.'], ['pura', 'Solo suelta una cosa si ve otra que brille más.']]); j.F.trueque = 1; } },
    { t: '¿Qué ha visto esta noche?', si: () => j.F.chocoDado, f: () => j.di([['pura', 'Cuarenta y una estrellas y un pájaro con prisa, a las cinco. Venía de la claraboya.']]) },
  ]);
}

// ---------- La urraca ----------
async function cambiazo(j) {
  if (!j.sabe('nido')) return j.di(['Se le van los ojos a la cucharilla. Pero es de las buenas: no se la doy sin saber qué guarda en ese nido.']);
  await j.di(['Le enseño la cucharilla. Mira la cucharilla. Mira el nido. Se lo está pensando.']);
  j.quita('cucharilla'); await j.anima('cambio'); j.F.cambio = 1;
  await j.di([['urraca', '¡Chac!'], 'En el nido no cabía todo. Algo amarillo ha caído en la nieve, al pie de la antena.']);
}

// ---------- La acusación: tres preguntas, y cada una con su prueba ----------
const QUIEN = [['toni', 'Toni'], ['anselmo', 'Don Anselmo'], ['pura', 'Doña Pura'], ['urraca', 'La urraca']];
const PREGUNTAS = [
  { p: '¿Quién dejó las huellas en la harina?', r: (j) => QUIEN.filter(([id]) => j.F[id]), bien: 'anselmo', pruebas: ['huellas', 'lentejuela', 'campanilla', 'tres'],
    mal: { toni: 'Toni calza zuecos de goma. Y para pisar la harina hay que levantarse.', pura: 'Pura no baja de la azotea ni para las reuniones de vecinos.', urraca: '¿Una urraca con zapatos? Hija, duerme un poco.' },
    ok: '¡Gaspar! O sea, Anselmo. Y yo dándole las gracias por la nieve.' },
  { p: '¿Por dónde entró quien se llevó el haba?', r: () => [['puerta', 'Por la puerta de la calle'], ['claraboya', 'Por la claraboya'], ['dentro', 'Ya estaba dentro']], bien: 'claraboya', pruebas: ['claraboya', 'patas', 'guinda', 'sombra'],
    mal: { puerta: 'Por la puerta entró Anselmo, a las tres, y el haba seguía en su sitio. ¿No?', dentro: 'Dentro solo estaba Toni, y Toni estaba dormido. Eso hasta yo lo creo.' },
    ok: '¡Por el techo! Mira que le digo a Toni que cierre.' },
  { p: 'Entonces, ¿quién tiene mi haba?', r: (j) => QUIEN.filter(([id]) => j.F[id]), bien: 'urraca', pruebas: ['nido', 'hueco', 'patas', 'guinda', 'sombra'],
    mal: { toni: 'Toni no ha escondido nada en su vida. Se le nota todo en la barbilla.', anselmo: 'Anselmo huye de esa haba como de la peste. ¡Si es el que no la quiere!', pura: 'Pura tiene once tazas mías, pero por la claraboya no cabe.' },
    ok: '¡La urraca! Con razón me miraba los pendientes.' },
];
async function acusa(j) {
  await j.di([['engracia', 'Pues cuéntamelo despacio. Y con pruebas, que luego hay que vivir en el mismo edificio.']]);
  for (const q of PREGUNTAS) {
    for (;;) {
      const r = q.r(j), a = await j.elige([...r.map(([, t]) => ({ t })), { t: 'Déjeme pensarlo', sale: true }], ['engracia', q.p]);
      if (a >= r.length) return 'fin';
      if (r[a][0] !== q.bien) { j.F.fallos = (j.F.fallos || 0) + 1; await j.di([['engracia', q.mal[r[a][0]]]]); continue; }
      const l = Object.keys(PISTAS).filter((p) => j.sabe(p)), b = await j.elige([...l.map((p) => ({ t: PISTAS[p][0] })), { t: 'Déjeme pensarlo', sale: true }], ['engracia', '¿Y eso cómo lo sabes?']);
      if (b >= l.length) return 'fin';
      if (q.pruebas.includes(l[b])) { j.suena('acierto'); await j.di([['engracia', q.ok]]); break; }
      j.F.fallos = (j.F.fallos || 0) + 1; await j.di([['engracia', 'Muy interesante, pero eso no demuestra nada.']]);
    }
  }
  j.F.explicado = 1;
  await j.di([['engracia', 'O sea: un concejal agarrado, un aprendiz goloso y un pájaro.'], 'Y el único que ha robado es el pájaro.']);
  if (j.tiene('haba')) await acaba(j); else await j.di([['engracia', 'Te creo. Pero sin haba no hay roscón. ¿Me la traes?']]);
  return 'fin';
}
async function acaba(j) {
  await j.di(['Aquí tiene su haba. Está un poco picoteada.', ['engracia', '¡Ay, Nina! Trae, que la meto ahora mismo. Y esta vez no miro ni yo dónde.']]);
  j.quita('haba'); await j.ve('final');
  await j.di([
    ['engracia', 'Las nueve en punto. ¡A comer roscón!'],
    ['pura', 'Cuarenta y una estrellas y nata. Qué noche más completa.'],
    ['toni', 'Las guindas las he puesto yo. Todas. Las puedes contar.'],
    ['anselmo', 'Pues a mí este trozo me ha tocado durísimo…'],
    'Don Anselmo. No se lo trague.',
    ['anselmo', 'No puede ser.'],
    ['engracia', 'Novecientos euros, majestad.'],
    ['urraca', '¡Chac, chac, chac!'],
  ]);
  j.F.fin = 1; j.final(); return 'fin';
}

// ---------- Los sitios. caja: x, y, ancho y alto en píxeles del dibujo; pie: dónde se para Nina ----------
const mira = (...l) => (j) => j.di(l);
export const SITIOS = {
  tienda: { nombre: 'La tienda', ambiente: 'Huele a mantequilla y a problema.', suelo: [154, 174], lados: [20, 300], entra: { calle: [34, 158], obrador: [288, 158], inicio: [84, 164] }, cosas: [
    { id: 'estanteria', nombre: 'Estantería', caja: [92, 16, 166, 72], pie: [150, 156], toca: mira('Pan, colines y tarros de fruta escarchada. El de las guindas tiene la tapa mal puesta.') },
    { id: 'puerta', nombre: 'Salir a la calle', caja: [8, 50, 42, 90], pie: [32, 154], toca: (j) => j.ve('calle'), con: { lupa: mira('La cerradura no está forzada. Quien entró por aquí tenía llave.') } },
    { id: 'campanilla', nombre: 'Campanilla', caja: [18, 28, 22, 20], pie: [32, 156],
      toca: (j) => j.di(j.sabe('campanilla') ? ['La dejo con su papel dentro. Es una prueba.'] : ['La empujo con el dedo y hace «tof». Una campanilla no hace «tof».']),
      con: { lupa: async (j) => { await j.di(['Hay un papel metido dentro. Es un trozo del programa de la cabalgata, con media firma.', 'Alguien no quería que sonara.']); j.pista('campanilla'); } } },
    { id: 'reloj', nombre: 'Reloj', caja: [62, 22, 24, 24], pie: [76, 156], toca: mira('Las seis de la mañana. A las nueve se corta el roscón en la plaza.') },
    { id: 'engracia', nombre: 'Doña Engracia', caja: [160, 44, 42, 56], pie: [168, 158], toca: engracia,
      con: { haba: (j) => (j.F.explicado ? acaba(j) : j.di([['engracia', '¡Mi haba! ¿Quién la tenía? No, no me la des todavía. Primero quiero saber quién ha andado por mi obrador.']])),
        guinda: mira(['engracia', 'Esa es de las del roscón. ¿Quién la ha mordido así?'], 'Yo diría que no tiene dientes.'), lentejuela: mira(['engracia', 'Mía no es. Yo para trabajar voy de blanco.']), chocolate: mira(['engracia', 'Se enfría. Y Pura también.']), lupa: mira(['engracia', 'A mí no me mires, que tengo harina hasta en las pestañas.']) } },
    { id: 'vitrina', nombre: 'Vitrina', caja: [110, 110, 98, 32], pie: [150, 158], toca: mira('Palmeras, lazos y merengues. No falta ninguno. Los he contado dos veces, la segunda por gusto.') },
    { id: 'chocolatera', nombre: 'Chocolatera', caja: [211, 76, 23, 26], pie: [222, 158], toca: (j) => (j.F.quiereChoco && !j.F.chocolate ? pideChocolate(j) : j.di(['Chocolate recién hecho. Huele a que hoy no hay cole.'])) },
    { id: 'caja', nombre: 'Caja registradora', caja: [236, 72, 28, 30], pie: [246, 158], toca: mira('Está el cambio de ayer, entero. Quien vino no buscaba dinero.') },
    { id: 'timbre', nombre: 'Timbre', caja: [110, 86, 18, 15], pie: [120, 156], si: (j) => !j.tiene('timbre') && !j.F.toni, toca: async (j) => { j.suena('timbre'); await j.di([['engracia', 'Estoy a medio metro, hija. Llévatelo, anda, que a estas horas me retumba.']]); j.da('timbre'); } },
    { id: 'obrador', nombre: 'Entrar en el obrador', caja: [280, 40, 40, 98], pie: [292, 156], toca: (j) => j.ve('obrador') },
  ] },
  obrador: { nombre: 'El obrador', ambiente: 'Hace calor de horno y hay harina hasta en el techo.', suelo: [156, 174], lados: [14, 306], entra: { tienda: [24, 160], azotea: [214, 158] }, cosas: [
    { id: 'tienda', nombre: 'Volver a la tienda', caja: [0, 46, 24, 96], pie: [16, 158], toca: (j) => j.ve('tienda') },
    { id: 'horno', nombre: 'Horno', caja: [34, 38, 62, 98], pie: [66, 158], toca: mira('Lleva encendido toda la noche. Aquí dentro es agosto.') },
    { id: 'bandejas', nombre: 'Bandejas', caja: [108, 22, 72, 38], pie: [128, 158], toca: mira('Los roscones de encargo. Están todos y están enteros.') },
    { id: 'escalera', nombre: 'Subir a la azotea', caja: [204, 24, 26, 124], pie: [214, 157], toca: async (j) => { if (!j.F.toni) return j.di(['Toni duerme apoyado en la escalera. Si subo, se cae él y luego yo.']); await j.anima('sube'); return j.ve('azotea'); } },
    { id: 'claraboya', nombre: 'Claraboya', caja: [196, 0, 68, 22], pie: [206, 160], toca: mira('Está abierta de par en par. Cabría un gato, o yo si contengo la respiración.'), con: { lupa: mira('En el marco hay arañazos muy finos, de tres en tres.') } },
    { id: 'roscon', nombre: 'Roscón gigante', caja: [112, 92, 84, 32], pie: [150, 160],
      toca: (j) => j.di([j.sabe('hueco') ? 'Doce kilos de roscón y un agujero donde estaba el haba.' : 'Doce kilos de roscón. Entre la naranja y la guinda hay un agujero. Habría que mirarlo con la lupa.']),
      con: { lupa: async (j) => { if (j.sabe('hueco')) return j.di(['Ya lo he mirado bien. Y olido.']); await j.di(['El agujero es estrecho y acaba en punta. No son dedos, ni un cuchillo.', 'Falta la guinda que había encima. Y esto que brilla, pegado al azúcar… es una lentejuela.']); j.pista('hueco'); j.da('lentejuela'); j.pista('lentejuela'); } } },
    { id: 'huellas', nombre: 'Harina en el suelo', caja: [108, 154, 92, 18], pie: [104, 168],
      toca: (j) => j.di([j.sabe('huellas') ? 'Las huellas de la punta rizada. Mejor no las piso.' : 'Un saco pierde harina y alguien la ha pisado. Con la lupa se vería mejor.']),
      con: { lupa: async (j) => { await j.di(['Van de la puerta al roscón y vuelven. El zapato acaba en una punta rizada, como los de los cuentos.']); j.pista('huellas'); } } },
    { id: 'sacos', nombre: 'Sacos de harina', caja: [258, 92, 60, 48], pie: [278, 158], toca: mira('Uno tiene un agujero. Por eso está el suelo así.') },
    { id: 'toni', nombre: 'Toni', caja: (j) => (j.F.toni ? [238, 94, 26, 58] : [218, 102, 38, 50]), pie: [236, 160],
      toca: async (j) => { if (j.F.toni) return toni(j); await j.di(['¡Toni! Nada. Duerme como un saco de harina.', 'Haría falta algo que sonara mucho.']); j.F.toniVisto = 1; },
      con: { timbre: despierta, lupa: async (j) => { await j.di(['Tiene azúcar en la barbilla. Interesante.']); j.F.azucar = 1; if (!j.F.toni) j.F.toniVisto = 1; }, guinda: mira(['toni', 'Esa no es mía. Yo las mías me las como enteras.']) } },
  ] },
  calle: { nombre: 'La calle', ambiente: 'Nieva. La carroza está aparcada en doble fila.', suelo: [156, 174], lados: [12, 308], entra: { tienda: [212, 160] }, cosas: [
    { id: 'entrar', nombre: 'Entrar en la pastelería', caja: [194, 96, 36, 58], pie: [212, 157], toca: (j) => j.ve('tienda') },
    { id: 'escaparate', nombre: 'Escaparate', caja: [104, 96, 80, 42], pie: [144, 160], toca: mira('Los roscones del escaparate son de escayola. Lo sé por experiencia.') },
    { id: 'ventana', nombre: 'Ventana encendida', caja: [160, 34, 28, 30], pie: [172, 162], toca: mira('Mi cuarto. Desde la cama huelo los bollos, así que en realidad me ha despertado la panadería.') },
    { id: 'farola', nombre: 'Farola', caja: [59, 38, 18, 112], pie: [76, 160], toca: mira('La nieve de alrededor está muy pisada. Alguien ha dado vueltas aquí mucho rato, decidiéndose.') },
    { id: 'carroza', nombre: 'Carroza', caja: [0, 72, 54, 60], pie: [62, 164], toca: mira('La carroza de Gaspar. En el trono hay una bolsa de agua caliente y un taco de programas.') },
    { id: 'cartel', nombre: 'Programa de la cabalgata', caja: [250, 94, 28, 34], pie: [262, 160], toca: (j) => j.di([j.sabe('campanilla') ? 'Es el mismo papel que hay dentro de la campanilla. Lo reparte el ayuntamiento.' : 'Cabalgata a las seis de la tarde y roscón a las nueve de la mañana. «Corta el roscón: Gaspar».']) },
    { id: 'anselmo', nombre: 'Don Anselmo', caja: [24, 110, 32, 62], pie: [66, 168], toca: anselmo,
      con: { lentejuela: async (j) => { if (!j.F.anselmo) return anselmo(j); if (j.F['ans:lentejuela']) return j.di([['anselmo', 'Ya me la has enseñado. Y ya me ha dado vergüenza.']]); return aprieta(j, 'lentejuela', LENTEJUELA); }, lupa: mira('Una capa con lentejuelas, zapatos de punta rizada y cara de no haber dormido.'), chocolate: mira(['anselmo', '¿Es para mí?'], 'No.') } },
  ] },
  azotea: { nombre: 'La azotea', ambiente: 'Un frío tremendo y todas las estrellas.', suelo: [154, 174], lados: [14, 306], entra: { obrador: [104, 160] }, cosas: [
    { id: 'estrella', nombre: 'Estrella', caja: [106, 10, 28, 24], pie: [130, 162], toca: mira('Brilla muchísimo. O es una estrella o es un avión que tampoco ha dormido.') },
    { id: 'tendedero', nombre: 'Ropa tendida', caja: [114, 94, 86, 28], pie: [140, 156], toca: mira('Los calcetines están tan tiesos que se podría llamar a una puerta con ellos.') },
    { id: 'bajar', nombre: 'Bajar al obrador', caja: [34, 110, 72, 42], pie: [100, 156], toca: (j) => j.ve('obrador'), con: { lupa: mira('Arañazos finos en el marco, de tres en tres. Y una miga de roscón.') } },
    { id: 'chimenea', nombre: 'Chimenea', caja: [272, 78, 36, 62], pie: [276, 158], toca: mira('Está caliente: es la del horno. Buen sitio para pasar la noche, si eres pájaro.') },
    { id: 'nido', nombre: 'Antena', caja: [216, 34, 42, 74], pie: [234, 158], toca: (j) => j.di([j.F.cambio ? 'En el nido ahora manda una cucharilla de plata.' : j.sabe('nido') ? 'Ahí arriba está el haba. Trepar por la antena no es una opción: haría falta que la soltara ella.' : 'Hay un nido en lo alto. Desde aquí no se ve qué guarda dentro.']) },
    { id: 'patas', nombre: 'Marcas en la nieve', caja: [124, 160, 116, 13], pie: [126, 172],
      toca: (j) => j.di([j.sabe('patas') ? 'Pisadas de tres dedos, de la claraboya a la chimenea.' : 'Marcas muy pequeñas en la nieve. Para verlas bien necesito la lupa.']),
      con: { lupa: async (j) => { await j.di(['Son pisadas de tres dedos. Salen de la claraboya y van hasta la chimenea.', 'Ningún vecino tiene tres dedos. Bueno, el del cuarto, pero en la mano.']); j.pista('patas'); } } },
    { id: 'telescopio', nombre: 'Telescopio', caja: [138, 138, 28, 24], pie: [140, 164], toca: async (j) => { if (!j.F.chocoDado) { if (!j.F.pura) return pura(j); return j.di([['pura', 'Se mira y no se toca. Y tampoco se mira.']]); } if (j.F.cambio) return j.di(['Júpiter tiene rayas. Eso sí que es un misterio.']); await j.di(['Lo bajo un poco, hasta la antena.', 'En el nido hay un pendiente, la llave de un buzón… y algo amarillo, del tamaño de un haba.']); j.pista('nido'); } },
    { id: 'pura', nombre: 'Doña Pura', caja: [167, 106, 32, 56], pie: [204, 166], toca: pura, con: { chocolate: async (j) => { if (!j.F.pura) { j.F.pura = 1; j.conoce('pura'); } await daChocolate(j); }, guinda: mira(['pura', 'Eso lo ha picado un pájaro. Yo distingo un picotazo a cien metros.']), cucharilla: mira(['pura', 'Quédatela. O dásela a quien le haga más ilusión.']) } },
    { id: 'guinda', nombre: 'Algo rojo en la nieve', caja: [110, 150, 16, 13], pie: [116, 166], si: (j) => !j.tiene('guinda'), toca: async (j) => { await j.di(['Una guinda escarchada. Está helada y tiene un picotazo.']); j.da('guinda'); j.pista('guinda'); } },
    { id: 'urraca', nombre: 'Urraca', caja: (j) => (j.F.cambio ? [220, 26, 36, 18] : [254, 56, 36, 20]), pie: [262, 160],
      toca: async (j) => { j.suena('urraca'); j.F.urraca = 1; j.conoce('urraca'); await j.di([['urraca', '¡Chac, chac!'], j.F.cambio ? 'Está encantada con su cucharilla.' : 'Una urraca. Me mira los botones del abrigo como si fueran suyos.']); },
      con: { cucharilla: async (j) => { j.F.urraca = 1; j.conoce('urraca'); await cambiazo(j); }, lentejuela: async (j) => { j.F.urraca = 1; j.conoce('urraca'); await j.di(['Alarga el cuello. Mira la lentejuela, mira el nido y se queda donde está.', 'Le gusta lo que brilla, pero esto le parece poca cosa.']); }, guinda: async (j) => { j.F.urraca = 1; j.conoce('urraca'); await j.di(['La reconoce. Vaya si la reconoce.']); }, timbre: mira('Con eso solo conseguiría despertar a todo el edificio.') } },
    { id: 'haba', nombre: 'Algo que brilla', caja: [218, 150, 18, 14], pie: [220, 168], si: (j) => j.F.cambio && !j.tiene('haba') && !j.F.fin, toca: async (j) => { j.da('haba'); await j.di(['¡El haba de oro! Tiene un par de picotazos, como el roscón.', 'Ahora hay que explicarle a doña Engracia quién hizo qué.']); } },
  ] },
  final: { nombre: 'La plaza, a las nueve', ambiente: '', suelo: [160, 174], lados: [12, 308], entra: { tienda: [130, 172] }, cosas: [] },
};
export const NOCUELA = ['Eso no pega ni con azúcar glas.', 'Lo intento, pero no pasa nada.', 'Buena idea, mal sitio.'];

// Por dónde seguir: siempre lo siguiente que falta
export function siguiente(j) {
  const F = j.F, pruebas = ['lentejuela', 'huellas', 'campanilla'].filter((p) => j.sabe(p)).length;
  if (!j.sabe('hueco')) return 'Coge la lupa y mira con ella el roscón, en el obrador.';
  if (!j.sabe('huellas')) return 'En el obrador hay harina por el suelo. Mírala con la lupa.';
  if (!F.toni) return j.tiene('timbre') ? 'Usa el timbre con Toni.' : 'Toni no se despierta solo. En el mostrador de la tienda hay un timbre.';
  if (!F.confiesa) return pruebas < 2 ? 'La campanilla de la tienda no suena. Mírala con la lupa.' : 'Don Anselmo está en la calle, junto a la carroza. Enséñale lo que has encontrado.';
  if (!j.sabe('claraboya')) return 'Pregúntale a Toni quién abrió la claraboya.';
  if (!F.quiereChoco && !F.chocolate) return 'Sube a la azotea y pregúntale a doña Pura si ha visto a alguien.';
  if (!F.chocolate) return 'Doña Pura quiere un chocolate. Lo hace doña Engracia.';
  if (!F.chocoDado) return 'Llévale el chocolate a doña Pura antes de que se enfríe.';
  if (!j.sabe('nido')) return 'Doña Pura ya te deja mirar por el telescopio.';
  if (!F.cambio) return 'A la urraca le gusta lo que brilla. Ofrécele la cucharilla.';
  if (!F.explicado && !j.tiene('haba')) return 'Ha caído algo en la nieve, al pie de la antena.';
  if (!j.sabe('patas') && !j.sabe('guinda')) return 'Mira la nieve de la azotea, cerca de la claraboya.';
  if (F.explicado && !j.tiene('haba')) return 'El haba está en la nieve, al pie de la antena.';
  return 'Ya lo tienes todo. Cuéntaselo a doña Engracia.';
}
