---
titulo: Me está gustando Paseo
resumen: Cómo se usa Paseo para tener varios agentes trabajando a la vez, con un ejemplo.
fecha: 2026-12-22
---

De los [editores con agentes](/blog/editores-con-agentes/) que conté hace unos días, el que me está gustando es [Paseo](https://paseo.sh/). Hoy explico cómo se usa, con un ejemplo pequeño.

El ejemplo es la web de una panadería inventada, con dos páginas y poco más. Hay que hacer dos cosas: poner el horario en la página de contacto y poner precio a los panes. Se las vamos a encargar a dos agentes a la vez.

## Antes de empezar

Paseo no trae su propia IA. Usa los agentes que ya tengas en el ordenador, como Claude Code, Codex u OpenCode. Así que primero instala uno y entra con tu cuenta. Si es Claude Code, lo que hagas desde Paseo gasta de tu plan de siempre, no se paga aparte.

Después descarga la app de [paseo.sh/download](https://paseo.sh/download). La hay para Mac, Windows y Linux, y también para el móvil. No te pide crear ninguna cuenta.

Está en español, pero la traducción tiene cosas raras. Al botón de hacer un commit, que es guardar los cambios en Git, lo llama «Comprometerse». Cuando lo veas, ya sabes qué es.

## Cada tarea en su espacio

Lo primero es añadir la carpeta de tu proyecto. Luego creas un espacio de trabajo para cada tarea. Ahí dentro está todo lo de esa tarea: la conversación con el agente, los archivos, la terminal y los cambios.

<figure>

![Pantalla de Paseo para crear un espacio de trabajo, con el menú que pregunta dónde va a trabajar el agente](./img/paseo-nuevo.webp)

<figcaption>Al crear un espacio eliges dónde va a trabajar el agente.</figcaption>
</figure>

Al crearlo te da a elegir entre tres cosas:

- «Directorio del proyecto» trabaja en tu carpeta tal cual.
- «Nuevo worktree» hace una copia aparte del proyecto, con su propia rama de Git.
- «Worktree existente» usa una copia que ya tuvieras hecha.

Si vas a tener varios agentes a la vez, elige «Nuevo worktree». Así ninguno pisa lo que está haciendo otro y tu carpeta se queda como estaba.

Luego eliges el agente y el modelo, y escribes lo que quieres. Para el horario, el encargo fue este:

> Añade a contacto.html el horario de la tienda: de lunes a sábado de 8 a 14 y de 17 a 20. Ponlo en una tabla sencilla con su estilo en estilos.css.

Mientras trabaja, creas otro espacio y le encargas a otro agente lo de los precios. En la barra de la izquierda están los dos, y ahí ves cuál ha terminado.

## Revisar lo que ha hecho

El del horario tardó 32 segundos. Pero que diga que ha terminado no quiere decir que esté bien, así que toca mirarlo. Para eso está la pestaña «Cambios». En verde sale lo que ha añadido y en rojo lo que ha quitado.

<figure>

![Los cambios de contacto.html en Paseo, con la tabla del horario en verde](./img/paseo-cambios.webp)

<figcaption>Los cambios del agente. Con el botón + dejas un comentario en esa línea.</figcaption>
</figure>

Si algo no te convence, dejas un comentario en la línea o se lo escribes en el chat, y sigue desde donde estaba.

En el mismo espacio puedes abrir una terminal para arrancar la web. La app de escritorio trae también un navegador, así que la puedes ver sin salir de Paseo.

Cuando está bien, haces el commit y lo juntas con el resto del proyecto. Después archivas el espacio y Paseo borra esa copia. Guarda los cambios antes de archivarlo.

## Desde el móvil

Los agentes están en el ordenador y el móvil solo se conecta a él. Puedes encargar algo, irte y mirar luego cómo va. Eso sí, el ordenador tiene que seguir encendido.

<figure class="movil">

![La misma conversación de Paseo en una pantalla de móvil](./img/paseo-movil.webp)

<figcaption>La misma tarea en una pantalla de móvil.</figcaption>
</figure>

Para conectarlo, en el ordenador abre los ajustes, busca tu equipo y entra en «Dispositivos». Con «Emparejar un dispositivo» te sale un código QR y lo lees con el móvil. Cualquiera que tenga ese código puede entrar en tu Paseo, así que trátalo como una contraseña.

Y si ya usas [Tailscale](/blog/como-usar-tailscale/), en ese mismo sitio lo puedes activar y conectar el móvil directamente.

## Desde la terminal

Lo mismo se puede hacer escribiendo:

```bash
paseo run --provider claude --new-workspace worktree "Pon el horario en la página de contacto"
paseo ls
```

La primera orden crea una copia del proyecto y pone al agente a trabajar en ella. La segunda te enseña los agentes que tienes y cómo va cada uno.

Si solo usas un agente de vez en cuando, con la terminal te apañas. Paseo tiene sentido cuando empiezas a tener varios a la vez.
