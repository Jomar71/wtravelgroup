import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="section-eyebrow">Error 404</p>
      <h1 className="section-title mt-3 text-3xl">Esta ruta no existe</h1>
      <p className="mt-4 text-sm text-pearl/70">
        El destino o la página que buscas no está disponible. Vuelve al inicio o explora nuestros
        planes.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-gold">Ir al inicio</Link>
        <Link href="/destinos" className="btn-outline-gold">Ver destinos</Link>
      </div>
    </div>
  );
}
