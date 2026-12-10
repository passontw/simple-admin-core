import { useId, useState } from 'react';
import { useFormikContext } from 'formik';
import {
    Avatar,
    Box,
    Button,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    IconButton,
    InputAdornment,
    MenuItem,
    Radio,
    RadioGroup,
    TextField
} from '@mui/material';
import { IconEye, IconEyeOff, IconUpload } from '@tabler/icons-react';

const ImageField = ({ field, value, onChange }) => {
    const readFile = (event) => {
        const [file] = event.target.files;
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => onChange(reader.result);
        reader.readAsDataURL(file);
    };

    return (
        <FormControl>
            <FormLabel>{field.label}</FormLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <Avatar src={value || undefined} alt={field.label} sx={{ width: 64, height: 64 }} />
                <Button component="label" variant="outlined" startIcon={<IconUpload size="1.1rem" />}>
                    上傳圖片
                    <input hidden type="file" accept="image/*" onChange={readFile} />
                </Button>
            </Box>
        </FormControl>
    );
};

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
        return (
            <FormControl error={Boolean(error)} required={field.required}>
                <FormLabel id={id}>{field.label}</FormLabel>
                <RadioGroup
                    row
                    aria-labelledby={id}
                    value={String(value)}
                    onChange={(event) =>
                        setFieldValue(field.name, field.options.find((option) => String(option.value) === event.target.value).value)
                    }
                >
                    {field.options.map((option) => (
                        <FormControlLabel key={String(option.value)} value={String(option.value)} control={<Radio />} label={option.label} />
                    ))}
                </RadioGroup>
                {error && <FormHelperText>{error}</FormHelperText>}
            </FormControl>
        );
    }

    const isPassword = field.type === 'password';
    const isSelect = field.type === 'select';
    const inputType = isPassword && showPassword ? 'text' : field.type;

    return (
        <TextField
            id={id}
            fullWidth
            size="small"
            name={field.name}
            label={field.label}
            required={field.required}
            select={isSelect}
            type={isSelect ? undefined : (inputType ?? 'text')}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(error)}
            helperText={error ?? field.helperText}
            slotProps={{
                inputLabel: field.type === 'date' ? { shrink: true } : undefined,
                select: isSelect ? { multiple: field.multiple } : undefined,
                input: isPassword
                    ? {
                          endAdornment: (
                              <InputAdornment position="end">
                                  <IconButton
                                      aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                                      edge="end"
                                      onClick={() => setShowPassword(!showPassword)}
                                  >
                                      {showPassword ? <IconEye size="1.1rem" /> : <IconEyeOff size="1.1rem" />}
                                  </IconButton>
                              </InputAdornment>
                          )
                      }
                    : undefined
            }}
        >
            {isSelect &&
                field.options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                        {option.label}
                    </MenuItem>
                ))}
        </TextField>
    );
};

export const FieldGrid = ({ fields, columns = 1 }) => (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: `repeat(${columns}, minmax(0, 1fr))` } }}>
        {fields.map((field) => (
            <FormField key={field.name} field={field} />
        ))}
    </Box>
);
