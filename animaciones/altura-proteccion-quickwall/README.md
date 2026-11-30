# Animación 3D · Altura de protección · Barrera móvil Quickwall (AquaLOCK®)

Sección de la web: **"¿Por qué importa la altura de protección?"**

Mockup: **Barrera móvil Quickwall**. Misma maqueta que la animación del basculante: casa moderna con garaje en corte, pero aquí la protagonista es la barrera Quickwall (dos unidades de aluminio anodizado unidas por un poste central) colocada a presión en el vano del garaje.

Loop de 12 s, con un giro de cámara sutil:
1. El agua sube a **1 m**: aparece la línea naranja continua "1 m · Certificado EVH" y la persona tiene el agua a la cintura.
2. Pausa breve y el agua sigue hasta **1,6 m**: aparece la línea naranja punteada "1,6 m · Cálculo estático". El agua supera el techo del coche y llega a los hombros de la persona.
3. Se iluminan las juntas EPDM de la barrera y el interior del garaje queda seco.
4. El agua baja y la animación vuelve a empezar.

## Archivos

| Archivo | Para qué |
|---|---|
| `altura-proteccion-quickwall.html` | Página suelta con la animación en vivo (sirve para un `<iframe>`) |
| `altura-proteccion-quickwall.js` + `vendor/` | Código de la escena (Three.js 0.169, unos 200 KB comprimido) |
| `preview-web-Quickwall.html` | Copia del wireframe con la animación puesta en la sección |
| `export/altura-proteccion-quickwall_2400x1000.mp4` | Video en alta resolución, con el formato de la web |
| `export/altura-proteccion-quickwall_1920x1080.mp4` | Video 16:9 para presentaciones |
| `export/altura-proteccion-quickwall_web_1200x500.mp4` / `.webm` | Video liviano para usar como `<video>` en la web |
| `export/altura-proteccion-quickwall_960x400.gif` | GIF para mails o mensajería |
| `export/altura-proteccion-quickwall_poster_2400x1000.png` | Imagen fija del cuadro final |
| `cuadros-de-estilo/` | Las imágenes fijas que se aprobaron |

> La versión en vivo usa módulos JS: hay que abrirla desde un servidor (la web real, o `npx serve` en local), no con doble clic (`file://`).

## Cómo ponerla en la web

**Opción A, recomendada (video, máxima compatibilidad):**

```html
<video autoplay muted loop playsinline poster="altura-proteccion-quickwall_poster_2400x1000.png" style="width:100%;display:block">
  <source src="altura-proteccion-quickwall_web_1200x500.webm" type="video/webm">
  <source src="altura-proteccion-quickwall_web_1200x500.mp4" type="video/mp4">
</video>
```

**Opción B (3D en vivo, nítido en cualquier pantalla):**

```html
<style>.aq3d{position:relative;width:100%;aspect-ratio:1200/500}.aq3d canvas,.aq3d svg{position:absolute;inset:0;width:100%;height:100%}</style>
<script type="importmap">{ "imports": { "three": "/ruta/vendor/three.module.min.js", "three/addons/": "/ruta/vendor/addons/" } }</script>
<div class="aq3d"></div>
<script type="module" src="/ruta/altura-proteccion-quickwall.js"></script>
```

La animación arranca cuando la sección entra en pantalla, se pausa fuera de ella y respeta "reducir movimiento" (muestra el cuadro final fijo).

## Volver a exportar

```bash
node render-frames.js <carpeta> 1200 500 30 2
ffmpeg -framerate 30 -i <carpeta>/%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p salida.mp4
```
