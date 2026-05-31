// hooks/useDebounce.ts
// 泛型防抖 Hook - 任何类型的值都能用
// ----------------------------------------------------

import { useEffect, useState } from 'react';

const useDebounce = <T,>(value: T, delay = 300): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
