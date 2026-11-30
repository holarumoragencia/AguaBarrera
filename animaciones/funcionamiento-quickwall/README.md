# Animación 3D · Cómo funciona la barrera Quickwall (modo de uso)

Mockup: **Barrera móvil Quickwall**, sección **"Cómo funciona la barrera Quickwall"**.

Es un storyboard de uso en 16:9. A la izquierda, una escena 3D de una fachada con una puerta de entrada; a la derecha, un panel que narra cada paso a medida que ocurre. Loop de 18 s.

| # | Paso (texto de la landing) | Qué se ve |
|---|---|---|
| 1 | **Perfiles en L ya instalados** | Los perfiles en L de la fachada se iluminan, con los rótulos "fijado a la fachada" y "se pinta del color de la pared" |
| 2 | **Se coloca con un clic, sin herramientas** | La barrera entra, se apoya en los perfiles y las palancas bajan con un "¡Clic!" (aviso "Menos de 5 minutos") |
| 3 | **El sello se comprime** | Primer plano de la junta EPDM comprimida entre la barrera y la fachada; el agua sube a 0,85 m y empuja |
| 4 | **Se retira y el paso queda libre** | El agua baja, se sueltan las palancas y se retira la barrera: no queda umbral |

El panel muestra el estado en vivo: barrera (guardada, colocando, bloqueada, retirando), herramientas necesarias (ninguna) y nivel del agua exterior.

## Archivos

| Archivo | Para qué |
|---|---|
| `funcionamiento-quickwall.html` / `.js` + `vendor/` | Animación en vivo (Three.js) |
| `export/funcionamiento-quickwall_1920x1080.mp4` | Video para compartir o presentar |
| `export/funcionamiento-quickwall_web_1280x720.mp4` / `.webm` | Video liviano para la web |
| `export/funcionamiento-quickwall_960x540.gif` | GIF |
| `export/funcionamiento-quickwall_poster_1920x1080.png` | Imagen fija |
| `cuadros-de-estilo/` | Un cuadro por paso |
| `../preview-web-Quickwall.html` | El mockup con las dos animaciones de Quickwall integradas |

## En la web

En la vista previa la animación va a ancho completo, debajo del párrafo de apertura. Puede reemplazar las 3 imágenes que faltan en las tarjetas de pasos, o acompañarlas.

```html
<video autoplay muted loop playsinline poster="funcionamiento-quickwall_poster_1920x1080.png" style="width:100%;display:block">
  <source src="funcionamiento-quickwall_web_1280x720.webm" type="video/webm">
  <source src="funcionamiento-quickwall_web_1280x720.mp4" type="video/mp4">
</video>
```

## Volver a exportar

```bash
DUR=18 node render-frames.js <carpeta> 1200 675 30 1.6
ffmpeg -framerate 30 -i <carpeta>/%04d.png -c:v libx264 -crf 17 -pix_fmt yuv420p salida.mp4
```
