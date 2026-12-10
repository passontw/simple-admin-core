import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 載入非同步資料。load 必須以 useCallback 固定，參考改變時重新載入。
 * 只採用最後一次請求的結果。
 */
export const useAsyncData = (load, initialData, onError) => {
    const [result, setResult] = useState({ data: initialData, source: null });
    const latestRequest = useRef(0);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onErrorRef.current = onError;
    });

    const reload = useCallback(() => {
        latestRequest.current += 1;
        const request = latestRequest.current;
        const settle = (next) => {
            if (request === latestRequest.current) setResult((current) => ({ ...current, ...next, source: load }));
        };
        return load().then(
            (data) => settle({ data }),
            (error) => {
                settle({});
                onErrorRef.current?.(error);
            }
        );
    }, [load]);

    useEffect(() => {
        reload();
    }, [reload]);

    return { data: result.data, loading: result.source !== load, reload };
};
