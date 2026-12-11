const pad = (value) => String(value).padStart(2, '0');

const toDateParts = (timestamp) => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const formatDateTime = (timestamp) => {
    if (!timestamp) return '—';
    const date = new Date(timestamp);
    return `${toDateParts(timestamp)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

/** 日期欄位轉時間戳。與 previous 同一天時沿用原值，保留時分秒 */
export const dateInputToTimestamp = (value, previous) => {
    if (!value) return null;
    if (previous && toDateParts(previous) === value) return previous;
    return new Date(`${value}T00:00:00`).getTime();
};
