import Link from 'next/link';
import './globals.css';

// Fallback for paths outside a locale. Localised 404s live in app/[locale]/not-found.tsx.
export default function GlobalNotFound() {
  return (
    <html lang="nl">
      <body className="grid min-h-screen place-items-center p-8 text-center">
        <main>
          <h1 className="display text-5xl">404</h1>
          <p className="mt-4"><Link href="/nl">Naar de homepage</Link> · <Link href="/en">Go to the home page</Link></p>
        </main>
      </body>
    </html>
  );
}
