import Page from "./pages/Page";
import ProductCard from "./site/ProductCard";
import { useProducts } from "./api";
import { useContent } from "./content";

const PREVIEW_LIMIT = 8;

export default function CatalogHome() {
  const { items, loading, error } = useProducts();
  const content = useContent("catalogs");
  const catalogs = content.list || [];

  return (
    <Page className="kt">
      <header className="kt-head">
        <h1>Pilih Katalog</h1>
        <p>Jelajahi koleksi Zayfen sesuai kebutuhanmu.</p>
      </header>

      {loading && <p className="pg-note">Memuat produk...</p>}
      {error && <p className="ar-error">{error}</p>}
      {!loading && !error && !catalogs.length && (
        <p className="pg-note">Katalog segera hadir.</p>
      )}

      {catalogs.map((catalog) => {
        const products = items
          .filter((product) => product.catalog_slug === catalog.slug)
          .slice(0, PREVIEW_LIMIT);

        return (
          <section
            className="catalog-preview"
            key={catalog.slug}
            aria-label={`Produk ${catalog.name}`}
          >
            <header className="catalog-preview-head">
              <div>
                <span className="catalog-preview-tag">KOLEKSI</span>
                <h2>{catalog.name}</h2>
                {catalog.description && <p>{catalog.description}</p>}
              </div>
              <a
                className="catalog-see-all"
                href={`/katalog/${catalog.slug}`}
              >
                Lihat semua <span aria-hidden="true">→</span>
              </a>
            </header>

            {!loading && !error && !products.length && (
              <p className="pg-note">
                Belum ada produk di katalog {catalog.name}.
              </p>
            )}
            {!!products.length && (
              <div className="catalog-preview-grid">
                {products.map((product) => (
                  <ProductCard key={product.id} p={product} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </Page>
  );
}
