import { useEffect, useRef } from 'react';

/** 元件掛載時只執行一次 callback；業務元件以此取代直接使用 useEffect */
const useMount = (callback) => {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    callback();
  }, [callback]);
};

export default useMount;
