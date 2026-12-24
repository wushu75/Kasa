import type { ComponentProps } from "react";

/** Stands in for next/link: the one-file version moves between views with plain #names. */
export function toHash(href: string) {
  if (href.startsWith("#")) return href;
  const url = new URL(href, "http://kasa.local");
  if (url.hash) return url.hash;
  if (url.pathname === "/demo") {
    const language = url.searchParams.get("language");
    return language ? `#demo-${language}` : "#demo";
  }
  if (url.pathname.startsWith("/dashboard/")) return `#call-${url.pathname.split("/")[2]}`;
  return url.pathname === "/dashboard" ? "#dashboard" : "#home";
}

export default function Link({ href, prefetch, scroll, ...props }: Omit<ComponentProps<"a">, "href"> & { href: string; prefetch?: boolean; scroll?: boolean }) {
  void prefetch;
  void scroll;
  return <a href={toHash(href)} {...props} />;
}
