import type { Metadata } from "next";
import Link from "next/link";
import { COPY } from "@/copy/es";

export const metadata: Metadata = {
  title: "Método",
  description:
    "Cómo Estela calcula la zona de afinidad, el ranking de candidatos y la ruta con menos paradas.",
};

const SECTIONS = [
  {
    id: "espectro",
    kicker: "01",
    title: "El óvalo de afinidad",
    lead: "Cada perfume vive en un plano de dos ejes interpretables: carácter (cremoso a frutal) e intensidad (día a noche). El óvalo no es una predicción: es la forma de tu gusto.",
    body: [
      "Tomamos tus favoritos como puntos del plano y calculamos su centroide μ. Luego estimamos la dispersión con una matriz de covarianza 2x2.",
      "Con menos de tres favoritos la covarianza no está definida, así que mostramos un círculo fantasma en lugar de inventar precisión.",
    ],
    equation: "Sigma = (1/n) * sum((p - mu) * (p - mu)^T) + lambda * I",
    footnote:
      "λ estabiliza la matriz cuando tus favoritos están casi alineados o muy juntos. Sin esa regularización el óvalo degenera en una línea.",
  },
  {
    id: "afinidad",
    kicker: "02",
    title: "Afinidad por cercanía y acordes",
    lead: "Ordenamos el catálogo con dos señales honestas: distancia estadística a tu zona y notas que comparten tus favoritos.",
    body: [
      "La distancia se mide con la métrica de Mahalanobis contra tu óvalo, de modo que acercarse al eje largo de tu gusto cuenta más que moverse de lado.",
      "El segundo término compara tus acordes con los del candidato usando el índice de Jaccard sobre los acordes activos. Los acordes compartidos aparecen como razones en el inspector.",
    ],
    equation:
      "d^2 = (p - mu)^T * Sigma^-1 * (p - mu)   ·   J(A,B) = |A n B| / |A u B|",
    footnote: `Se muestra como puntos, nunca como porcentaje: ${COPY.affinityDisclaimer}`,
  },
  {
    id: "ruta",
    kicker: "03",
    title: "Cobertura mínima, no tiendas cercanas",
    lead: "No buscamos la tienda más cercana. Buscamos el conjunto más pequeño de paradas que cubra todos los perfumes que quieres probar.",
    body: [
      "El problema es exacto: ningún atajo heurístico. Evaluamos subconjuntos de tiendas por tamaño creciente y elegimos el primero que cubre tu lista. Si dos conjuntos empatan, gana el de menor distancia total.",
      "La frontera de Pareto muestra el intercambio real: cuántas paradas necesitas para cubrir 3 de 4 perfumes frente a 4 de 4. Tú decides si vale la pena la parada extra.",
      "La distancia se calcula en línea recta y luego se ajusta con el factor de desvío y la velocidad media del city pack, por eso la etiqueta dice aproximado.",
    ],
    equation: "min |S|  sujeto a  union(cobertura(s)) = want",
    footnote:
      "Cada oferta lleva su propio estado: confirmado, consultar o alternativa con sustituto. Puedes excluir estados completos antes de optimizar.",
  },
  {
    id: "precios",
    kicker: "04",
    title: "Precios con fuente y fecha",
    lead: "Cada precio pertenece a un tamaño concreto y a una fuente con fecha de verificación. No convertimos tamaños.",
    body: [
      "Un precio de 100 ml y otro de 50 ml se comparan recién cuando calculamos el costo por mililitro. Los tamaños atípicos (30, 60, 75, 80, 90 ml) se muestran tal cual, sin normalizar.",
      "Cuando existen ambos tamaños, mostramos cuánto rinde más por mililitro el frasco grande. Ese porcentaje sale de comparar S/ por ml, no el precio de lista.",
    ],
    equation:
      "S/ por ml = precio / ml   ·   rinde = (porMl50 - porMl100) / porMl50",
    footnote:
      "La fecha que ves es el último chequeo humano de la fuente citada. Si un precio cambia en tienda, la fuente manda.",
  },
];

export default function MetodoPage() {
  return (
    <div className="metodo">
      <header className="metodo-hero">
        <p className="eyebrow">Método</p>
        <h1 className="editorial-title">Cómo se calcula tu estela</h1>
        <p className="editorial-lead">
          Estela es un cuaderno de decisión. Tres cálculos transparentes, un
          solo objetivo: que pruebes lo correcto con la menor cantidad de
          viajes, sin inventar datos que no tenemos.
        </p>
      </header>

      <article className="metodo-sections">
        {SECTIONS.map((section) => (
          <section className="metodo-section" id={section.id} key={section.id}>
            <div className="metodo-section-head">
              <span className="metodo-kicker">{section.kicker}</span>
              <h2 className="editorial-subtitle">{section.title}</h2>
            </div>
            <p className="metodo-lead">{section.lead}</p>
            <div className="metodo-body">
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            <p className="metodo-equation">
              <code>{section.equation}</code>
            </p>
            <p className="metodo-footnote">{section.footnote}</p>
          </section>
        ))}

        <section className="metodo-section" id="privacidad">
          <div className="metodo-section-head">
            <span className="metodo-kicker">05</span>
            <h2 className="editorial-subtitle">Privacidad zero-PII</h2>
          </div>
          <p className="metodo-lead">
            No hay cuentas, ni correo, ni analítica de terceros. Tu colección
            vive en tu navegador.
          </p>
          <div className="metodo-body">
            <p>
              Favoritos, lista de prueba, tamaño y punto de partida se guardan
              en tu almacenamiento local. Nada viaja a un servidor propio porque
              no hay servidor propio.
            </p>
            <p>
              La ubicación del navegador solo se usa si la pides. Se mantiene en
              memoria, se redondea a tres decimales y caduca al cerrar la
              pestaña: nunca entra en la URL ni en el almacenamiento local, así
              que no se puede compartir por accidente.
            </p>
            <p>
              Puedes compartir tu estela con un enlace: los parámetros de la URL
              son solo ids de perfumes y de hitos públicos.
            </p>
          </div>
        </section>

        <section className="metodo-section" id="contribuir">
          <div className="metodo-section-head">
            <span className="metodo-kicker">06</span>
            <h2 className="editorial-subtitle">Contribuir</h2>
          </div>
          <p className="metodo-lead">
            El catálogo, los city packs y el motor son datos abiertos y
            verificables.
          </p>
          <div className="metodo-body">
            <p>
              Un city pack declara centro, bounds, zonas, tiendas, origen
              público y factor de desvío. Se valida con el esquema compartido y
              con los scripts del repo antes de entrar al proyecto.
            </p>
            <p>
              Los datos de precios exigen fuente, fecha de verificación y estado
              de disponibilidad. Si un perfume no está en la tienda, va como
              alternativa con sustituto explícito.
            </p>
          </div>
          <div className="metodo-commands">
            <div className="metodo-command">
              <span className="metodo-command-label">
                Instala el Agent Skill
              </span>
              <code>npx skills add crafter-station/estela</code>
            </div>
            <div className="metodo-command">
              <span className="metodo-command-label">Valida un city pack</span>
              <code>bun run validate</code>
            </div>
          </div>
        </section>
      </article>

      <footer className="metodo-footer">
        <Link href="/" className="btn btn-primary">
          Volver al espectro
        </Link>
        <Link href="/precios/" className="btn btn-quiet">
          Comparar precios
        </Link>
      </footer>
    </div>
  );
}
