---
name: escribir-blog
description: Tono, reglas y pasos para escribir en el blog de ramonmenor.es (src/content/blog/). Úsala siempre que haya que escribir, corregir, acortar, titular o publicar una entrada, post o borrador del blog, aunque solo se pida «escribe algo sobre X para la web». Úsala también cuando Ramón dé una regla, una condición o una queja sobre cómo suena el texto, para apuntarla aquí.
---

# Escribir en el blog de Ramón

Las entradas van firmadas por Ramón. Quien las lee tiene que oírle a él, no a un redactor ni a una IA.

## Reglas de Ramón

Las ha dado él y mandan sobre todo lo demás de este documento. Si dos chocan, vale la más reciente.

1. **Escribe como si hablara yo.** Que suene natural. No soy experto en escribir y estoy empezando. *(27-12-2026)*

### Cuando dé una regla nueva

Apúntala en esta lista antes de seguir con el texto, con sus palabras y la fecha. Vale igual si llega como corrección («esto no lo diría así»): saca la regla que hay detrás y apúntala. Si cambia una anterior, edítala en vez de dejar dos que se contradigan. Después, repasa la entrada que esté en marcha con la regla nueva.

## Cómo suena

Esto es la interpretación de la regla 1. Si Ramón corrige algo, cámbialo aquí.

- Primera persona y castellano de España, como quien se lo cuenta a un conocido.
- Frases cortas y palabras corrientes. Si hace falta un término técnico, explícalo en pocas palabras la primera vez.
- Se puede empezar una frase por «Y» o «Pero», dudar o reconocer que algo no se sabe. Lo que no cabe es hacerse el torpe: está empezando a escribir, no a programar.
- Sin adornos ni faltas a propósito. Natural no es descuidado.
- Cuenta cosas concretas: qué se hizo, qué falló, cómo quedó. Una entrada corta que dice algo gana a una larga.

| Suena a otro | Suena a Ramón |
|---|---|
| En este artículo exploraremos cómo optimizar el flujo de trabajo | Os cuento cómo lo hago yo |
| Soy un apasionado del desarrollo con una sólida trayectoria | Soy desarrollador web. Llevo en esto desde 2006 |
| No es solo un blog, es un viaje de aprendizaje | Voy a ir contando lo que haga |
| Una solución potente, intuitiva y versátil | Sirve para dividir la cuenta de una cena |

Delatan un texto de IA, así que evítalos: las rayas largas para meter incisos, los grupos de tres adjetivos, «no es X, sino Y», las preguntas retóricas para enganchar, los emojis, las listas con la primera frase en negrita, y cerrar con una moraleja o con «¡nos leemos!».

## No inventar

Es lo más importante después de las reglas, porque lo que se publique lo estará afirmando él.

- Usa lo que diga Ramón y lo que se pueda comprobar en el repo: el CV (`src/pages/cv.astro`), el código y el historial de git.
- Opiniones, motivos, anécdotas y planes salen de él. Si la entrada los necesita y no los ha dado, pregúntale. Si prefieres dejar una suposición en el borrador, dile cuál es al entregarlo.
- Los datos que cambian (cuántas apps, cuántos juegos) van aproximados: «casi veinte».
- Pregunta antes de mencionar dónde vive, familia, salud, creencias, dinero, clientes o dónde trabaja, aunque aparezca en el repo. El repositorio es público: no apuntes nada de eso tampoco en este documento.

## Capturas

Si la entrada habla de un programa, enséñalo. Ramón las pidió para la de los editores.

- Van en `src/content/blog/img/`, en WebP y con 1600 px de ancho como mucho. Se ponen con `<figure>`, la imagen en Markdown entre líneas en blanco y `<figcaption>`. Copia el formato de `me-esta-gustando-paseo.md`. Para una pantalla de móvil, `<figure class="movil">`.
- Haz las capturas con un proyecto inventado y una carpeta personal aparte (`env -i HOME=…`), nunca con sus proyectos. Antes de guardarlas, mira que no salgan su usuario, el nombre del equipo, rutas, direcciones IP ni clientes.
- Si el programa no está instalado o no se puede capturar sin enseñar lo suyo, usa la imagen oficial del proyecto si su licencia lo permite, y dilo en el pie.

## Pasos

1. Lee las dos o tres últimas entradas de `src/content/blog/`, para no repetirte y mantener la voz.
2. Si faltan datos, pregunta lo justo: qué quiere contar y qué le pareció. Con dos o tres ideas suyas suele bastar.
3. Crea `src/content/blog/<direccion-corta>.md` a partir de `_plantilla.md`, con `borrador: true`. El título, como lo diría él. El resumen, una frase sin vender nada.
4. Léela en voz alta, frase a frase. La que no dirías hablando, cámbiala.
5. Comprueba que los enlaces abren y que se ve bien en `/blog/<direccion-corta>/` con `npm run dev`. Las apps se enlazan con `/index.html` al final, porque en desarrollo la carpeta sola no abre.
6. Enséñasela con la lista de lo que has supuesto.
7. Se publica cuando lo diga él: quita `borrador: true`, pon la fecha del día (o la que él haya dicho) y súbelo a `main`, que es lo que publica la web. Un borrador subido a GitHub no sale en la web, pero cualquiera puede leerlo allí.
