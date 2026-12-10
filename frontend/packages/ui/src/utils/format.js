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

export const timestampToDateInput = (timestamp) => (timestamp ? toDateParts(timestamp) : '');

export const dateInputToTimestamp = (value) => (value ? new Date(`${value}T00:00:00`).getTime() : null);
