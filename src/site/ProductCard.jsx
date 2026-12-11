import { rupiah } from "../api";

export default function ProductCard({ p }) {
  return (
    <div className="kcard">
      <a className="kimg" href={`/produk/${p.id}`}>
        {p.image_url && <img src={p.image_url} alt={p.name} loading="lazy" />}
      </a>
      <div className="kbody">
        {p.category && <small>{p.category}</small>}
        <a className="ktitle" href={`/produk/${p.id}`}>
          <strong>{p.name}</strong>
        </a>
        <div className="kprice">
          <b>{rupiah(p.price)}</b>
        </div>
      </div>
    </div>
  );
}
