import type { ProgrammingLanguageIconProps } from "@/types/practice";

export default function ProgrammingLanguageIcon({ icon }: ProgrammingLanguageIconProps) {
  if (icon === "python") {
    return (
      <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-label="Python" role="img">
        <path d="M24 4c-8 0-8 3.5-8 6v4h8v2H11c-4 0-7 3-7 8s3 8 7 8h3v-5c0-3 3-6 6-6h9c3 0 5-2 5-5v-7c0-3-5-5-10-5z" fill="#3776AB" />
        <path d="M24 44c8 0 8-3.5 8-6v-4h-8v-2h13c4 0 7-3 7-8s-3-8-7-8h-3v5c0 3-3 6-6 6h-9c-3 0-5 2-5 5v7c0 3 5 5 10 5z" fill="#FFD43B" />
        <circle cx="19" cy="10" r="1.6" fill="#FFFFFF" />
        <circle cx="29" cy="38" r="1.6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (icon === "php") {
    return (
      <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-label="PHP" role="img">
        <ellipse cx="24" cy="24" rx="22" ry="12" fill="#777BB3" />
        <text x="24" y="29" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="14" fill="#000000">
          php
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-label="Javascript" role="img">
      <rect x="3" y="3" width="42" height="42" fill="#F7DF1E" />
      <text x="43" y="42" textAnchor="end" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="20" fill="#000000">
        JS
      </text>
    </svg>
  );
}
