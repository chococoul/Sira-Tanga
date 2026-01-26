// hooks/usePaginationSettings.ts
import { useEffect, useState } from "react";

export function usePaginationSettings(totalItems: number) {
  const STEP = 50; // pas de 50
  const DEFAULT_PAGE = STEP; // valeur par défaut = 50

  const [paginationPerPage, setPaginationPerPage] = useState<number>(DEFAULT_PAGE);
  const [paginationOptions, setPaginationOptions] = useState<number[]>([]);
  const [isPaginationEnabled, setIsPaginationEnabled] = useState<boolean>(true);

  useEffect(() => {
    if (totalItems < 2) {
      setIsPaginationEnabled(false);
      setPaginationOptions([]);
    } else {
      setIsPaginationEnabled(true);

      const steps: number[] = [];
      let current = STEP;

      while (current < totalItems) {
        steps.push(current);
        current += STEP;
      }

      // si totalItems est multiple de STEP, on l’ajoute
      // sinon on ajoute le multiple de STEP supérieur
      if (totalItems % STEP === 0) {
        steps.push(totalItems);
      } else {
        steps.push(Math.ceil(totalItems / STEP) * STEP);
      }

      setPaginationOptions(steps);
      setPaginationPerPage(DEFAULT_PAGE);
    }
  }, [totalItems]);

  return {
    paginationPerPage,
    setPaginationPerPage,
    paginationOptions,
    isPaginationEnabled,
  };
}
