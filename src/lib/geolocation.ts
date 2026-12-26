export interface GeoOutcome {
  ok: true;
  lat: number;
  lon: number;
}

export interface GeoError {
  ok: false;
  message: string;
}

export function requestBrowserOrigin(): Promise<GeoOutcome | GeoError> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({
        ok: false,
        message: "Tu navegador no soporta geolocalizacion.",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 1000) / 1000;
        const lon = Math.round(pos.coords.longitude * 1000) / 1000;
        resolve({ ok: true, lat, lon });
      },
      () => {
        resolve({
          ok: false,
          message:
            "No se pudo leer tu ubicacion. Mantenemos el punto de referencia publico.",
        });
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 180_000 },
    );
  });
}
