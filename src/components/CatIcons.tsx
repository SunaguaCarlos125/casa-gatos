import React from "react";

interface CatAvatarProps {
  variant: "tabby" | "tuxedo" | "calico";
  color: string;
  size?: number;
  className?: string;
}

/**
 * Avatares de gato minimalistas en SVG en línea (uno distinto para cada persona).
 */
export function CatAvatar({
  variant,
  color,
  size = 36,
  className = "",
}: CatAvatarProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="21" r="17" fill={color} fillOpacity="0.16" />

      <path
        d="M11 18L10 8.5L17.5 13.5"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 18L30 8.5L22.5 13.5"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <ellipse
        cx="20"
        cy="22"
        rx="11"
        ry="9.5"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="1.8"
      />

      {variant === "tabby" && (
        <>
          <path
            d="M20 13.2V16.2M17 13.8L17.8 16.2M23 13.8L22.2 16.2"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="15.8" cy="21.5" r="1.3" fill={color} />
          <circle cx="24.2" cy="21.5" r="1.3" fill={color} />
        </>
      )}

      {variant === "tuxedo" && (
        <>
          <path
            d="M11.6 15.8L11.2 10.6L15.6 13.5Z"
            fill={color}
            fillOpacity="0.35"
          />
          <path
            d="M28.4 15.8L28.8 10.6L24.4 13.5Z"
            fill={color}
            fillOpacity="0.35"
          />
          <circle cx="15.8" cy="21.5" r="1.4" fill={color} />
          <circle cx="24.2" cy="21.5" r="1.4" fill={color} />
        </>
      )}

      {variant === "calico" && (
        <>
          <path
            d="M21 13.2C25.5 13.4 29 15.6 30 18.6C27.2 19.2 24.4 17.6 22.8 15.2C22 14.3 21.4 13.7 21 13.2Z"
            fill={color}
            fillOpacity="0.28"
          />
          <path
            d="M14.3 21.8C14.8 20.6 16.8 20.6 17.3 21.8"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M22.7 21.8C23.2 20.6 25.2 20.6 25.7 21.8"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      )}

      <path
        d="M19 24L20 25L21 24"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.8 26.2C18.6 27 19.6 26.6 20 25.6C20.4 26.6 21.4 27 22.2 26.2"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      <path
        d="M7.5 22.2H11.2M8 24.8L11.4 24.2M28.8 22.2H32.5M28.6 24.2L32 24.8"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function PawPrintIcon({
  size = 18,
  color = "currentColor",
  className = "",
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="7.5" cy="9.5" rx="2" ry="2.6" transform="rotate(-15 7.5 9.5)" />
      <ellipse cx="12" cy="7.5" rx="2" ry="2.6" />
      <ellipse cx="16.5" cy="9.5" rx="2" ry="2.6" transform="rotate(15 16.5 9.5)" />
      <path d="M12 12.2C9.2 12.2 7 14.3 7 16.7C7 18.2 8.2 19 9.7 19C10.6 19 11.3 18.6 12 18.6C12.7 18.6 13.4 19 14.3 19C15.8 19 17 18.2 17 16.7C17 14.3 14.8 12.2 12 12.2Z" />
    </svg>
  );
}

/**
 * Gata blanca y negra durmiendo (solo para Compras cuando no hay pendientes):
 * cuerpo enroscado blanco, cabecita negra con franja blanca, naricita rosada y colita negra.
 */
export function SleepingCatIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="148"
      height="96"
      viewBox="0 0 148 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sombra suave */}
      <ellipse cx="74" cy="82" rx="54" ry="7" fill="var(--shadow-cat)" fillOpacity="0.75" />

      {/* Cuerpo enroscado completamente blanco */}
      <path
        d="M34 75 C32 54 48 40 75 40 C103 40 116 54 114 74 C113 80 105 82 96 82 H46 C37 82 34.5 79 34 75 Z"
        fill="#FFFFFF"
        stroke="#26221F"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Colita negra enroscada */}
      <path
        d="M111 73 C122 73 127 63 121 57 C117 52 109 56 109 62"
        stroke="#26221F"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Patita blanca delantera descansando */}
      <ellipse
        cx="70"
        cy="79"
        rx="7.5"
        ry="4"
        fill="#FFFFFF"
        stroke="#26221F"
        strokeWidth="1.8"
      />

      {/* Orejas negras */}
      <path
        d="M36 60 L33 47 L45 53 Z"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M57 53 L65 46 L63 59 Z"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Cabecita negra */}
      <ellipse
        cx="50"
        cy="66"
        rx="16"
        ry="13"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="2"
      />

      {/* Franja blanca en la carita y hocico blanco */}
      <path
        d="M50 54.5 C48.8 58 47.2 61.5 46 65 C42 65.5 38 67.5 35.4 69.8 C37.8 75.2 43.4 78.6 50 78.6 C56.6 78.6 62.2 75.2 64.6 69.8 C62 67.5 58 65.5 54 65 C52.8 61.5 51.2 58 50 54.5 Z"
        fill="#FFFFFF"
      />

      {/* Ojitos cerrados */}
      <path
        d="M40.5 64.5 C42 66.2 44.5 66.2 46 64.5"
        stroke="#FAF7F2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M54 64.5 C55.5 66.2 58 66.2 59.5 64.5"
        stroke="#FAF7F2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Naricita rosada */}
      <circle cx="50" cy="70.5" r="1.5" fill="#EB8989" />

      {/* Bigotes finos */}
      <path
        d="M28 67.5 H34 M29 71.5 L34.5 70.5 M65.5 67.5 H71.5 M65 70.5 L70.5 71.5"
        stroke="#8C7E74"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Zzz minimalistas */}
      <path
        d="M80 31 H87 L80 38 H87"
        stroke="#9A8D82"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M93 19 H102 L93 28 H102"
        stroke="#B3A69B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Logo oficial de Casa de Gatos basado en la gata blanca y negra de la familia.
 */
