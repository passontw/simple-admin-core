import { useId, useRef, useState } from 'react';
import { useFormikContext } from 'formik';
import { Avatar, Box, IconButton, MenuItem, Select } from '@mui/material';
import { IconEye, IconEyeOff } from '@tabler/icons-react';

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

/** 設計稿沒有多選樣式，沿用 MUI 的多選行為；收合時的外觀比照設計稿的下拉選單 */
const MultipleSelect = ({ field, id, value, onChange, onBlur }) => (
    <Select
        multiple
        name={field.name}
        labelId={`${id}-label`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        displayEmpty
        renderValue={(selected) =>
            field.options
                .filter((option) => selected.includes(option.value))
                .map((option) => option.label)
                .join(', ') || '請選擇'
        }
        sx={{
            height: 42,
            borderRadius: '8px',
            fontSize: 14,
            bgcolor: 'var(--ui-card)',
            color: 'var(--ui-text)',
            '& .MuiSelect-select': { pl: '12px', fontWeight: 400, lineHeight: 'normal', bgcolor: 'transparent' },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ui-field)', borderRadius: '8px' }
        }}
    >
        {field.options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
                {option.label}
            </MenuItem>
        ))}
    </Select>
);

export const FormField = ({ field }) => {
    const id = useId();
    const [showPassword, setShowPassword] = useState(false);
    const { values, errors, touched, handleChange, handleBlur, setFieldValue } = useFormikContext();
    const value = values[field.name];
    const error = touched[field.name] ? errors[field.name] : undefined;

    if (field.type === 'image') {
        return <ImageField field={field} value={value} onChange={(next) => setFieldValue(field.name, next)} />;
    }

    if (field.type === 'radio') {
        return <RadioField field={field} value={value} error={error} onChange={(next) => setFieldValue(field.name, next)} />;
    }

    const isPassword = field.type === 'password';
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
    if (field.multiple) {
        control = <MultipleSelect field={field} id={id} value={value} onChange={handleChange} onBlur={handleBlur} />;
    } else if (field.type === 'select') {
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
                type={isPassword && showPassword ? 'text' : (field.type ?? 'text')}
                placeholder="請輸入"
                onChange={handleChange}
                sx={[...controlSx, invalidSx, isPassword && { pr: '44px' }]}
            />
        );
    }

    return (
        <Box sx={fieldSx}>
            <Box component="label" id={`${id}-label`} htmlFor={field.multiple ? undefined : id} sx={labelSx}>
                <Caption field={field} />
            </Box>
            {isPassword ? (
                <Box sx={{ position: 'relative' }}>
                    {control}
                    <IconButton
                        size="small"
                        aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                        onClick={() => setShowPassword(!showPassword)}
                        sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
                    >
                        {showPassword ? <IconEye size="1.1rem" /> : <IconEyeOff size="1.1rem" />}
                    </IconButton>
                </Box>
            ) : (
                control
            )}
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
