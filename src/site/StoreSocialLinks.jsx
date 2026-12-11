import {
  SiShopee,
  SiTiktok,
  SiInstagram,
  SiThreads,
  SiWhatsapp,
} from "react-icons/si";
import { FaShoppingBag } from "react-icons/fa";
import { useContent } from "../content";

function BrandIcon({ type }) {
  switch (type) {
    case "shopee":
      return <SiShopee aria-hidden="true" />;
    case "tiktokShop":
      return (
        <span className="brand-stack" aria-hidden="true">
          <SiTiktok />
          <FaShoppingBag className="brand-badge" />
        </span>
      );
    case "instagram":
      return <SiInstagram aria-hidden="true" />;
    case "tiktok":
      return <SiTiktok aria-hidden="true" />;
    case "threads":
      return <SiThreads aria-hidden="true" />;
    default:
      return <SiWhatsapp aria-hidden="true" />;
  }
}

export default function StoreSocialLinks() {
  const contact = useContent("kontak");
  const links = [
    { key: "shopee", label: "Shopee", url: contact.shopee },
    { key: "tiktokShop", label: "TikTok Shop", url: contact.tiktokShop },
    { key: "instagram", label: "Instagram", url: contact.instagram },
    { key: "tiktok", label: "TikTok", url: contact.tiktok },
    { key: "threads", label: "Threads", url: contact.threads },
    {
      key: "whatsapp",
      label: "WhatsApp",
      url: contact.wa && `https://wa.me/${contact.wa}`,
    },
  ];

  return (
    <section className="market-social" aria-labelledby="market-social-title">
      <header className="market-social-head">
        <span className="market-social-eyebrow">Zayfen Official</span>
        <h2 id="market-social-title">Belanja &amp; Ikuti Kami</h2>
        <p>
          Temukan produk Zayfen di marketplace favoritmu dan ikuti update
          terbaru lewat media sosial kami.
        </p>
      </header>

      <nav
        className="market-social-icons"
        aria-label="Toko online dan media sosial"
      >
        {links.map((link) => {
          const inner = (
            <>
              <span className="market-social-glyph">
                <BrandIcon type={link.key} />
              </span>
              <span className="market-social-label">{link.label}</span>
            </>
          );
          return link.url ? (
            <a
              className={`market-social-icon is-${link.key}`}
              href={link.url}
              key={link.key}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              title={link.label}
            >
              {inner}
            </a>
          ) : (
            <span
              className={`market-social-icon is-${link.key} is-disabled`}
              key={link.key}
              aria-label={`${link.label}, tautan belum diatur`}
              title={`${link.label} — tautan belum diatur`}
            >
              {inner}
            </span>
          );
        })}
      </nav>
    </section>
  );
}
