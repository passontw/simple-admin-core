import { useState } from 'react';
import { Form, Formik } from 'formik';
import { Box } from '@mui/material';

import { FieldGrid } from './FormFields';
import { toFormValues } from './fields';
import { buttonSx, designSx, panelSx, primaryButtonSx } from '../layout/designSx';

const SearchCard = ({ fields, onSearch }) => {
    const [expanded, setExpanded] = useState(true);
    const initialValues = toFormValues(fields);

    return (
        <Formik initialValues={initialValues} onSubmit={(values) => onSearch(values)}>
            <Box component={Form} noValidate role="search" sx={[designSx, panelSx, { m: 0, p: '16px', gap: '12px' }]}>
                {expanded && <FieldGrid fields={fields} columns={3} />}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    {/* type="reset" 由 Formik 還原欄位值 */}
                    <Box component="button" type="reset" onClick={() => onSearch(initialValues)} sx={buttonSx}>
                        重置
                    </Box>
                    <Box component="button" type="submit" sx={primaryButtonSx}>
                        搜尋
                    </Box>
                    <Box
                        component="button"
                        type="button"
                        onClick={() => setExpanded(!expanded)}
                        aria-expanded={expanded}
                        sx={[buttonSx, { border: 0, color: 'var(--ui-accent)' }]}
                    >
                        {expanded ? '收起' : '展開'}
                    </Box>
                </Box>
            </Box>
        </Formik>
    );
};

export default SearchCard;
