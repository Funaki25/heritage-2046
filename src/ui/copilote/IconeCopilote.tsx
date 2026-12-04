type Props = Readonly<{ className?: string }>;

/** Le copilote en bibliothécaire-robot : antenne, lunettes rondes et livre ouvert. Décoratif. */
export function IconeCopilote({ className }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M16 3v3" />
      <circle cx="16" cy="2.6" r="1" fill="currentColor" />
      <rect x="6" y="6" width="20" height="14" rx="5" />
      <circle cx="12" cy="13" r="2.6" />
      <circle cx="20" cy="13" r="2.6" />
      <path d="M14.6 13h2.8" />
      <path d="M4 10v5M28 10v5" />
      <path d="M16 24.5c-2.5-1.6-5.5-2-9-1.5v6c3.5-.5 6.5 0 9 1.5 2.5-1.5 5.5-2 9-1.5v-6c-3.5-.5-6.5-.1-9 1.5z" />
      <path d="M16 24.5V30" />
    </svg>
  );
}

/** Croix de fermeture, décorative (le bouton porte son nom accessible). */
export function IconeFermer({ className }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
