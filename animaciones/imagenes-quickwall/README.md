# Imágenes · Quickwall en línea y en ángulo

Mockup: **Barrera móvil Quickwall**, tarjetas **"Ampliación en línea"** y **"Configuración en ángulo"** (sección "Protección para todo tipo de aberturas").
Son imágenes fijas renderizadas con el mismo modelo y la misma estética que las animaciones. Formato 900×592 (igual que las actuales), exportadas al doble (1800×1184).

| Archivo | Uso |
|---|---|
| `export/quickwall-en-linea.png` | Con rótulos: poste asegurable, anclaje inoxidable sellado con mortero, unidad |
| `export/quickwall-en-linea_sin-rotulos.png` | Versión limpia |
| `export/quickwall-en-angulo.png` | Con rótulos: poste de esquina, equipo protegido, unión en ángulo |
| `export/quickwall-en-angulo_sin-rotulos.png` | Versión limpia |

Para regenerarlas: `node render-stills.js export` (usa `imagenes-quickwall.html?view=linea|angulo&labels=0|1`).
