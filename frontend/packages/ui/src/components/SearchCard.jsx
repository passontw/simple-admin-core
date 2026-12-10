import { useState } from 'react';
import { Form, Formik } from 'formik';
import { Box, Button, Collapse, Stack } from '@mui/material';

import MainCard from './MainCard';
import { FieldGrid } from './FormFields';
import { toFormValues } from './fields';

const SearchCard = ({ fields, onSearch }) => {
    const [expanded, setExpanded] = useState(true);
    const initialValues = toFormValues(fields);

    return (
        <MainCard contentSX={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Formik initialValues={initialValues} onSubmit={(values) => onSearch(values)}>
                {({ resetForm }) => (
                    <Form noValidate role="search">
                        <Collapse in={expanded}>
                            <Box sx={{ pt: 1, pb: 1.5 }}>
                                <FieldGrid fields={fields} columns={3} />
                            </Box>
                        </Collapse>
                        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    resetForm();
                                    onSearch(initialValues);
                                }}
                            >
                                重置
                            </Button>
                            <Button type="submit" variant="contained">
                                搜尋
                            </Button>
                            <Button onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
                                {expanded ? '收起' : '展開'}
                            </Button>
                        </Stack>
                    </Form>
                )}
            </Formik>
        </MainCard>
    );
};

export default SearchCard;
