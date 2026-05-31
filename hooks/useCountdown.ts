// hooks/useCountdown.ts
// 倒计时 Hook（带类型）
// ----------------------------------------------------

import { useEffect, useState } from 'react';

interface CountdownTime {
  total: number;
  hours: string;
  minutes: string;
  seconds: string;
}

const calc = (target: number): CountdownTime => {
  const diff = Math.max(0, target - Date.now());
  return {
    total: diff,
    hours: String(Math.floor(diff / 3600000) % 24).padStart(2, '0'),
    minutes: String(Math.floor(diff / 60000) % 60).padStart(2, '0'),
    seconds: String(Math.floor(diff / 1000) % 60).padStart(2, '0'),
  };
};

const useCountdown = (target: Date | number): CountdownTime => {
  const targetMs = target instanceof Date ? target.getTime() : target;
  const [time, setTime] = useState<CountdownTime>(() => calc(targetMs));

  useEffect(() => {
    if (time.total <= 0) return;

    const timer = setInterval(() => {
      const next = calc(targetMs);
      setTime(next);
      if (next.total <= 0) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [targetMs]); // eslint-disable-line react-hooks/exhaustive-deps

  return time;
};

export default useCountdown;
