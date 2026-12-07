import logoSrc from "../assets/bmtc_logo.svg";

export default function BmtcLogo({ size = 48, className = "" }) {
  return (
    <img
      src={logoSrc}
      alt="Bangalore Metropolitan Transport Corporation"
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 object-contain select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}