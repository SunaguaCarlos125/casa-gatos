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
      {/* Fondo suave circular */}
      <circle cx="20" cy="21" r="17" fill={color} fillOpacity="0.14" />

      {/* Orejas */}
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

      {/* Cabeza */}
      <ellipse
        cx="20"
        cy="22"
        rx="11"
        ry="9.5"
        fill="#FFFFFF"
        stroke={color}
        strokeWidth="1.8"
      />

      {/* Detalles por variante */}
      {variant === "tabby" && (
        <>
          {/* Rayitas en la frente (Carlos) */}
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
          {/* Antifaz sutil / oreja rellena (Kevin) */}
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
          {/* Manchita suave + ojitos sonrientes (Miauma) */}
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

      {/* Nariz y boquita */}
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

      {/* Bigotes */}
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
      <ellipse cx="74" cy="82" rx="54" ry="7" fill="#E8E0D5" fillOpacity="0.7" />
      {/* Cuerpo acurrucado */}
      <path
        d="M32 76C30 56 46 42 74 42C102 42 116 55 114 74C113 80 105 82 96 82H46C36 82 32.5 79.5 32 76Z"
        fill="#FFFFFF"
        stroke="#5A4F47"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Cola enrollada */}
      <path
        d="M111 72C122 72 126 63 121 57C117 52 108 56 108 62"
        stroke="#5A4F47"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Cabeza descansando */}
      <path
        d="M36 62L33 49L44 54"
        fill="#FFFFFF"
        stroke="#5A4F47"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M57 54L64 47L63 60"
        fill="#FFFFFF"
        stroke="#5A4F47"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="66"
        rx="16"
        ry="13"
        fill="#FFFFFF"
        stroke="#5A4F47"
        strokeWidth="2"
      />
      {/* Ojitos cerrados */}
      <path
        d="M41.5 66.5C43 68.5 46 68.5 47.5 66.5"
        stroke="#5A4F47"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M52.5 66.5C54 68.5 57 68.5 58.5 66.5"
        stroke="#5A4F47"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Naricita */}
      <circle cx="50" cy="70" r="1.4" fill="#C26D4A" />
      {/* Bigotes */}
      <path
        d="M29 67H34M30 71L34.5 70M65.5 67H70.5M65 70L69.5 71"
        stroke="#8C7E74"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Patita apoyada */}
      <ellipse cx="69" cy="79" rx="7" ry="4" fill="#FFFFFF" stroke="#5A4F47" strokeWidth="1.8" />
      {/* Zzz minimalistas */}
      <path
        d="M78 32H85L78 39H85"
        stroke="#9A8D82"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M91 20H100L91 29H100"
        stroke="#B3A69B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoCatIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 14L6 5.5L13 10C14.8 9.4 17.2 9.4 19 10L26 5.5L25 14C26.3 15.6 27 17.5 27 19.5C27 24.2 22.1 27.5 16 27.5C9.9 27.5 5 24.2 5 19.5C5 17.5 5.7 15.6 7 14Z"
        fill="#FFFFFF"
        stroke="#2D2622"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="18.5" r="1.4" fill="#2D2622" />
      <circle cx="20" cy="18.5" r="1.4" fill="#2D2622" />
      <path
        d="M15 21L16 22L17 21"
        stroke="#C26D4A"
        strokeWidth="1.5"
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
