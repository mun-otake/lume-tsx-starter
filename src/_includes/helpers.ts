/**
 * helpers — コンポーネントと _config.ts で共有するユーティリティ (Lume プラグインではない)
 *
 * コンポーネントからは `#helpers` エイリアス (package.json の imports) で import し、
 * _config.ts では tag helper として登録される。
 */

import bcd from "@mdn/browser-compat-data" with { type: "json" };
import config from "../_data/config.ts";

/**
 * HTML attribute sets
 */
/**
 * Global HTML attribute keys
 */
const GLOBAL_ATTRIBUTES = new Set(Object.keys(bcd.html.global_attributes));

/**
 * All HTML attribute keys
 */
const HTML_ATTRIBUTES = new Set([
  ...GLOBAL_ATTRIBUTES,
  ...Object.values(bcd.html.elements).flatMap((el) => Object.keys(el || {})),
]);

/**
 * Return only HTML attributes, excluding Lume-specific properties.
 *
 * @example <a {...useAttrs(props)}>
 * @example <a {...useAttrs(props, "", ["variant", "size"])}>
 * @example <a {...useAttrs(props, "a", ["variant", "size"])}>
 */
export const useAttrs = (props: Partial<Lume.Data>, tagName?: string, omitKeys: string[] = []) => {
  const attrs: Record<string, unknown> = {};
  const omitSet = new Set(omitKeys);

  const allowedAttributes =
    tagName && bcd.html.elements[tagName]
      ? new Set([...GLOBAL_ATTRIBUTES, ...Object.keys(bcd.html.elements[tagName])])
      : HTML_ATTRIBUTES;

  for (const key in props) {
    if (omitSet.has(key)) continue;

    if (allowedAttributes.has(key) || key.startsWith("data-") || key.startsWith("aria-")) {
      attrs[key] = props[key];
    }
  }
  return attrs;
};

/**
 * Range array
 *
 * @param start
 * @param end
 * @returns range array
 */
export const range = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

/**
 * Path join
 *
 * @param paths
 * @returns joined path
 */
export function pathJoin(...paths: string[]) {
  const firstPath = paths[0] || "";
  const protocolMatch = firstPath.match(/^(https?:\/\/)/i);
  const protocol = protocolMatch ? protocolMatch[1] : "";

  const pathsWithoutProtocol = paths.map((path, index) => {
    if (index === 0 && protocol) {
      return path.replace(protocol, "");
    }
    return path;
  });

  const result = pathsWithoutProtocol
    .map((path, index) => {
      if (index === paths.length - 1) {
        return path;
      }
      return path?.replace(/\/+$/, "");
    })
    .join("/")
    .replace(/\/{2,}/g, "/");

  return protocol + result;
}

/**
 * Get Lang Root path
 *
 * @param path
 * @returns root path
 */
export const langPath = (path: string, lang: string, defaultLang: string = config.lang) =>
  pathJoin("/", lang === defaultLang ? "" : `/${lang}/`, path);
