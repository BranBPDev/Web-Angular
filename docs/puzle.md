[Volver al índice](../README.md)

---

# Puzle

Las secciones de una página son piezas de puzle unidas por una cuerda que se recoge al hacer scroll.

**Contenido:** [Cómo se usa](#cómo-se-usa) · [Cuerda y encaje](#cuerda-y-encaje) · [Ajustes](#ajustes) · [Cómo funciona por dentro](#cómo-funciona-por-dentro)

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

Las piezas pares usan un fondo ligeramente distinto (`--color-surface-alt`), para que se distingan.
Las secciones que se dibujan con componentes dinámicos (inicio y perfil) también funcionan: lo único que importa es que
sean hijas directas de `app-puzzle`.

---

## Cuerda y encaje

| Fase | Qué se ve |
|---|---|
| Piezas separadas | Cada pieza está separada de la anterior por un hueco, y una cuerda con anillas une el saliente con el hueco |
| Scroll | A medida que la pieza se acerca al centro de la pantalla, el hueco se reduce y la cuerda se recoge |
| Encajada | El saliente entra en el hueco y la cuerda desaparece. A partir de ahí, el scroll es el de siempre |
| Scroll hacia arriba | El proceso se invierte |

El mismo proceso se repite con cada pieza al llegar a ella.

---

## Ajustes

| Ajuste | Dónde |
|---|---|
| Separación máxima, y tramo de scroll en el que se encajan | `PUZZLE` en `src/app/config/app.constants.ts` |
| Tamaño del saliente y del hueco | `--knob-w` y `--knob-h` en `src/styles.css` |
| Colores de la cuerda y de las anillas | `--rope-a`, `--rope-b` y `--rope-ring` |
| Color de las piezas pares | `--color-surface-alt` |

Con "reducir movimiento" activado en el sistema, las piezas aparecen ya encajadas y sin cuerda.

---

## Cómo funciona por dentro

`app-piece` dibuja el hueco, el saliente y la cuerda con SVG y CSS. `app-puzzle` escucha el scroll y, en cada
fotograma, calcula la separación de cada pieza y la escribe en la variable CSS `--gap`. El desplazamiento no cambia la
posición real en la página, así que el scroll no da saltos.
