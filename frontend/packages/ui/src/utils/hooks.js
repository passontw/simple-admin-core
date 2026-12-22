import { useRef, useEffect } from 'react';

/** 元件掛載時執行一次 fn，使用 useRef 守衛取代 useEffect */
export const useMount = (fn) => {
    const ref = useRef(false);
    if (!ref.current) {
        ref.current = true;
        fn();
    }
};

/** 綁定 window 全域事件，handler 更新不需重新綁定 */
export const useWindowEvent = (type, handler) => {
    const handlerRef = useRef(handler);
    handlerRef.current = handler;
    useEffect(() => {
        const listener = (e) => handlerRef.current(e);
        window.addEventListener(type, listener);
        return () => window.removeEventListener(type, listener);
    }, [type]);
};
