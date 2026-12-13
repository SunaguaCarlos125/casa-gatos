import { ImageResponse } from "next/og";

export const size = {
  width: 192,
  height: 192,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FAF7F2",
          borderRadius: 42,
          border: "6px solid #E6DDD1",
        }}
      >
        <svg width="136" height="136" viewBox="0 0 32 32" fill="none">
          <path
            d="M7 14L6 5.5L13 10C14.8 9.4 17.2 9.4 19 10L26 5.5L25 14C26.3 15.6 27 17.5 27 19.5C27 24.2 22.1 27.5 16 27.5C9.9 27.5 5 24.2 5 19.5C5 17.5 5.7 15.6 7 14Z"
            fill="#FFFFFF"
            stroke="#2D2622"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="18.5" r="1.5" fill="#2D2622" />
          <circle cx="20" cy="18.5" r="1.5" fill="#2D2622" />
          <path
            d="M15 21L16 22L17 21"
            stroke="#C26D4A"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
