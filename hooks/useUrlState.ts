// hooks/useUrlState.ts
// URL 查询参数 ↔ React 状态的双向绑定
// ----------------------------------------------------

'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type UrlStateReturn = [string, (newValue: string) => void];

const useUrlState = (key: string, defaultValue = ''): UrlStateReturn => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const value = searchParams.get(key) ?? defaultValue;

  const setValue = useCallback(
    (newValue: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newValue == null || newValue === '' || newValue === defaultValue) {
        params.delete(key);
      } else {
        params.set(key, String(newValue));
      }
      const queryString = params.toString();
      const newPath = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(newPath, { scroll: false });
    },
    [key, defaultValue, pathname, router, searchParams]
  );

  return [value, setValue];
};

export default useUrlState;
