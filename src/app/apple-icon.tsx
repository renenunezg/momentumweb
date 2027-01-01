import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Match app/icon.svg’s current Momentum mark. iOS rounds the square background itself.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#101114" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path fill="#36B098" transform="matrix(.061 0 .01098 -.061 8 48)" d="M0 0V296C0 435 76 519 209 519C276 519 327 494 360 449C392 494 443 519 511 519C644 519 720 435 720 296V0H588V301C588 366 559 401 509 401C459 401 426 366 426 301V88L294 0V301C294 366 261 401 211 401C161 401 132 366 132 301V0Z"/>
        </svg>
      </div>
    ),
    size,
  );
}
