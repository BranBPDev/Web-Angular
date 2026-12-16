[Volver al índice](../README.md)

---

# Puzle

Las secciones de una página son piezas de puzle unidas por cuerdas laterales que se recogen al hacer scroll.

**Contenido:** [Cómo se usa](#cómo-se-usa) · [Cuerdas y encaje](#cuerdas-y-encaje) · [Movimiento](#movimiento) · [Ajustes](#ajustes) · [Cómo funciona por dentro](#cómo-funciona-por-dentro)

---

## Cómo se usa

```html
<app-puzzle>
  <app-piece>  contenido de la sección  </app-piece>
  <app-piece>  contenido de la siguiente  </app-piece>
</app-puzzle>
```

La posición de cada pieza dentro de `app-puzzle` decide su forma. No hay que indicar nada más.

| Pieza | Forma |
|---|---|
| Primera | Borde superior plano (la cabecera de la página queda por encima) y saliente abajo |
| Intermedias | Hueco arriba que encaja con el saliente de la anterior, y saliente abajo |
| Última | Hueco arriba y borde inferior plano |
| Única | Plana por los dos lados |

Las piezas pares usan un fondo ligeramente distinto (`--color-surface-alt`). Las secciones que se dibujan con componentes
dinámicos (inicio y perfil) también funcionan: lo único que importa es que sean hijas directas de `app-puzzle`.

---

## Cuerdas y encaje

| Fase | Qué se ve |
|---|---|
| Al cargar | Las piezas están separadas, ligeramente inclinadas, y unidas por dos cuerdas laterales con anillas en cada extremo |
| Scroll | La separación se reduce, las cuerdas se recogen y las piezas se enderezan |
| Encaje | El saliente entra en el hueco, la pieza da un pequeño rebote y las cuerdas desaparecen. A partir de ahí, el scroll es el de siempre |
| Scroll hacia arriba | El proceso se invierte |

Las cuerdas están a los lados de cada pieza, nunca en el centro, que es donde se encuentran el saliente y el hueco. El
proceso se repite con cada pieza al llegar a ella. La segunda pieza empieza siempre separada de la primera, aunque se vea
entera al cargar la página.

---

## Movimiento

El movimiento tiene inercia: la separación de cada pieza se acerca poco a poco a la que le corresponde por el scroll, en lugar
de saltar. Así se ve fluido incluso con la rueda del ratón, que avanza a saltos.

| Efecto | Detalle |
|---|---|
| Inercia | Suavizado exponencial por fotograma (`PUZZLE.smoothingMs`) |
| Curva | La aproximación empieza y termina suave (`smoothstep`) |
| Inclinación | Una pieza separada se inclina unos grados, alternando el lado, y se endereza al encajar (`PUZZLE.tilt`) |
| Rebote | Al encajar, la pieza crece un 1,2 % y vuelve a su tamaño |
| Cuerdas | Se estiran entre dos anclajes, aunque las piezas estén inclinadas |

---

## Ajustes

| Ajuste | Dónde |
|---|---|
| Separación máxima, tramo de scroll, inercia, inclinación y desvanecimiento de las cuerdas | `PUZZLE` en `src/app/config/app.constants.ts` |
| Tamaño del saliente y del hueco | `--knob-w` y `--knob-h` en `src/styles.css` |
| Distancia de las cuerdas al borde | `--rope-inset` |
| Colores de la cuerda y de las anillas | `--rope-a`, `--rope-b` y `--rope-ring` |
| Color de las piezas pares | `--color-surface-alt` |

Con "reducir movimiento" activado en el sistema, las piezas aparecen ya encajadas y sin cuerdas.

---

## Cómo funciona por dentro

Cada pieza tiene su separación con la anterior. Lo que baja una pieza es la suma de las separaciones hasta ella, de modo que dos piezas
ya juntas se mueven siempre a la vez. La inclinación está limitada para que una pieza alta nunca se desplace de lado más de unos
píxeles, y la cuerda y sus anillas se desvanecen del todo antes de encajar: no queda ningún resto.


`app-piece` dibuja el hueco, el saliente y cuatro anclajes con SVG y CSS. `app-puzzle` escucha el scroll y, en cada
fotograma, calcula la separación objetivo de cada pieza a partir de su posición real en la página (medida en su contenedor,
que no se mueve) y la acerca con inercia. Lo que baja cada pieza se escribe en `--lift` y su inclinación en `--tilt`. Las cuerdas las
crea y coloca el propio componente, leyendo la posición de los anclajes. Las piezas anteriores quedan por encima de las
siguientes (`z-index` descendente), de modo que el saliente cubre el hueco al encajar.
