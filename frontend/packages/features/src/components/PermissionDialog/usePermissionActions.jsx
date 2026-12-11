import { useCallback, useState } from 'react';
import { ApiPermissionIcon, MenuPermissionIcon } from '@sa/ui';

import PermissionDialog from '.';

/** 清單列的權限操作與對應對話框。owner: 'role' | 'plan' */
export const usePermissionActions = (owner) => {
    const [target, setTarget] = useState(null);
    const close = useCallback(() => setTarget(null), []);

    return {
        actions: [
            { label: '菜單權限', icon: MenuPermissionIcon, onClick: (row) => setTarget({ kind: 'menu', id: row.id }) },
            { label: '接口權限', icon: ApiPermissionIcon, onClick: (row) => setTarget({ kind: 'api', id: row.id }) }
        ],
        dialog: target && <PermissionDialog owner={owner} {...target} onClose={close} />
    };
};
