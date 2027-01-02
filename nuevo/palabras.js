/* ===== De qué hablan los copys =====
   Lee cada copy y lo convierte en conceptos: «foto», «fotos», «fotografía» y «#Photography» son lo mismo; «Galaxy Z Fold8 Ultra» y «#GalaxyZFold8Ultra», también.
   Cada concepto vive en un tema. Lo que no está en la lista y se repite, y no es relleno ni un nombre propio, entra solo como «Más palabras»: así aparece lo que todavía nadie apuntó.
   Para enseñarle un concepto se agrega un renglón en TEMAS: nombre | formas de decirlo, sin acentos. Un espacio cuenta como «uno o más»; « ?», como «puede ir junto».
   Sin IA y sin mandar nada fuera: todo se cuenta aquí, en el navegador.

   PAL.de(o) → Set de llaves de una publicación · PAL.lee(texto) → llaves en orden · PAL.W(llave) → { w: nombre, t: tema } · PAL.marca(texto, llaves) → [[desde, hasta]] */
window.PAL = window.PAL || (() => {
  const fo = s => { const f = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return f.length === s.length ? f : [...s].map(c => { const z = c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return z.length === c.length ? z : z.slice(0, c.length).padEnd(c.length); }).join(''); };
  /* Mismo largo que el original: así se puede señalar la palabra en el texto tal como se escribió */
  const nor = s => ' ' + fo(s).replace(/https?:\/\/\S+|@[\w.]+|\bwww\.\S+/g, m => ' '.repeat(m.length)).replace(/[^a-z0-9+]/g, ' ') + ' ';
  const TEMAS = [
    ['eq', 'Equipos y lanzamientos', `
      Unpacked|(?:galaxy ?)?unpacked
      Plegables|plegables?|foldables?|welcome ?to ?foldables
      Televisores|smart ?tvs?|neo ?qled(?: ?[48]k)?|oled|samsung ?ai ?tv|samsung ?vision ?ai(?: ?tv| companion)?|the frame|television(?:es)?|tvs?|vision ?ai ?companion`],
    ['ca', 'Cámara y video', `
      Nightography|nightogr\\w+(?: ?video)?
      Super Steady|super ?steady(?: ?videos?)?
      Horizontal Lock|horizontal ?lock|bloqueo horizontal
      Photo Assist|photo ?assist
      Borrar objetos|object ?eraser|borrador de objetos|borra\\w* objetos
      Creative Studio|creative ?studio
      Best Face|best ?face
      200 MP|200 ?mp|200 megap\\w+
      Zoom|(?:space )?zoom(?: (?:de )?\\d+x)?|\\d+x
      Gran angular|(?:ultra )?gran angular|ultra ?wide
      Selfies|selfies?|dual ?recording|flex ?cam
      Fancam|(?:my ?)?fancams?
      Editar|edit\\w*|edicion\\w*|retoc\\w+|remaster\\w*
      Fotos|fotos?|fotograf\\w+|photos?|photography|phone ?photography|galeria
      Grabar video|videos?|grab\\w+
      Cámara|camaras?|cameras?|lentes?
      Capturar|captur\\w+|encuadre`],
    ['pa', 'Pantalla y diseño', `
      Privacidad|privacy ?display|pantalla ?(?:de ?|con )?privacidad|privacidad|privad[oa]s?|miradas(?: curiosas)?
      Multi Window|side ?by ?side(?: ?multi ?windows?)?|multi ?windows?|multiventana|ventanas|pantalla dividida
      Pantalla|pantallas?|displays?
      Ligero y delgado|liger\\w+|delgad\\w+|ultradelgad\\w+|grosor
      Titanio|(?:flex )?titani\\w+
      Desplegar|desplieg\\w+|despleg\\w+|doblar\\w*|se dobla
      Tamaño|tamanos?|bolsillos?|compact\\w+|cabe en
      Colores|color(?:es)?|violeta|lila|grafito
      S Pen|s ?pen
      Diseño|disen\\w+`],
    ['re', 'Batería, potencia y sonido', `
      Batería|baterias?|battery|carga rapida|cargador\\w*|larga duracion
      Rendimiento|rendimiento|potencia|potentes?|poderos\\w+|procesador\\w*|snapdragon|fluid[oa]\\w*|velocidad
      Resistencia|resisten\\w+|certificacion|en13319|ip68|buceo|bajo el agua|protec\\w+
      Sonido|hi ?fi(?: ?sound)?|sonidos?|audifonos?|cancelacion(?: activa)?(?: de ruido)?|ruido|musica|audio
      Actualizaciones|one ?ui(?: ?\\d+)?|actualizaci\\w+|siete anos|7 anos`],
    ['ia', 'IA y funciones', `
      Awesome Intelligence|awesome ?intelligence
      Circle to Search|circle ?to ?search(?: ?with ?google)?
      Now Nudge|now ?nudge
      Now Brief|now ?brief
      Gemini|(?:google )?gemini
      Audio Eraser|audio ?eraser|borrador de audio
      Head Gestures|head ?gestures?
      Quick Share|quick ?share|air ?drop
      Smart Switch|smart ?switch
      SmartThings|(?:hazlo ?con ?)?smart ?things
      Samsung Wallet|(?:samsung ?)?wallet
      Samsung Members|(?:samsung ?)members?
      Samsung Care+|samsung ?care ?\\+?
      Seguridad|(?:samsung ?)?knox\\w*|seguridad|fraudes?
      Traducir|traduc\\w+|interprete|idiomas?
      Productividad|note ?assist|notas|transcri\\w+|productividad|documentos|tareas|pendientes
      Galaxy AI|galaxy ?a[il]|ai ?phone|inteligencia artificial|ia|ai`],
    ['vi', 'Vida diaria', `
      Salud|samsung ?health(?: ?club)?|salud|bienestar|ritmo cardiaco
      Correr|running ?coach|running|corr(?:er|es|e|iendo|edor\\w*)|maraton\\w*
      Entrenar|entren\\w+|ejercicio|gym|fitness|habitos
      Dormir|suenos?|dormir|duerm\\w+|descans\\w+
      Viajes|viaj\\w+|vacacion\\w*|aventuras?|turist\\w+
      Casa|casa|hogar\\w*|electrodomest\\w+
      Familia|familia\\w*|mamas?|papas?|hij[oa]s?|abuel\\w+
      Amigos|amig[oa]s?|crew
      Trabajo y escuela|trabaj\\w+|oficina|escuela|clases|universidad
      Noche|noches?|nocturn\\w+
      Mascotas|mascotas?|perr[oa]s?|perrit\\w+|gat[oa]s?|gatit\\w+|lomit\\w+
      Comida|comida|cafe|cocin\\w+|recetas?|tacos?|antojo\\w*`],
    ['cu', 'Cultura y pasiones', `
      Fútbol|(?:modo )?futbol\\w*|football|partidos?|gol(?:es)?|estadios?|canchas?|jugadas?|la ?mejor ?vision ?del ?juego|porter[oi]\\w*|aficion\\w*
      BTS|bts(?: ?world ?tour)?(?: ?arirang)?(?: ?sponsor)?|arirang|army
      K-pop|k ?pop|k ?connection
      Corea|corean?[oa]?s?|k ?culture|cultura ?k|cultura ?coreana|korean ?culture|hallyu|k ?dramas?|doramas?
      Jacarandas|jacarandas?|galaxy ?bloom
      Conciertos|conciertos?|gira|escenario
      Gaming|gam(?:er|ers|ing|eplay)|dia ?del ?gamer|videojuegos?|pubg\\w*|play ?galaxy
      Regalos y Navidad|navid\\w+|regalos?|regalar\\w*|holidays?|gift ?ideas|ideas ?para ?regalos|compras ?navidenas|compras ?de ?fiestas|fiestas?
      Fechas especiales|dia ?(?:del ?nino|de ?la ?madre|de ?las ?madres|del ?padre|de ?muertos|del ?amor|de ?la ?mujer|mundial \\w+|mundial ?de ?la ?fotografia)|halloween|san valentin
      Cine y series|peliculas?|cine|movies?|epic ?movies ?unfolded|shortfilm
      México|mexic\\w+`],
    ['pi', 'Lo que pide', `
      Link en bio|link (?:en|de|in) (?:nuestr[oa] |la |el )?(?:bio|perfil)|en (?:nuestra |la )?bio|bio
      Comenta|coment\\w+|cuentanos|dinos|dejanos|diciendonos|responde|te leemos|leemos|etiqueta\\w*
      Regístrate|(?:pre ?)?registr\\w+
      Comparte|compart\\w+
      Guarda|guarda|guardalo|guardala
      Concursos|gana(?:r|te|s)?|premios?|particip\\w+|concursos?|ganador\\w*|reto|retos|(?:awesome ?)?challenge|terminos y condiciones|tyc|sorteos?
      Preventa|pre ?orden\\w*|pre ?venta|ordena(?: ahora)?
      Ofertas|hot ?sale|descuentos?|ofertas?|promoci\\w+|beneficios|canje|samsung ?week|buen ?fin
      Compra|compra\\w*|adquier\\w+|tiendas?|samsung com(?: mx)?
      Desliza|desliza\\w*|swipe
      Episodios|episodios?
      Conoce y descubre|conoce\\w*|descubr\\w+`],
    ['co', 'Cómo lo dice', `
      Hecho con Galaxy|with ?galaxy|team ?galaxy|explore ?galaxy|recobythepros
      Imagina|te imaginas|imagin\\w+
      Datos y mitos|sabias que|curiosidad\\w*|mitos?|secretos?|dato curioso
      Tips y pasos|paso \\d|pasos?|tutorial\\w*|aprend\\w+|tips?|trucos?|guias?|consejos?|tech ?tok
      Humor y memes|pov|jaja\\w*|memes?
      Unboxing|unboxing|primera impresion
      Recuerdos|recuerd\\w+|inolvidabl\\w+
      Momentos|momentos?|instantes?
      Fácil|facil\\w*|sencill\\w+|simple\\w*
      Exclusivo|exclusiv\\w+|premium|elegan\\w+
      Emoción|emocion\\w*|increibl\\w+|magia|magic\\w+|inspir\\w+
      Crear|crea|crear|creas|creatividad|creativ[oa]s?|creaciones
      Innovación|innova\\w+|futuro|tecnologia\\w*|evoluci\\w+
      Awesome|awesome
      Nuevo|nuev[oa]s?|presentamos|estren\\w+|novedades`],
    ['se', 'Precio y servicio', `
      iPhone y Apple|i ?phones?|apple|ios
      Precio|precios?|car[oa]s|barat\\w+|cuestan?|costos?
      Servicio y garantía|servicios?|garantias?|soporte|reparaci\\w+|envios?|entregas?|paqueter\\w+
      Fallas|lineas? verdes?|fallas?|falla`]];
  const TN = Object.fromEntries(TEMAS.map(t => [t[0], t[1]])); TN.mp = 'Más palabras';
  const V = new Map(), alts = [], ids = [], add = (w, t, rx) => { const k = 'c:' + fo(w).trim(); V.set(k, { k, w, t }); ids.push(k); alts.push(rx); };
  const sp = r => r.replace(/ \?/g, ' *').replace(/ (?!\*)/g, ' +');
  /* Equipos: el nombre se arma con lo que trae el copy, así que el próximo modelo entra solo */
  ids.push('P'); alts.push(sp('(?:samsung ?)?(?:galaxy ?)?(?:(?:z ?)?(?:tri)?(?:fold|flip) ?\\d*(?: ?ultra(?= )| ?fe(?= ))?|s2\\d(?: ?ultra| ?fe| ?edge| ?plus| ?\\+)?|a\\d\\d|tab(?: ?[sa]\\d+)?(?: ?ultra| ?fe| ?lite| ?\\+)?|watch ?(?:ultra ?\\d?|\\d+ ?(?:classic|ultra)?)?|buds ?\\d*(?: ?pro| ?fe| ?core)?|book ?\\d*(?: ?pro| ?ultra| ?360)?|ring|xr)(?: series)?'));
  const equipo = m => { const z = m.replace(/samsung|galaxy|series| /g, ''), c = s => s.replace(/^./, a => a.toUpperCase()), suf = (/(ultra\d?|fe|edge|plus|\+|pro|classic|lite|core|360)$/.exec(z) || [''])[0], n = (/\d+/.exec(z.replace(/360$/, '')) || [''])[0]; let w, fam;
    if (/fold|flip/.test(z)) { fam = /flip/.test(z) ? 'Flip' : 'Fold'; w = `Z ${/^tri|ztri/.test(z) ? 'Tri' : ''}${fam}${n}`; } else if (/^s2/.test(z)) { fam = 'S'; w = `S${n}`; } else if (/^a\d/.test(z)) { fam = 'A'; w = `A${n}`; } else if (/^tab/.test(z)) { fam = 'Tab'; const k = /tab([sa]\d+)/.exec(z); w = `Tab${k ? ' ' + k[1].toUpperCase() : ''}`; }
    else if (/^watch/.test(z)) { if (/ultra/.test(z)) return `Watch Ultra${n}`; w = `Watch${n}`; } else if (/^buds/.test(z)) w = `Buds${n}`; else if (/^book/.test(z)) w = `Book${n}`; else return z === 'xr' ? 'Galaxy XR' : 'Galaxy Ring';
    return w + (suf ? (suf === '+' ? '+' : ' ' + (suf === 'fe' ? 'FE' : c(suf))) : ''); };
  /* De lo más preciso a lo más general: «Galaxy AI» no se come a «Awesome Intelligence», ni «Pantalla» a la de privacidad */
  TEMAS.forEach(([t, , l]) => l.trim().split('\n').forEach(r => { const i = r.indexOf('|'); add(r.slice(0, i).trim(), t, sp(r.slice(i + 1).trim())); }));
  /* El nombre de la marca no dice nada: se salta, y con él lo que solo es firma */
  ids.push(''); alts.push(sp('samsung ?mexico|samsung ?partner|samsung ?shorts|content ?native|all ?about ?galaxy|samsung|galaxy|publicidad|partner'));
  const RX = new RegExp(' (?:' + alts.map(a => `(${a})`).join('|') + ')(?= )', 'g');
  const STOP = new Set((typeof CP_STOP !== 'undefined' ? [...CP_STOP] : []).concat(`usando usar usas usa usalo llegar llega llego llegan crees creer creemos necesitas necesita necesitar quieres quiere quieras quiero querer encontrar encuentra encontro encontraste disfruta disfrutar disfrutando disfrutes lleva llevar llevas lleven dejar deja dejas toma tomar tomas tomo ayuda ayudarte ayudar ayudan sigue seguir siguiente siguientes viene vienen venir vamos vemos ver ves visto sabe sabes saber saben gusta gustan gustaria gusto parte forma formas manera maneras cosa cosas lugar lugares tipo mundo tiempo momento vida persona personas gente lado lados punto puntos completo completa completamente totalmente perfecto perfecta perfectos perfectas perfectamente ideal real realmente incluso ademas durante mientras despues aunque entonces luego apenas casi hacia segun ambos varios varias distintas distintos diferentes diferente primer primera primero primeros primeras ultimo ultima ultimos dos tres cuatro cinco siete mil millones segundo segundos minutos horas hora anos ano meses mes semana semanas dias enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre lunes martes miercoles jueves viernes sabado domingo grande grandes gran pequeno pequena mayor maximo maxima minimo alta alto baja larga largo corta listo lista listos listas contigo conmigo tus gracias hola favor bienvenido preparate disponible disponibles junto juntos cualquier cualquiera dondequiera quieran quienes seria fuera dentro cerca lejos arriba abajo traves permite permiten ofrece ofrecer ofrecen tenga tengas tengan tuvo tuviste hizo hecho hecha haciendo haz hazlo hacerlo dale dar dado das pasa pasar pasan pase paso queda quedar sale salir salio entra entrar empieza empezar comienza comienzo termina final inicio sea estes estar estas estaba estamos vive vivir vives viven siente sentir sentirte cambia cambiar convierte convertir vuelve volverse volver elige elegir prueba probar busca buscas buscar esperas esperar espera piensa pensar parece igual gran gusta necesitas detalle detalles nivel linea serie series modo versiones version opcion opciones informacion contenido contenidos celular celulares telefono telefonos smartphone smartphones dispositivo dispositivos equipo equipos phone mobile features feature funcion funciones experiencia experiencias consulta condiciones terminos hashtag hashtags post posts reel instagram facebook youtube tiktok redes sociales perfil cuenta disfrutalo descubrelo conocelo ahora aun sino ante bajo tal demasiado bastante especial especiales verdadero autentico manos mano ojos cuerpo toque frente the and with your you for from this that new now one all more best captured series not are its when was has have atte incluya confirmen sigan pueda puedas podras podemos podria poder posible mejora mejorar mejorada permitira faltar falta simplemente directamente facilmente literalmente segura seguro segura tuvieras quedo mantener mantiene manten mantente lleno llena adapta acompana acompanarte combina activa activar funciona funcionan controla controlar siempre estara estilo ritmo vista resultado resultados razon razones manera nombre idea ideas importa importante opinas preocuparte preocupes pierdas perder sumergete vistazo atencion inmediato llevamos traemos trae traer dicen dice decir digas llama llaman misma mismos mostrar muestra muestrale creado sido vayas estoy atreven usarias sube bueno buena unico ningun ninguna justo estandar quedan reune quiera propias propio propios harias sabemos tenemos hicieron darle verlo olvides encanta necesites tenia podran estuvieran cumple cuentan siguen aparece encontraron verias habia tengo necesito hemos somos ponen resto incluye merecen merece eliges encarga damos sugiere esperan fueron pronto ella todavia alguien principal actual verdadera correcta lograste resulta empezo llegues abordar llegado vale pena bienvenida proximo proxima oficial caja aqui activa accion gane urge aprovecha aprovechar quedate buen incluir llevarte ocho utiliza previa detengas obtener creen hicimos consultar`.split(/\s+/)));
  const raiz = w => w.replace(/([bcdfghjklmnpqrstvwxyz])es$/, '$1').replace(/([aeio])s$/, '$1').replace(/([^aeiou])[ao]$/, '$1');
  /* Un texto en conceptos, en el orden en que salen. Del copy se leen los primeros 400 caracteres (los de YouTube siguen con preguntas frecuentes) y todos los hashtags */
  function trozos(txt) { const t = nor(txt), out = []; let m, libre = t; RX.lastIndex = 0; while ((m = RX.exec(t))) { let j = 1; while (m[j] === undefined) j++; let k = ids[j - 1]; const a = m.index + 1, b = a + m[j].length; libre = libre.slice(0, a) + '\u0001'.repeat(b - a) + libre.slice(b); if (k === 'P') { const w = equipo(m[j]); k = 'c:' + fo(w); V.has(k) || V.set(k, { k, w, t: 'eq' }); } if (k) out.push([k, a - 1, b - 1]); }
    return { out, libre }; }
  const corto = c => c.length > 400 ? c.slice(0, 400) + ' ' + (c.slice(400).match(/#[\p{L}\p{N}_]+/gu) || []).join(' ') : c;
  const HT = /#[\p{L}\p{N}_]{2,}/gu, EM = /\p{Extended_Pictographic}/gu, NOEM = /[♀♂©®™0-9#*↗↘→⬇️]/;
  let listo = false, RA = new Map(); const SIN = new Set();
  /* Una vuelta por todos los copys de la base: los conceptos de cada uno y las palabras sueltas que se repiten.
     Una palabra que casi siempre va con mayúscula a media frase es un nombre (de una persona, de un lugar): no entra */
  const C = new Map(), pend = []; let ia = 0;
  function unaP(o) { if (!o.copy || o.copy.length < 3) { o._pa = SIN; return; } const c = corto(o.copy), z = trozos(c), s = new Set(z.out.map(x => x[0])), su = new Map(), lb = z.libre; let m; const w = /[a-z]{4,}/g;
      const ht = []; c.replace(HT, (q, i) => { ht.push([i + 1, i + 1 + q.length]); return q; });
      while ((m = w.exec(lb))) { const r = raiz(m[0]), i = m.index; if (r.length < 4 || STOP.has(m[0]) || STOP.has(r) || /[\u0001+0-9]/.test(lb[i - 1] + lb[i + m[0].length]) || ht.some(h => i >= h[0] && i <= h[1])) continue; const or = c.slice(i - 1, i - 1 + m[0].length), ini = i < 3 || /(?:^|[.!?¡¿:\n\r“"«(]|\p{Extended_Pictographic}\uFE0F?)\s*$/u.test(c.slice(0, i - 1)); let e = C.get(r); if (!e) C.set(r, e = { n: 0, may: 0, med: 0, f: new Map() }); if (!su.has(r)) { su.set(r, 1); e.n++; } if (!ini) { e.med++; /^\p{Lu}/u.test(or) && e.may++; } const l = or.toLowerCase(); e.f.set(l, (e.f.get(l) || 0) + 1); }
      (c.match(HT) || []).forEach(h => { const k = fo(h); if (/^#(?:samsung|galaxy|samsungmexico)$/.test(k)) return; s.add(k); const v = V.get(k) || V.set(k, { k, w: h, t: '#', f: new Map() }).get(k); v.f && v.f.set(h, (v.f.get(h) || 0) + 1); });
      (o.copy.match(EM) || []).forEach(e => { if (NOEM.test(e)) return; const k = 'e:' + e; s.add(k); V.has(k) || V.set(k, { k, w: e, t: 'e' }); });
      o._pa = s; pend.push([s, su]); }
  function arma() { if (listo) return; while (ia < P.length) unaP(P[ia++]); listo = true;
    V.forEach(v => { if (v.f) { v.w = [...v.f].sort((a, b) => b[1] - a[1])[0][0]; delete v.f; } });
    const ok = new Map(); C.forEach((e, r) => { if (e.n < 5 || e.med >= 2 && e.may / e.med > .6) return; const k = 'o:' + r, w = [...e.f].sort((a, b) => b[1] - a[1])[0][0]; V.set(k, { k, w, t: 'mp' }); ok.set(r, k); RA.set(r, k); });
    pend.forEach(([s, su]) => su.forEach((_, r) => { const k = ok.get(r); k && s.add(k); })); C.clear(); pend.length = 0; }
  /* Lo mismo, en pedacitos de unos milisegundos: en un teléfono, leer toda la base de un jalón detiene la página */
  const poco = async () => { while (!listo && ia < P.length) { const t = performance.now(); while (ia < P.length && performance.now() - t < 7) unaP(P[ia++]); await new Promise(r => setTimeout(r, 0)); } arma(); };
  const de = o => { arma(); return o._pa || SIN; };
  /* Las frases se buscan solo cuando alguien las pide. Una frase empieza y termina donde el copy hace pausa (o junto a un conector), así sale completa y no en pedazos:
     de varias que se contienen queda la más larga que se repite casi igual. «Conoce más en link de bio» y «…en el link de la bio» son la misma: la llave no lleva artículos ni preposiciones */
  let conF = false; const S1 = t => new Set(t.split(' ')), F_SIG = S1('y e o que para con si cuando donde porque como cual cuales pero mientras desde hasta en a al sin'), F_ANT = S1('y e o pero que para'), F_INI = S1('de del e o u y que al ha han son se le les lo'), F_LLA = S1('a al ante de del el en la las los lo por un una unos unas'),
    F_FIN = S1('a al ante con contra de del desde durante e el ella en entre es ha han hasta la las le les lo los mas mi mis muy ni no nos o para pero por porque que se si sin sobre son su sus tan te tu tus u un una unos unas y ya como cuando donde este esta estos estas ese esa cual cuales tambien usando usa hashtag hashtags tuya captured by');
  const llaveF = f => f.filter(z => !F_LLA.has(z)).join(' '), PAUSA = /[.…](?=\s|$)|[!?¡¿|;:\n\r()"“”«»•*]|\s[-–—]\s|\p{Extended_Pictographic}/u;
  const nombre = w => { const t = trozos(w).libre.split(/[^a-z]+/).filter(z => z && !F_FIN.has(z) && z.length > 1); return !t.length || w.split(/\s+/).every(z => /^[\p{Lu}\d]/u.test(z) || F_FIN.has(fo(z))) && w.split(/\s+/).length < 5; };
  function frases() { if (conF) return; conF = true; arma(); const C = new Map(), L = []; P.forEach(o => { if (o._pa === SIN || !o._pa) return; const s = new Map(), c = o.copy.length > 400 ? o.copy.slice(0, 400).replace(/\s\S*$/, '') : o.copy;
      c.replace(HT, ' | ').replace(/https?:\/\/\S+|@\S+/g, ' | ').split(PAUSA).forEach(tr => { const w = [], co = new Set(); let m; const rx = /[\p{L}\p{N}+]+(?:[-'’./][\p{L}\p{N}]+)*|,/gu; while ((m = rx.exec(tr))) m[0] === ',' ? co.add(w.length) : w.push(m[0]); const f = w.map(z => fo(z).trim()), N = w.length;
        for (let i = 0; i < N; i++) { const a = !i || co.has(i); if (!a && !F_ANT.has(f[i - 1]) || F_INI.has(f[i]) || i && /ndo(?:nos|me|te|lo|la)?$/.test(f[i])) continue; for (let n = 2; n < 19 && i + n <= N; n++) { const j = i + n, b = j === N || co.has(j); if (!b && !F_SIG.has(f[j]) || F_FIN.has(f[j - 1]) || n < 3 && !(a && b)) continue; const k = llaveF(f.slice(i, j)); if (!k.includes(' ') || s.has(k)) continue; let t = ''; for (let q = i; q < j; q++) t += (q > i ? co.has(q) ? ', ' : ' ' : '') + w[q]; s.set(k, [t, a, b]); } } });
      s.forEach(([t, a, b], k) => { let e = C.get(k); if (!e) C.set(k, e = { n: 0, a: 0, b: 0, f: new Map() }); e.n++; a && e.a++; b && e.b++; e.f.set(t, (e.f.get(t) || 0) + 1); }); L.push([o, s]); });
    const todo = [...C].filter(([, e]) => e.n >= 3 && e.a >= e.n * .5 && e.b >= e.n * .34).sort((a, b) => b[0].length - a[0].length), ok = new Map();
    todo.forEach(([k, e]) => { for (const [j, z] of ok) if (z.n >= e.n * .6 && (' ' + j + ' ').includes(' ' + k + ' ')) return; const w = [...e.f].sort((a, b) => b[1] - a[1])[0][0]; if (nombre(w) || /^(?:vigencia|consulta terminos)|^\S+ (?:al )?\d+$/.test(k)) return; ok.set(k, { n: e.n, w, fs: [...e.f.keys()] }); });
    ok.forEach((e, k) => V.set('f:' + k, { k: 'f:' + k, w: cap1(e.w), t: 'f', fs: e.fs })); L.forEach(([o, s]) => s.forEach((_, k) => ok.has(k) && o._pa.add('f:' + k))); }
  const cap1 = t => t.replace(/^\p{Ll}/u, c => c.toUpperCase());
  /* Un texto escrito a mano: los conceptos y las palabras que ya tienen historia, en orden */
  function lee(txt) { arma(); const z = trozos(txt), a = z.out.slice(); let m; const w = /[a-z]{4,}/g; while ((m = w.exec(z.libre))) { const k = RA.get(raiz(m[0])); k && a.push([k, m.index - 1, m.index - 1 + m[0].length]); } return [...new Set(a.sort((x, y) => x[1] - y[1]).map(x => x[0]))]; }
  function marca(txt, keys) { const K = new Set(keys), a = []; const z = trozos(txt); z.out.forEach(x => K.has(x[0]) && a.push([x[1], x[2]])); let m; const w = /[a-z]{4,}/g; while ((m = w.exec(z.libre))) K.has(RA.get(raiz(m[0]))) && a.push([m.index - 1, m.index - 1 + m[0].length]); const f = fo(txt); keys.forEach(k => { const v = V.get(k); if (v && v.fs) { v.fs.forEach(t => { const r = new RegExp(fo(t).trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean).join('[^\\p{L}\\p{N}]+'), 'gu'); let x; while ((x = r.exec(f))) a.push([x.index, x.index + x[0].length]); }); return; } const q = k[0] === '#' ? k : /^[fe]:/.test(k) ? k.slice(2) : ''; if (!q) return; const h = k[0] === 'e' ? txt : f; let i = -1; while ((i = h.indexOf(q, i + 1)) >= 0) a.push([i, i + q.length]); });
    a.sort((x, y) => x[0] - y[0]); return a.reduce((r, x) => { const u = r[r.length - 1]; u && x[0] <= u[1] ? (u[1] = Math.max(u[1], x[1])) : r.push([...x]); return r; }, []); }
  /* Cuántas publicaciones de una lista usan cada concepto y cómo les va contra lo normal de su red y formato */
  function cuenta(list, key = 'ix', f = k => /^[co]:/.test(k)) { arma(); const M = new Map(); let n = 0; list.forEach(o => { const s = de(o); if (!o.copy) return; n++; s.forEach(k => { if (!f(k)) return; let e = M.get(k); if (!e) M.set(k, e = []); e.push(o); }); }); return { n, L: [...M].map(([k, l]) => ({ ...V.get(k), n: l.length, r: median(l.map(o => o[key]).filter(v => v != null)), l })).sort((a, b) => b.n - a.n) }; }
  return { TEMAS: TEMAS.map(t => [t[0], t[1]]), TN, W: k => V.get(k), V, de, lee, marca, frases, cuenta, fo, arma, poco, ya: () => listo };
})();
