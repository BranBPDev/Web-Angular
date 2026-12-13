[Volver al índice](../README.md)

---

# IA propia

Analizador de documentos de branbp.com: ligero, entrenado por nosotros y sin servicios de terceros.

**Contenido:** [Qué hace](#qué-hace) · [Cómo funciona](#cómo-funciona) · [El modelo](#el-modelo) · [Entrenamiento](#entrenamiento) · [Resultados](#resultados) · [Límites](#límites)

---

## Qué hace

Lee un currículum o un título en PDF y extrae su experiencia laboral, su formación y sus idiomas. Los datos se guardan en el perfil del
usuario y se muestran solos en sus secciones.

Todo ocurre en el navegador del usuario: el documento no se envía a ningún servicio de análisis. Al servidor solo llegan el PDF
(para guardarlo) y los datos ya extraídos, que se validan antes de guardarse.

---

## Cómo funciona

| Paso | Pieza (`src/app/ai`) | Qué hace |
|---|---|---|
| 1 | `pdf/` | Lector de PDF propio: descomprime, lee las tipografías y devuelve cada texto con su posición, tamaño y negrita |
| 2 | `layout.ts` | Reconstruye las líneas y separa las columnas (los currículums suelen tener dos) |
| 3 | `preprocess.ts` | Separa las líneas que mezclan texto y fecha |
| 4 | `features.ts`, `tagger.ts`, `model.ts` | El modelo etiqueta cada línea: título de sección, puesto o estudio, organización, fecha, descripción, idioma u otro |
| 5 | `assembler.ts`, `dates.ts`, `languages.ts` | Agrupa las líneas etiquetadas en entradas y lee las fechas y los idiomas con reglas |
| 6 | `document-analyzer.ts` | Orquesta todo: `analyzePdf(bytes)` |

---

## El modelo

Es una regresión logística multinomial con características "hasheadas": unos miles de números enteros, sin librerías y sin red.
Pesa 1485 características, 45 KB sin comprimir, y solo se descarga cuando el usuario sube un documento.

Para etiquetar cada línea usa:

- Las palabras de la línea y su forma: negrita, tamaño relativo, mayúsculas, comas, paréntesis, si parece una fecha.
- Las líneas vecinas.
- La sección en la que está y qué partes de la entrada actual ha visto ya (título, organización, fecha).
- La etiqueta de la línea anterior.

---

## Entrenamiento

El modelo se entrena con documentos sintéticos (currículums generados con muchos formatos, idiomas y orden de campos) y con los
currículums reales etiquetados a mano que haya en `ai/data`.

| Comando (en la carpeta `ai/`) | Para qué |
|---|---|
| `npm install` | Una sola vez |
| `npm run inspect -- documento.pdf` | Ver cómo lee un PDF: cada línea con su etiqueta y los datos que extrae |
| `npm run inspect -- documento.pdf --save nombre` | Guardar sus líneas en `ai/data/nombre.json` para corregir las etiquetas a mano |
| `npm run train` | Entrenar de nuevo y regenerar `src/app/ai/model.generated.ts` |

Para mejorar el modelo: se inspecciona un documento que se haya leído mal, se corrigen sus etiquetas en el JSON y se entrena de nuevo.
Antes de dar por bueno el modelo nuevo, `npm run train` examina el modelo sin los documentos reales y muestra qué líneas falla.

---

## Resultados

Salida de `npm run train` con este modelo. El examen con el currículum real se hace con un modelo que **no lo ha visto**:

```text
Documentos sintéticos: 1500 (+400 de prueba). Documentos reales etiquetados: 1.
Prueba sintética: líneas bien etiquetadas 100.0 %
   experiencia: precisión 97.0 %, exhaustividad 97.0 %
   formación: precisión 98.1 %, exhaustividad 98.1 %
   idiomas: precisión 91.5 %, exhaustividad 91.5 %
Examen con "curriculum-bran" (sin haberlo visto): líneas bien etiquetadas 98.6 %
   experiencia: precisión 100.0 %, exhaustividad 100.0 %
   formación: precisión 100.0 %, exhaustividad 100.0 %
   idiomas: precisión 100.0 %, exhaustividad 100.0 %
Modelo final, prueba sintética: líneas bien etiquetadas 100.0 %
   experiencia: precisión 97.0 %, exhaustividad 97.0 %
   formación: precisión 98.1 %, exhaustividad 98.1 %
   idiomas: precisión 91.5 %, exhaustividad 91.5 %
Modelo final, documentos reales (ya vistos): líneas bien etiquetadas 100.0 %
   experiencia: precisión 100.0 %, exhaustividad 100.0 %
   formación: precisión 100.0 %, exhaustividad 100.0 %
   idiomas: precisión 100.0 %, exhaustividad 100.0 %
```

Los documentos sintéticos están generados con las mismas ideas con las que se diseñó el modelo, así que sus números son optimistas.
El examen con el currículum real es la medida más honesta, pero es un solo documento: hay que seguir añadiendo currículums reales.

---

## Límites

- Solo PDF con texto. Un documento escaneado (una imagen) no se puede leer sin reconocimiento de caracteres (OCR), que no se incluye para
  mantener el analizador ligero. En ese caso se avisa al usuario.
- Los PDF que cifran su contenido o usan tipografías sin tabla de conversión a texto no se pueden leer.
- Extrae experiencia, formación e idiomas. Las demás secciones (perfil, contacto, habilidades) se ignoran.
- Cuanto más distinto sea el formato de un currículum de los que ha visto el modelo, más fácil es que falle: la solución es etiquetar
  ese documento y volver a entrenar.
