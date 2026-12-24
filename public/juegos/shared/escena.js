// Arranque común de los juegos en 3D: lienzo, tamaño, bucle y aviso si el navegador no tiene WebGL.
import * as THREE from './three.min.js';

export { THREE };

// «alfa» deja el fondo transparente, para que el cielo sea un degradado de CSS
export function escena(lienzo, { sombras = true, fondo = 0x000000, alfa = false } = {}) {
  let render;
  try {
    render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: alfa, powerPreference: 'high-performance' });
  } catch (e) {
    const p = document.createElement('p');
    p.setAttribute('role', 'alert');
    p.style.cssText = 'position:fixed;inset:0;margin:auto;width:min(30ch,80vw);height:fit-content;z-index:9;text-align:center;font-size:20px;line-height:1.4';
    p.textContent = 'Este juego dibuja en 3D y tu navegador tiene WebGL apagado. Actívalo en los ajustes o prueba con otro navegador.';
    document.body.append(p);
    throw e;
  }
  render.setClearColor(fondo, alfa ? 0 : 1);
  render.shadowMap.enabled = sombras;
  render.shadowMap.type = THREE.PCFShadowMap;

  const mundo = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
  const alMedir = [];
  function medir() {
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    alMedir.forEach((f) => f(w, h));
  }
  new ResizeObserver(medir).observe(lienzo);
  medir();

  // El bucle se para solo cuando la pestaña no se ve: requestAnimationFrame no corre en segundo plano
  function bucle(paso) {
    let antes = performance.now();
    render.setAnimationLoop((ahora) => {
      const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
      antes = ahora;
      paso(dt, ahora / 1000);
      render.render(mundo, camara);
    });
  }
  return { render, mundo, camara, bucle, medir, alMedir };
}

// Libera la memoria de la tarjeta gráfica de todo lo que cuelga de un objeto
export function tirar(obj) {
  obj.removeFromParent();
  obj.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); }
  });
}
