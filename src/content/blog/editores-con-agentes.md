---
titulo: Cinco editores para trabajar con agentes
resumen: Qué hace cada uno de estos cinco, OpenCode, OpenChamber, Orca, Herdr y Paseo.
fecha: 2026-12-08
---

En la [primera entrada](/blog/hola-soy-ramon/) conté que casi todo lo hago con ayuda de la inteligencia artificial. Hoy voy con los programas que hay para trabajar así, porque han salido muchos en poco tiempo y es fácil liarse con los nombres.

Primero, qué es un agente. Es una IA a la que le pides algo y lo hace ella en tu ordenador: lee los archivos, los cambia y prueba si funciona. Claude Code y Codex son dos de los más conocidos.

Con un agente te apañas en una terminal, que es la ventana donde se escriben órdenes. El lío viene cuando tienes tres o cuatro a la vez y ya no sabes cuál ha terminado y cuál te está esperando.

Los llamo editores para entendernos, aunque casi ninguno es un editor de código como los de siempre. Cuatro los tengo instalados. OpenChamber todavía no, así que de ese cuento lo que he leído.

## OpenCode

[OpenCode](https://opencode.ai/) es distinto a los demás, porque es el propio agente. Se usa en la terminal y también tiene una app de escritorio, que de momento está en beta. No te ata a una marca: conectas el proveedor de IA que quieras y eliges el modelo.

Tiene dos modos y se pasa de uno a otro con el tabulador. Uno hace los cambios. El otro mira el código y te propone un plan sin tocar nada, que viene bien cuando no conoces el proyecto.

<figure>

![OpenCode en la terminal: ha leído los archivos de una web y propone cómo añadir un horario](./img/opencode.webp)

<figcaption>OpenCode en modo plan, contestando cómo pondría un horario en una web de ejemplo.</figcaption>
</figure>

## OpenChamber

[OpenChamber](https://openchamber.dev/) empezó como una forma de usar OpenCode con ventanas y botones. La app de escritorio ya lo trae dentro, así que no hay que instalarlo aparte. También se puede abrir en el navegador, en VS Code y en el móvil.

Una cosa curiosa es que puedes darle la misma tarea a varios modelos, hasta cinco, y quedarte con el resultado que más te guste.

<figure>

![Ventana de OpenChamber con la lista de sesiones a la izquierda y la conversación en el centro](./img/openchamber.webp)

<figcaption>OpenChamber. La imagen es de su página, porque no lo tengo instalado.</figcaption>
</figure>

## Orca

[Orca](https://orca.dev/) sirve para tener varios agentes trabajando a la vez. Pones los que ya uses, como Claude Code, Codex u OpenCode, con tu propia suscripción.

Cada tarea puede ir en su propia copia del proyecto, para que los agentes no se pisen. En Git eso se llama «worktree». Luego revisas los cambios allí mismo, y si algo no te convence dejas una nota en esa línea y se la mandas al agente.

<figure>

![Orca con los cambios de un archivo a la izquierda, una nota en la línea 27 y el agente trabajando a la derecha](./img/orca.webp)

<figcaption>Una nota en una línea, en Orca. La imagen también es de su página.</figcaption>
</figure>

## Herdr

[Herdr](https://herdr.dev/) va entero dentro de la terminal. Divides la ventana en paneles y pones un agente en cada uno. Él te marca cuál está trabajando, cuál está parado y cuál necesita que le contestes.

Si cierras la ventana, los agentes siguen a lo suyo. Vuelves a escribir `herdr` y ahí están. Si lo que haces es reiniciar el ordenador, te recupera los paneles, pero lo que estuviera a medias se corta.

<figure>

![Herdr con dos paneles, un agente trabajando en el de la izquierda y otro que ya ha terminado en el de la derecha](./img/herdr.webp)

<figcaption>Dos agentes en Herdr. El de la izquierda sigue trabajando y el de la derecha ya ha acabado.</figcaption>
</figure>

## Paseo

[Paseo](https://paseo.sh/) se parece a Orca: varios agentes a la vez, cada uno con su copia del proyecto si quieres, y los cambios se revisan en el mismo sitio.

Los agentes se quedan en tu ordenador o en un servidor y tú te conectas desde donde estés. Desde el móvil puedes arrancar uno, ver por dónde va y dar por buenos los cambios. Orca y OpenChamber también tienen app para el móvil.

<figure>

![Paseo con los espacios de trabajo a la izquierda, la conversación en el centro y los archivos cambiados a la derecha](./img/paseo.webp)

<figcaption>Paseo, con las tareas a la izquierda y los cambios a la derecha.</figcaption>
</figure>

## Por cuál empezar

Si no has usado nunca un agente, yo empezaría por OpenCode y nada más. Los otros tienen sentido cuando ya trabajas con varios. Si estás a gusto en la terminal, mira Herdr. Si prefieres una app con sus ventanas, prueba Orca o Paseo.

Los cinco son de código abierto. Lo que normalmente se paga es la IA que uses con ellos.

A mí me está gustando Paseo, así que otro día lo cuento con más calma. Y como esto cambia muy rápido, es posible que dentro de unos meses tenga que escribir otra entrada corrigiendo esta.
