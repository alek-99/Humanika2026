import LatestArticles from "@/components/artcles/LatestArticles";

export default function HomePage() {
  return (
    <main>
      {/* Hero website kamu */}

      <section className="px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-4xl font-bold">
            Selamat Datang
          </h1>
          <p className="mt-3 text-gray-500">
            Website resmi kami.
          </p>
        </div>
      </section>

      {/* Artikel terbaru dari D1 */}
      <LatestArticles />

      {/* Section website lainnya */}
    </main>
  );
}