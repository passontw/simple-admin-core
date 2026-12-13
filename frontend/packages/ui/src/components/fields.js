import * as Yup from 'yup';

/**
 * 欄位定義：{ name, label, type, required, options, defaultValue, blankOnEdit, schema }
 * blankOnEdit: 編輯時不帶入既有值（比照設計稿）
 * type: text | number | tel | email | password | url | date | select | radio | image
 */
const initialValue = (field, row) => {
    if (row && field.blankOnEdit) return '';
    return row?.[field.name] ?? field.defaultValue ?? '';
};

/** row 為編輯中的資料；新增時不傳 */
export const toFormValues = (fields, row) => Object.fromEntries(fields.map((field) => [field.name, initialValue(field, row)]));

/** 編輯送出時略過開啟時空白且未填寫的欄位，避免覆蓋既有資料 */
export const omitUntouchedBlanks = (values, initialValues, formValues) =>
    Object.fromEntries(Object.entries(values).filter(([name]) => !(initialValues[name] === '' && formValues[name] === '')));

// yup 的 url() 不接受 localhost，改以 URL 解析判斷
const isHttpUrl = (value) => !value || (URL.canParse(value) && /^https?:$/.test(new URL(value).protocol));

const baseSchema = (field) => {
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

/** 單選控制項無法呈現多個既有值：留空代表保留原值，因此不要求重選 */
const keepsExistingValues = (field, row) => field.blankOnEdit && Array.isArray(row?.[field.name]) && row[field.name].length > 1;

const fieldSchema = (field, row) => {
    const schema = field.schema ?? baseSchema(field);
    return field.required && !keepsExistingValues(field, row) ? schema.required(`${field.label}為必填`) : schema;
};

export const buildSchema = (fields, row) => Yup.object(Object.fromEntries(fields.map((field) => [field.name, fieldSchema(field, row)])));

/** 送出前將數字欄位由字串轉回數字；留空的數字欄位不送出，由後端採預設值 */
export const castValues = (fields, values) =>
    Object.fromEntries(
        fields
            .filter((field) => !(field.type === 'number' && values[field.name] === ''))
            .map((field) => {
                const value = values[field.name];
                return [field.name, field.type === 'number' ? Number(value) : value];
            })
    );