export function LogoCatIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M26 46 L18 16 C17.4 13.2 20.2 11 23 12.5 L44 25 C53 22 67 22 76 25 L97 12.5 C99.8 11 102.6 13.2 102 16 L94 46 C100.5 53 104 62 104 71 C104 90.5 85 104 60 104 C35 104 16 90.5 16 71 C16 62 19.5 53 26 46 Z"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M29 40 L25 20.5 L40.5 29.5 Z" fill="#FAF7F2" />
      <path d="M91 40 L95 20.5 L79.5 29.5 Z" fill="#FAF7F2" />
      <path
        d="M60 31 C57 38.5 53.5 46 50 53 C47.6 58 50 65 50 67.5 C41 66.2 31.5 71 20.6 74 C23.3 90.5 39.8 101.2 60 101.2 C80.2 101.2 96.7 90.5 99.4 74 C88.5 71 79 66.2 70 67.5 C70 65 72.4 58 70 53 C66.5 46 63 38.5 60 31 Z"
        fill="#FFFFFF"
      />
      <ellipse cx="41" cy="60.5" rx="7.2" ry="6.5" fill="#9CB85B" />
      <ellipse cx="41.5" cy="60.2" rx="4" ry="4.8" fill="#26221F" />
      <circle cx="39.2" cy="58" r="1.6" fill="#FFFFFF" />
      <ellipse cx="79" cy="60.5" rx="7.2" ry="6.5" fill="#9CB85B" />
      <ellipse cx="78.5" cy="60.2" rx="4" ry="4.8" fill="#26221F" />
      <circle cx="76.4" cy="58" r="1.6" fill="#FFFFFF" />
      <path
        d="M54.8 73.5 C54.8 71.4 57 70.6 60 71.5 C63 70.6 65.2 71.4 65.2 73.5 C65.2 75.8 61.8 78.4 60 79.4 C58.2 78.4 54.8 75.8 54.8 73.5 Z"
        fill="#EB8989"
      />
      <path
        d="M60 79.4 V83.5 M52 85.4 C54.8 87.2 58.6 86 60 83.5 C61.4 86 65.2 87.2 68 85.4"
        stroke="#26221F"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TasksNavIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 7V17M9 7V17M13 7V17M17 7V17M3.5 15L18.5 9"
        stroke="currentColor"
        strokeWidth={active ? "2.1" : "1.7"}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ShoppingNavIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10H20L18.5 19H5.5L4 10Z"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        strokeLinejoin="round"
      />
      <path
        d="M8.5 10L11 5M15.5 10L13 5"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SummaryNavIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="12"
        width="4"
        height="7"
        rx="1"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
      />
      <rect
        x="10"
        y="6"
        width="4"
        height="13"
        rx="1"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
      />
      <rect
        x="16"
        y="9"
        width="4"
        height="10"
        rx="1"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
      />
    </svg>
  );
}

