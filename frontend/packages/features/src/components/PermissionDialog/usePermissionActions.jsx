import { useState } from 'react';
import { ApiPermissionIcon } from '@sa/ui';

import PermissionDialog from './index';

/** 清單列的 API 授權操作與對應對話框。owner: 'role' | 'plan' */
export const usePermissionActions = (owner) => {
    const [target, setTarget] = useState(null);

    const actions = [
        {
            label: 'API 授權',
            icon: ApiPermissionIcon,
            onClick: (row) => setTarget({ id: row.id })
        }
    ];

    const dialog =
        target ? (
            <PermissionDialog
                owner={owner}
                kind="api"
                id={target.id}
                onClose={() => setTarget(null)}
            />
        ) : null;

    return { actions, dialog };
};
