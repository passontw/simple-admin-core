import { useEffect } from 'react';
import { IconLogin2, IconShieldCheck } from '@tabler/icons-react';
import { CrudView, dateInputToTimestamp, timestampToDateInput } from '@sa/ui';
import { statusField, toOptions, withAll } from '@sa/features';

const COLUMNS = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: '租戶名稱' },
    { key: 'contactName', label: '聯絡人名稱' },
    { key: 'expiredAt', label: '到期時間', type: 'datetime' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const TENANT_APP_URL = import.meta.env.VITE_TENANT_APP_URL || 'http://localhost:5174';

const TenantView = ({
    plans,
    loadPlans,
    onReauthorize,
    onLogout,
    onNotify,
    openUrl = (url) => window.location.assign(url),
    ...crud
}) => {
    useEffect(() => {
        loadPlans();
    }, [loadPlans]);

    const planOptions = toOptions(plans);

    const searchFields = [
        { name: 'name', label: '租戶名稱' },
        { name: 'contactName', label: '聯絡人名稱' },
        { name: 'contactMobile', label: '聯絡人手機號', type: 'tel' },
        { name: 'planId', label: '套餐', type: 'select', options: withAll(planOptions) }
    ];
    const fields = [
        { name: 'name', label: '租戶名稱', required: true },
        { name: 'contactName', label: '聯絡人名稱', required: true },
        { name: 'contactMobile', label: '聯絡人手機號', type: 'tel', required: true },
        { name: 'remark', label: '備註' },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'planId', label: '套餐', type: 'select', required: true, options: planOptions },
        { name: 'expiredAt', label: '到期時間', type: 'date', required: true },
        statusField
    ];
    const actions = [
        {
            label: '重置租戶管理員權限',
            icon: IconShieldCheck,
            confirm: {
                title: '重置租戶管理員權限',
                text: () => '租戶管理員的權限會依目前套餐重新授權。',
                run: (row, callbacks) => onReauthorize({ id: row.id, ...callbacks })
            }
        },
        {
            label: '登入租戶後台',
            icon: IconLogin2,
            confirm: {
                title: '登入租戶後台',
                text: () => '是否以管理員身分登入租戶後台？您將退出目前帳戶。此操作建議寫入稽核紀錄。',
                run: (_row, { onSuccess }) => {
                    onLogout();
                    openUrl(TENANT_APP_URL);
                    onNotify('正在前往租戶後台');
                    onSuccess();
                }
            }
        }
    ];

    return (
        <CrudView
            {...crud}
            noun="租戶"
            columns={COLUMNS}
            searchFields={searchFields}
            fields={fields}
            actions={actions}
            toForm={(row) => ({ ...row, expiredAt: timestampToDateInput(row.expiredAt) })}
            fromForm={(values) => ({ ...values, expiredAt: dateInputToTimestamp(values.expiredAt) })}
        />
    );
};

export default TenantView;
