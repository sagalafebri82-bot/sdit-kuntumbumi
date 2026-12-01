import { ProfilSekolah } from '@/lib/helpers';

export default function SchoolLogo({
  profil,
  className = 'brand-logo',
}: {
  profil: Pick<ProfilSekolah, 'logo_sekolah' | 'inisial_logo' | 'nama_sekolah'>;
  className?: string;
}) {
  if (profil.logo_sekolah) {
    return (
      <img
        src={profil.logo_sekolah}
        alt={`Logo ${profil.nama_sekolah}`}
        className={`${className} brand-logo-img`}
      />
    );
  }

  const inisial = (profil.inisial_logo || 'KB').slice(0, 4).toUpperCase();
  return (
    <span className={className} aria-hidden="true">
      {inisial}
    </span>
  );
}
