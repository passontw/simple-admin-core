import { useId, useRef } from 'react';
import { useFormikContext } from 'formik';
import { Avatar, Box } from '@mui/material';

import { buttonSx, designSx, inputSx } from '../layout/designSx';

const fieldSx = { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 };
const labelSx = { fontSize: 13, fontWeight: 500, p: 0 };
const errorSx = { fontSize: 12, color: '#c62828' };
const controlSx = [inputSx, { '&&': { boxSizing: 'border-box' } }];

const Caption = ({ field }) => (
    <>
        {field.required && (
            <Box component="span" sx={{ color: '#c62828' }}>
                *
            </Box>
        )}{' '}
        {field.label}
    </>
);

const Message = ({ error, helperText }) => {
    if (error) return <Box sx={errorSx}>{error}</Box>;
    return helperText ? <Box sx={{ fontSize: 12, color: 'var(--ui-sub)' }}>{helperText}</Box> : null;
};

const ImageField = ({ field, value, onChange }) => {
    const id = useId();
    const inputRef = useRef(null);
    const readFile = (event) => {
        const [file] = event.target.files;
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => onChange(reader.result);
        reader.readAsDataURL(file);
    };

    return (
        <Box sx={fieldSx}>
            <Box component="label" htmlFor={id} sx={labelSx}>
                <Caption field={field} />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {value && <Avatar src={value} alt={field.label} sx={{ width: 64, height: 64 }} />}
                <Box
                    component="button"
                    type="button"
                    id={id}
                    onClick={() => inputRef.current.click()}
                    sx={[buttonSx, { borderStyle: 'dashed', height: 88, width: 112 }]}
                >
                    上傳圖片
                </Box>
                <input ref={inputRef} hidden type="file" accept="image/*" onChange={readFile} />
            </Box>
        </Box>
    );
};

const RadioField = ({ field, value, error, onChange }) => (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0 }}>
        <Box component="legend" sx={labelSx}>
            <Caption field={field} />
        </Box>
        <Box sx={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {field.options.map((option) => (
                <Box component="label" key={String(option.value)} sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: 40 }}>
                    <input type="radio" name={field.name} checked={value === option.value} onChange={() => onChange(option.value)} />
                    {option.label}
                </Box>
            ))}
        </Box>
        <Message error={error} />
    </Box>
);

export const FormField = ({ field }) => {
    const id = useId();
    const { values, errors, touched, handleChange, handleBlur, setFieldValue } = useFormikContext();
    const value = values[field.name];
    const error = touched[field.name] ? errors[field.name] : undefined;

    if (field.type === 'image') {
        return <ImageField field={field} value={value} onChange={(next) => setFieldValue(field.name, next)} />;
    }

    if (field.type === 'radio') {
        return <RadioField field={field} value={value} error={error} onChange={(next) => setFieldValue(field.name, next)} />;
    }

    const common = {
        id,
        name: field.name,
        value,
        onBlur: handleBlur,
        'aria-required': field.required || undefined,
        'aria-invalid': Boolean(error)
    };
    const invalidSx = error ? { borderColor: '#c62828' } : {};

    let control;
    if (field.type === 'select') {
        const hasEmptyOption = field.options.some((option) => option.value === '');
        control = (
            <Box
                component="select"
                {...common}
                onChange={(event) =>
                    setFieldValue(field.name, field.options.find((option) => String(option.value) === event.target.value)?.value ?? '')
                }
                sx={[...controlSx, invalidSx]}
            >
                {!hasEmptyOption && <option value="">請選擇</option>}
                {field.options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </Box>
        );
    } else {
        control = (
            <Box
                component="input"
                {...common}
                type={field.type ?? 'text'}
                placeholder="請輸入"
                onChange={handleChange}
                sx={[...controlSx, invalidSx]}
            />
        );
    }

    return (
        <Box sx={fieldSx}>
            <Box component="label" htmlFor={id} sx={labelSx}>
                <Caption field={field} />
            </Box>
            {control}
            <Message error={error} helperText={field.helperText} />
        </Box>
    );
};

/** 欄數固定，窄螢幕不換欄（比照設計稿） */
export const FieldGrid = ({ fields, columns = 1 }) => (
    <Box sx={[designSx, { display: 'grid', gap: '14px', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }]}>
        {fields.map((field) => (
            <FormField key={field.name} field={field} />
        ))}
    </Box>
);