export function EventsNavIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="6"
        width="16"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
      />
      <path
        d="M8 4V7.5M16 4V7.5M4 10.5H20"
        stroke="currentColor"
        strokeWidth={active ? "2" : "1.7"}
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="14.5" r="1.2" fill="currentColor" />
      <circle cx="14.5" cy="14.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Selina asomándose por el borde superior (pantalla del PIN), con su patita blanca colgando.
 */
export function SelinaPeekingIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="160"
      height="86"
      viewBox="0 0 160 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M46 34 L40 10 C39.5 7.8 42 6.2 44.2 7.4 L60 17 C66.5 14.8 75.5 14.8 82 17 L97.8 7.4 C100 6.2 102.5 7.8 102 10 L96 34 C101 39.5 103.5 46 103.5 52 C103.5 63 90 69 71 69 C52 69 38.5 63 38.5 52 C38.5 46 41 39.5 46 34 Z"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M48 30 L45 14 L57 21 Z" fill="#FAF7F2" />
      <path d="M94 30 L97 14 L85 21 Z" fill="#FAF7F2" />
      <path
        d="M71 21 C68.8 27 66.2 33 63.6 38.5 C61.8 42 63.6 47 63.6 49 C56.8 48 49.5 51.5 41.2 53.8 C43.5 63.2 55.8 67.5 71 67.5 C86.2 67.5 98.5 63.2 100.8 53.8 C92.5 51.5 85.2 48 78.4 49 C78.4 47 80.2 42 78.4 38.5 C75.8 33 73.2 27 71 21 Z"
        fill="#FFFFFF"
      />
      <ellipse cx="56.5" cy="44.5" rx="5.2" ry="4.6" fill="#9CB85B" />
      <ellipse cx="56.8" cy="44.3" rx="2.9" ry="3.5" fill="#26221F" />
      <circle cx="55.1" cy="42.8" r="1.2" fill="#FFFFFF" />
      <ellipse cx="85.5" cy="44.5" rx="5.2" ry="4.6" fill="#9CB85B" />
      <ellipse cx="85.2" cy="44.3" rx="2.9" ry="3.5" fill="#26221F" />
      <circle cx="83.6" cy="42.8" r="1.2" fill="#FFFFFF" />
      <path
        d="M67.2 53.6 C67.2 52.1 68.8 51.5 71 52.2 C73.2 51.5 74.8 52.1 74.8 53.6 C74.8 55.3 72.3 57.1 71 57.8 C69.7 57.1 67.2 55.3 67.2 53.6 Z"
        fill="#EB8989"
      />
      <path
        d="M71 57.8 V60.4 M65.2 61.8 C67.2 63.1 69.9 62.2 71 60.4 C72.1 62.2 74.8 63.1 76.8 61.8"
        stroke="#26221F"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31 53 H41 M32 57.5 L42 56.2 M101 53 H111 M100 56.2 L110 57.5"
        stroke="#8C7E74"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M101 54 C112 54 119 61 121 73 C122 79 117 83 112 82 C107 81 105 76 104 70 C103 65 101 62 98 61"
        fill="#FFFFFF"
        stroke="#26221F"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M111 79.5 V82 M115.5 79 V81.5" stroke="#8C7E74" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Selina sentada mirando de frente (Eventos sin nada agendado).
 */
