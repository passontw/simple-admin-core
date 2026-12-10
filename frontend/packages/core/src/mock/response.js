/** 回應封裝比照 api/desc/base.api：{ code, msg, data } */
export class ApiError extends Error {
    constructor(message, code = 1) {
        super(message);
        this.name = 'ApiError';
        this.code = code;
    }
}

export const respond = async (data, msg = '成功') => structuredClone({ code: 0, msg, ...(data !== undefined && { data }) });

export const fail = async (message, code) => {
    throw new ApiError(message, code);
};
