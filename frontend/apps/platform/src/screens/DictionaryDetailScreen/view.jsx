import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { Alert, Box, Button } from '@mui/material';
import { IconArrowLeft } from '@tabler/icons-react';
import { CrudView } from '@sa/ui';
import { statusField } from '@sa/features';

const COLUMNS = [
    { key: 'title', label: '顯示名稱' },
    { key: 'key', label: '鍵' },
    { key: 'value', label: '值' },
    { key: 'sort', label: '排序' },
    { key: 'status', label: '狀態', type: 'status' }
];

const SEARCH = [{ name: 'key', label: '鍵' }];

const FIELDS = [
    { name: 'title', label: '顯示名稱', required: true },
    { name: 'key', label: '鍵', required: true },
    { name: 'value', label: '值', required: true },
    { name: 'sort', label: '排序', type: 'number' },
    statusField
];

const DictionaryDetailView = ({ dictionary, onLoadDictionary, onResetDictionary, ...crud }) => {
    const dictionaryId = Number(useParams().dictionaryId);
    const params = useMemo(() => ({ dictionaryId }), [dictionaryId]);

    useEffect(() => {
        onLoadDictionary(dictionaryId);
        return () => onResetDictionary();
    }, [dictionaryId, onLoadDictionary, onResetDictionary]);

    if (dictionary === null) return <Alert severity="warning">找不到這筆字典</Alert>;

    return (
        <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                <Button component={Link} to="/dictionary" startIcon={<IconArrowLeft size="1rem" />}>
                    返回字典管理
                </Button>
                {dictionary && `${dictionary.title}（${dictionary.name}）`}
            </Box>
            <CrudView noun="鍵值" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} params={params} {...crud} />
        </>
    );
};

export default DictionaryDetailView;
