---
titulo: Cómo usar Tailscale
resumen: Para llegar a tu ordenador desde el móvil o desde otro sitio, sin abrir puertos en el router.
fecha: 2026-12-15
---

En la entrada de los [editores con agentes](/blog/editores-con-agentes/) conté que puedes dejar el trabajo en marcha en tu ordenador y seguirlo desde el móvil. El problema es llegar a ese ordenador cuando no estás en casa. Una forma de hacerlo es [Tailscale](https://tailscale.com/). Yo lo tengo en el ordenador y en el móvil.

## Qué es

Es una VPN, o sea, una red privada para tus aparatos. Lo instalas en cada uno, entras con la misma cuenta y ya se ven entre ellos como si estuvieran en la misma casa. Lo que se mandan va cifrado.

No tienes que abrir puertos en el router ni montar un servidor. Y si abres una web cualquiera, sigues saliendo a internet por donde siempre.

## Cómo se instala

1. Descárgalo en el ordenador desde [tailscale.com/download](https://tailscale.com/download).
2. Entra con una cuenta que ya tengas. Vale la de Google, Apple, Microsoft o GitHub.
3. Instálalo en el móvil y entra con la misma cuenta.

En un servidor con Linux son dos órdenes:

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

La segunda te enseña una dirección. La abres en el navegador, inicias sesión y el servidor ya está en tu red.

Para ver si están todos, escribe esto en la terminal:

```bash
tailscale status
```

## Cómo se usa

Cada aparato tiene un nombre y con ese nombre llegas a él. Si tu servidor se llama `casa` y tiene SSH activado, entras así:

```bash
ssh usuario@casa
```

Y si en ese servidor hay una web en el puerto 8080, en el móvil la abres con `http://casa:8080`.

Los nombres se pueden cambiar en la [consola de Tailscale](https://console.tailscale.com/admin/machines), que es la página donde salen todos tus aparatos.

## Ver en el móvil la web que estás haciendo

Cuando estás haciendo una web, normalmente solo la ves en tu ordenador, en una dirección como `localhost:4321`. Con esta orden la puedes abrir también en el móvil:

```bash
tailscale serve 4321
```

Te da una dirección que acaba en `.ts.net` y que solo funciona en tu red. Para cortarlo, Ctrl+C.

La primera vez te pide activar HTTPS. Ojo con esto, porque el nombre de tu ordenador queda apuntado en un registro público. Si el nombre dice algo que no quieres enseñar, cámbialo antes.

Si la web es de Astro, como esta, te va a decir que esa dirección no está permitida. Se arregla arrancándola así:

```bash
npm run dev -- --allowed-hosts=.ts.net
```

Hay otra orden que se parece mucho, `tailscale funnel`, pero esa abre la web a todo internet. Sirve para enseñarle algo a alguien que no tiene Tailscale. Si la usas, acuérdate de cerrarla.

## Dos cosas que conviene saber

Lo normal es que cada aparato te pida iniciar sesión otra vez cada 180 días. En el móvil da igual, pero si es un servidor que tienes lejos te puedes quedar sin poder entrar. Se quita en la consola, en el menú de ese aparato, con «Disable Key Expiry».

Y el precio. Para uso personal es gratis, con un máximo de seis usuarios y los aparatos que quieras. Para una empresa hay que pagar.

Si quieres probarlo, instálalo en el ordenador y en el móvil y abre una web tuya de uno en el otro. Con eso ya has visto lo principal.
