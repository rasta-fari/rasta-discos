interface Props { ctaLabel: string; whatsappUrl: string; }

export default function Footer({ ctaLabel, whatsappUrl }: Props) {
  return (
    <footer className="border-t border-border px-container py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="border border-border text-muted text-xs tracking-widest uppercase px-5 py-3 hover:border-white hover:text-white transition-colors"
      >
        {ctaLabel} ↗
      </a>
      <span className="text-xs text-border tracking-widest uppercase">Made with Claude</span>
    </footer>
  );
}
