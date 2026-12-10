import * as Yup from 'yup';

/**
 * 欄位定義：{ name, label, type, required, options, multiple, schema }
 * type: text | number | tel | email | password | url | date | select | radio | image
 */
const EMPTY_BY_TYPE = { image: '', radio: '' };

export const emptyValue = (field) => (field.multiple ? [] : (EMPTY_BY_TYPE[field.type] ?? ''));

export const toFormValues = (fields, row = {}) =>
    Object.fromEntries(fields.map((field) => [field.name, row[field.name] ?? field.defaultValue ?? emptyValue(field)]));

// yup 的 url() 不接受 localhost，改以 URL 解析判斷
const isHttpUrl = (value) => !value || (URL.canParse(value) && /^https?:$/.test(new URL(value).protocol));

const baseSchema = (field) => {
    if (field.multiple) return Yup.array();
    switch (field.type) {
        case 'number':
            return Yup.number()
                .transform((value, original) => (original === '' ? undefined : value))
                .typeError(`${field.label}必須是數字`)
                .min(0, `${field.label}不可小於 0`);
        case 'email':
            return Yup.string().email('電子信箱格式不正確');
        case 'url':
            return Yup.string().test('url', '網址格式不正確', isHttpUrl);
        case 'tel':
            return Yup.string().matches(/^\d{8,18}$/, { message: '請輸入 8 到 18 位數字', excludeEmptyString: true });
        case 'radio':
        case 'select':
            return Yup.mixed();
        default:
            return Yup.string();
    }
};

const fieldSchema = (field) => {
    const schema = field.schema ?? baseSchema(field);
    if (!field.required) return schema;
    const message = `${field.label}為必填`;
    return field.multiple ? schema.min(1, message) : schema.required(message);
};

export const buildSchema = (fields) => Yup.object(Object.fromEntries(fields.map((field) => [field.name, fieldSchema(field)])));

/** 送出前將數字欄位由字串轉回數字 */
export const castValues = (fields, values) =>
    Object.fromEntries(
        fields.map((field) => {
            const value = values[field.name];
            return [field.name, field.type === 'number' && value !== '' ? Number(value) : value];
        })
    );
