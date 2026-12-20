import { useEffect, useState } from "react";
import { detail } from "./site";
export function useDetail(path, summary) {
  const [value, set] = useState(null),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!summary) return;
    let active = true;
    detail(path)
      .then((row) => {
        if (active) set({ path, row });
      })
      .catch(() => {
        if (active)
          set({
            path,
            row: {
              ...summary,
              photoError: true,
              retryPhotos: () => {
                set(null);
                retry((x) => x + 1);
              },
            },
          });
      });
    return () => {
      active = false;
    };
  }, [path, summary, attempt]);
  return !summary
    ? null
    : value?.path === path
      ? value.row
      : { ...summary, loadingPhotos: true };
}
