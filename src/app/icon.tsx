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
          borderRadius: 44,
          border: "6px solid #E6DDD1",
        }}
      >
        <svg width="148" height="148" viewBox="0 0 120 120" fill="none">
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
      </div>
    ),
    { ...size }
  );
}
