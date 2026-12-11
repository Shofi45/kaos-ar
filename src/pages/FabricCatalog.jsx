import Page from "./Page";
import FabricCard from "../site/FabricCard";
import { useContent } from "../content";

export default function FabricCatalog() {
  const fabrics = useContent("kain_showcase");

  return (
    <Page
      title="Jenis-jenis Kain Jersey"
      lead="Lihat pilihan kain jersey dan detail karakter setiap bahan."
    >
      <section className="sec">
        {!fabrics.list?.length && (
          <p className="pg-note">Jenis kain akan segera ditambahkan.</p>
        )}
        <div className="fabric-catalog-grid">
          {(fabrics.list || []).map((fabric) => (
            <FabricCard key={fabric.id} fabric={fabric} />
          ))}
        </div>
      </section>
    </Page>
  );
}
