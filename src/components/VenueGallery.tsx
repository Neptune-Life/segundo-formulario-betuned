import { AnimatePresence, motion } from "framer-motion";
import { Image, Play, X } from "lucide-react";
import { useState } from "react";
import type { PortfolioMedia } from "../types";

export function VenueGallery({ media }: { media: PortfolioMedia[] }) {
  const [active, setActive] = useState<PortfolioMedia | null>(null);
  if (!media.length) return null;
  return (
    <motion.section className="venue-gallery" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="gallery-heading"><span className="success-dot" /><strong>Conocemos este espacio</strong><small>{media.length} trabajos</small></div>
      <div className="media-grid">
        {media.map((item) => <button type="button" className="media-tile" key={item.id} onClick={() => setActive(item)} aria-label={`Abrir ${item.title}`}>
          <img src={item.thumbnailUrl} alt={item.title} loading="lazy" />
          <span>{item.type === "video" ? <Play size={18} fill="currentColor" /> : <Image size={18} />}</span>
          <b>{item.title}</b>
        </button>)}
      </div>
      <AnimatePresence>{active && <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={active.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)}>
        <button type="button" className="icon-button lightbox-close" onClick={() => setActive(null)} aria-label="Cerrar"><X size={19} /></button>
        {active.type === "video" ? <video src={active.url} poster={active.thumbnailUrl} controls autoPlay preload="none" onClick={(event) => event.stopPropagation()} /> : <img src={active.url} alt={active.title} onClick={(event) => event.stopPropagation()} />}
      </motion.div>}</AnimatePresence>
    </motion.section>
  );
}
