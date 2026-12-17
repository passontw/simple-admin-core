import { useEffect } from 'react';
import { CrudView, dateInputToTimestamp, LogoutIcon } from '@sa/ui';

import { statusField, toOptions } from '../../utils/options';

const COLUMNS = [
    { key: 'username', label: '用戶名' },
    { key: 'nickname', label: '暱稱' },
    { key: 'email', label: '信箱' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const toList = (value) => (value === '' ? [] : [value]);

const UserView = ({
    roles,
    loadRoles,
    onForceLogout,
    formHint,
    ...crud
}) => {
    useEffect(() => {
        loadRoles();
    }, [loadRoles]);

    const roleOptions = toOptions(roles);
    const searchFields = [
        { name: 'username', label: '用戶名' },
        { name: 'nickname', label: '暱稱' },
        { name: 'roleIds', label: '角色', type: 'select', options: roleOptions },
        { name: 'mobile', label: '手機號碼', type: 'tel' },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'description', label: '用戶描述' }
    ];
    const fields = [
        { name: 'avatar', label: '頭像', type: 'image', blankOnEdit: true },
        { name: 'username', label: '用戶名', required: true },
        { name: 'nickname', label: '暱稱', required: true },
        { name: 'description', label: '用戶描述', blankOnEdit: true },
        { name: 'homePath', label: '用戶首頁' },
        { name: 'mobile', label: '手機號碼', type: 'tel', blankOnEdit: true },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'password', label: '密碼', type: 'password' },
        { name: 'roleIds', label: '角色', type: 'select', required: true, options: roleOptions, blankOnEdit: true },
        { name: 'expiredAt', label: '過期時間', type: 'date', blankOnEdit: true },
        { ...statusField, required: true }
    ];

    return (
        <CrudView
            {...crud}
            noun="用戶"
            columns={COLUMNS}
            searchFields={searchFields}
            fields={fields}
            formHint={formHint}
            fromForm={(values, row) => ({
                ...values,
                roleIds: toList(values.roleIds),
                expiredAt: dateInputToTimestamp(values.expiredAt, row?.expiredAt)
            })}
            actions={[
                {
                    label: '強制登出',
                    icon: LogoutIcon,
                    confirm: {
                        title: '強制登出',
                        text: () => '該用戶目前的令牌會失效，需要重新登入。',
                        confirmText: '強制登出',
                        danger: true,
                        run: (row, callbacks) => onForceLogout({ id: row.id, ...callbacks })
                    }
                }
            ]}
        />
    );
};

export default UserView;
