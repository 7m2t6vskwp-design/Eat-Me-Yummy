import { useCallback, useEffect, useState } from "react";

/**
 * Minimal router for the admin area. Works on any static host:
 * "#/admin/..." or a plain "/admin" URL both open the admin panel.
 */
function currentPath(): string {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash) return hash;
  return /\/admin\/?$/.test(window.location.pathname) ? "/admin" : "/";
}

export function useHashRoute() {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const update = () => setPath(currentPath());
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("popstate", update);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    window.location.hash = to;
  }, []);

  const leaveAdmin = useCallback(() => {
    const cleanPath = window.location.pathname.replace(/\/admin\/?$/, "/");
    window.history.pushState(null, "", cleanPath);
    setPath("/");
  }, []);

  return { path, navigate, leaveAdmin };
}
