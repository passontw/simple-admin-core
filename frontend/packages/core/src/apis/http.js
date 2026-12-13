const BASE_URL = import.meta.env.VITE_DOMAIN_URL ?? 'http://localhost:9100';

let getTokenFn = () => null;

export const setGetToken = (fn) => {
    getTokenFn = fn;
};

class ApiError extends Error {
    constructor(message, code) {
        super(message);
        this.name = 'ApiError';
        this.code = code;
    }
}

const request = async (method, path, body) => {
    const token = getTokenFn();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        ...(body !== undefined && { body: JSON.stringify(body) })
    });

    const json = await res.json();

    if (!res.ok || json.code !== 0) {
        throw new ApiError(json.msg || '操作失敗，請稍後再試', json.code ?? res.status);
    }

    return json;
};

export const http = {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body)
};
