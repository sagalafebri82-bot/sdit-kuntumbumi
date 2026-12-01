'use client';

import { useState } from 'react';
import { formatTanggal, resolveMediaUrl } from '@/lib/helpers';

export interface GaleriItem {
  id: number;
  judul: string;
  kategori: string;
  deskripsi: string | null;
  gambar: string;
  tanggal_kegiatan: string;
}

export default function GalleryGrid({
  items,
  showFilter = false,
}: {
  items: GaleriItem[];
  showFilter?: boolean;
}) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [lightboxItem, setLightboxItem] = useState<GaleriItem | null>(null);

  const categories = Array.from(new Set(items.map((g) => g.kategori))).sort();
  const visibleItems =
    selectedCat === 'all' ? items : items.filter((g) => g.kategori === selectedCat);

  return (
    <>
      {showFilter ? (
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${selectedCat === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelectedCat('all')}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${selectedCat === cat ? 'is-active' : ''}`}
              onClick={() => setSelectedCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      ) : null}

      {visibleItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p>Belum ada foto galeri pada kategori ini.</p>
        </div>
      ) : (
        <div className="grid-3">
          {visibleItems.map((g) => {
            const imgUrl = resolveMediaUrl(g.gambar, '/uploads/galeri/gedung-sekolah.svg');
            return (
              <div
                key={g.id}
                className="card card-hover media-card gallery-card"
                onClick={() => setLightboxItem(g)}
              >
                <div className="media-thumb">
                  <img src={imgUrl} alt={g.judul} />
                </div>
                <div className="media-body">
                  <div className="media-meta">
                    <span className="badge badge-blue">{g.kategori}</span>
                    <span>{formatTanggal(g.tanggal_kegiatan)}</span>
                  </div>
                  <h3>{g.judul}</h3>
                  <p style={{ marginBottom: 0 }}>{g.deskripsi}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {lightboxItem ? (
        <div
          className="lightbox is-open"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              aria-label="Tutup"
              onClick={() => setLightboxItem(null)}
            >
              &times;
            </button>
            <img
              src={resolveMediaUrl(lightboxItem.gambar, '/uploads/galeri/gedung-sekolah.svg')}
              alt={lightboxItem.judul}
            />
            <div className="lightbox-caption">
              <h3 style={{ marginBottom: 6 }}>{lightboxItem.judul}</h3>
              <p style={{ margin: 0, color: 'var(--slate-600)' }}>{lightboxItem.deskripsi}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
