"use client";

import { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { StyleRegistry, createStyleRegistry } from "styled-jsx";

/**
 * Next.js App Router doesn't wire up styled-jsx's SSR style extraction by
 * default — without this registry, every `<style jsx>` block in the app
 * (the entire component-scoped visual design system) only gets injected by
 * client JS after hydration, causing a flash-of-unstyled-content on every
 * section. This is the official Next.js-documented fix.
 */
export function StyledJsxRegistry({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => createStyleRegistry());

  useServerInsertedHTML(() => {
    const styles = registry.styles();
    registry.flush();
    return <>{styles}</>;
  });

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>;
}
