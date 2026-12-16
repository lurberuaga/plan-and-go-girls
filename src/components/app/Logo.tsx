import logo from "@/assets/brand/logo.png.asset.json";
import pin from "@/assets/brand/pin.png.asset.json";

export function Logo({ className }: { className?: string }) {
  return <img src={logo.url} alt="Plan & Go · Plan it. Go live it." className={className} />;
}

export function LogoPin({ className }: { className?: string }) {
  return <img src={pin.url} alt="Plan & Go" className={className} />;
}
