import Link from "next/link";

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="notfound-card">
        <svg
          className="notfound-glyph"
          viewBox="0 0 120 60"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4 46C24 46 34 12 52 12s24 30 64 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="3 5"
          />
          <circle cx="52" cy="12" r="3.4" fill="var(--accent)" />
        </svg>
        <p className="eyebrow">Error 404</p>
        <h1 className="editorial-title">Esa página no existe</h1>
        <p className="editorial-lead">
          La estela se perdió. Vuelve al espectro para elegir tus favoritos y
          ver tu zona de afinidad.
        </p>
        <div className="notfound-actions">
          <Link href="/" className="btn btn-primary">
            Ir al espectro
          </Link>
          <Link href="/mapa/" className="btn btn-quiet">
            Ver el mapa
          </Link>
        </div>
      </div>
    </div>
  );
}
