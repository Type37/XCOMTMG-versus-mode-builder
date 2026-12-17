// Hash routes, so every place in the app is a link:
//   #/                     forces
//   #/f/<id>               a force's roster
//   #/f/<id>/u/<unitKey>   a unit in it
//   #/f/<id>/print         its print sheet
import { useEffect, useState } from "react";
export function parseHash(hash = window.location.hash) {
  const p = hash.replace(/^#\/?/, "").split("/");
  if (p[0] === "f" && p[1]) {
    if (p[2] === "print") return { view: "print", forceId: p[1] };
    return { view: "build", forceId: p[1], unitKey: p[2] === "u" ? p[3] || null : null };
  }
  return { view: "home" };
}
export const homeHref = "#/";
export const forceHref = (id) => `#/f/${id}`;
export const unitHref = (id, key) => `#/f/${id}/u/${key}`;
export const printHref = (id) => `#/f/${id}/print`;
export const nav = (h) => { window.location.hash = h; };
export const navReplace = (h) => {
  history.replaceState(null, "", h);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
};
export function useRoute() {
  const [route, setRoute] = useState(() => parseHash());
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
