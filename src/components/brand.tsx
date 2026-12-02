import { defaultSettings, type BrandSettings } from "../lib/brand-settings";
export default function Brand({studio=false,settings=defaultSettings}:{studio?:boolean;settings?:BrandSettings}) {
  return <a className="brand" href={studio ? "../index.html" : "./index.html"} aria-label={`${settings.brandName} home`}><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M4 26C7 10 12 5 21 7S33 11 36 21M4 32C11 33 8 17 19 13S30 19 36 27M7 37C19 31 11 25 23 21S26 29 36 33M15 38C23 33 21 29 28 28" stroke="currentColor" strokeWidth="1.15"/><circle cx="24" cy="15" r="2" fill="currentColor"/></svg></span><span><strong>{settings.brandName}</strong><small>{studio ? "Owner studio" : settings.subtitle}</small></span></a>;
}
