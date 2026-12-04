"use client";

import { useCallback, useState } from "react";

export const useInView = () => {
  const [inView, setInView] = useState<boolean>(false);

  const ref = useCallback((node: Element | null) => {
    if (!node) return;

    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      setInView(false);
    };
  }, []);

  return { ref, inView };
};
