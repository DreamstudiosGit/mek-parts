/**
 * Cat® logo (CAT letters with the yellow triangle), reversed for dark backgrounds.
 * Geometry from "Caterpillar-shortened.svg" on Wikimedia Commons (public domain as artwork); CAT® and the Cat logo
 * are trademarks of Caterpillar Inc. — see /legal/trademarks/.
 * Decorative: always render the word "Cat®" as text next to it (e.g. sr-only) so headings keep their meaning for
 * search engines and screen readers.
 */
export function CatLogo({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="11.2 23.3 76.2 50"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M34.514,64.826c1.685-1.567,1.975-3.504,1.975-5.244v-7.303h-9.16v9.908c0,1.422-1.031,2.57-2.303,2.57c-1.271,0-2.219-1.148-2.219-2.57V34.112c0-1.417,0.947-2.567,2.219-2.567c1.272,0,2.303,1.15,2.303,2.567v9.976h9.147V33.739c0-5.717-3.356-10.422-11.527-10.433c-8.392,0-11.564,4.727-11.564,10.444v29.317c0,5.665,4.041,9.952,9.208,9.952h2.837L34.514,64.826z"
      />
      <polygon fill="currentColor" points="70.623,65.977 70.623,33.758 64.301,33.758 64.301,24.269 87.178,24.269 87.178,33.758 80.826,33.758 80.826,72.962 78.114,72.962" />
      <polygon fill="#FEC40E" points="74.722,73.033 52.443,52.244 29.357,73.033" />
      <path fill="currentColor" d="M49.979,46.642l2.466-14.037l2.453,14.037H49.979z M58.798,24.318H46.037l-7.435,37.148l13.846-12.446l14.434,13.471L58.798,24.318z" />
    </svg>
  )
}
