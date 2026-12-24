import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold">
      <svg viewBox="0 0 18 20" aria-hidden className="h-5 fill-gold">
        <path d="M0 0h5v20H0zM7 7h5v6H7zM13 1h5v6h-5zM13 13h5v6h-5z" />
      </svg>
      Kasa
    </Link>
  );
}