export function SelinaSittingIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="132"
      height="106"
      viewBox="0 0 140 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="70" cy="98" rx="38" ry="6" fill="var(--shadow-cat)" fillOpacity="0.8" />
      <path
        d="M90 92 C104 92 111 83 108 74 C106 68 100 69 99 74"
        stroke="#26221F"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M48 94 C45 75 51 58 70 58 C89 58 95 75 92 94 C91.5 97 87 98 70 98 C53 98 48.5 97 48 94 Z"
        fill="#FFFFFF"
        stroke="#26221F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M62 76 V96 M78 76 V96" stroke="#26221F" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="62" cy="96" rx="5.5" ry="3.2" fill="#FFFFFF" stroke="#26221F" strokeWidth="1.8" />
      <ellipse cx="78" cy="96" rx="5.5" ry="3.2" fill="#FFFFFF" stroke="#26221F" strokeWidth="1.8" />
      <path
        d="M52 34 L48 16 C47.7 14.3 49.5 13 51 14 L63 22 C67.5 20.5 72.5 20.5 77 22 L89 14 C90.5 13 92.3 14.3 92 16 L88 34 C92 38 94 43 94 48 C94 59 83.5 66 70 66 C56.5 66 46 59 46 48 C46 43 48 38 52 34 Z"
        fill="#26221F"
        stroke="#26221F"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M53.5 30 L51.5 19 L60.5 24.5 Z" fill="#FAF7F2" />
      <path d="M86.5 30 L88.5 19 L79.5 24.5 Z" fill="#FAF7F2" />
      <path
        d="M70 25 C68.4 29.5 66.4 34 64.5 38 C63.2 41 64.5 45 64.5 46.5 C59.5 45.8 54 48.4 48.2 50 C49.8 58.6 58.8 64.5 70 64.5 C81.2 64.5 90.2 58.6 91.8 50 C86 48.4 80.5 45.8 75.5 46.5 C75.5 45 76.8 41 75.5 38 C73.6 34 71.6 29.5 70 25 Z"
        fill="#FFFFFF"
      />
      <ellipse cx="59.2" cy="43" rx="4.2" ry="3.8" fill="#9CB85B" />
      <ellipse cx="59.4" cy="42.8" rx="2.3" ry="2.8" fill="#26221F" />
      <circle cx="58.1" cy="41.6" r="1" fill="#FFFFFF" />
      <ellipse cx="80.8" cy="43" rx="4.2" ry="3.8" fill="#9CB85B" />
      <ellipse cx="80.6" cy="42.8" rx="2.3" ry="2.8" fill="#26221F" />
      <circle cx="79.4" cy="41.6" r="1" fill="#FFFFFF" />
      <path
        d="M67.2 50.5 C67.2 49.4 68.4 48.9 70 49.5 C71.6 48.9 72.8 49.4 72.8 50.5 C72.8 51.8 71 53.2 70 53.8 C69 53.2 67.2 51.8 67.2 50.5 Z"
        fill="#EB8989"
      />
      <path
        d="M70 53.8 V55.8 M65.5 56.8 C67 57.8 69.1 57.2 70 55.8 C70.9 57.2 73 57.8 74.5 56.8"
        stroke="#26221F"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 49 H46.5 M40 52.5 L47 51.5 M93.5 49 H101 M93 51.5 L100 52.5"
        stroke="#8C7E74"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
