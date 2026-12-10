import { useState } from 'react';
import { IconApps, IconLink } from '@tabler/icons-react';
import { API_GROUP_LABELS, useApi } from '@sa/core';
import { buildTree, TreeDialog, useNotify } from '@sa/ui';

const apiKey = ({ method, path }) => `${method} ${path}`;

const menuNodes = (menus) => {
    const toNode = (menu) => ({ key: menu.id, label: menu.title, children: menu.children.map(toNode) });
    return buildTree(menus).map(toNode);
};

const groupBy = (rows, key) =>
    rows.reduce((groups, row) => groups.set(row[key], [...(groups.get(row[key]) ?? []), row]), new Map());

/** 服務 > 分組 > 接口 */
const apiNodes = (apis) =>
    [...groupBy(apis, 'serviceName')].map(([service, serviceApis]) => ({
        key: `service:${service}`,
        label: service,
        children: [...groupBy(serviceApis, 'group')].map(([group, groupApis]) => ({
            key: `group:${service}:${group}`,
            label: API_GROUP_LABELS[group] ?? group,
            children: groupApis.map((api) => ({ key: apiKey(api), label: api.description }))
        }))
    }));

/**
 * 角色與套餐共用的菜單權限、接口權限對話框。
 * authority: { getMenuIds, saveMenuIds, getApis, saveApis }
 */
export const usePermissionDialogs = (authority) => {
    const api = useApi();
    const notify = useNotify();
    const [dialog, setDialog] = useState(null);

    const open = async (type, row) => {
        setDialog({ type, id: row.id, nodes: [], value: null });
        try {
            let nodes;
            let value;
            if (type === 'menu') {
                const [menus, saved] = await Promise.all([api.menu.list(), authority.getMenuIds(row.id)]);
                nodes = menuNodes(menus.data.data);
                value = saved.data;
            } else {
                const [apis, saved] = await Promise.all([api.endpoint.list(), authority.getApis(row.id)]);
                nodes = apiNodes(apis.data.data);
                value = saved.data.map(apiKey);
            }
            setDialog({ type, id: row.id, nodes, value });
        } catch (error) {
            notify.error(error);
            setDialog(null);
        }
    };

    const save = async (keys) => {
        try {
            if (dialog.type === 'menu') {
                await authority.saveMenuIds(dialog.id, keys);
            } else {
                const apis = keys
                    .filter((key) => !key.startsWith('service:') && !key.startsWith('group:'))
                    .map((key) => {
                        const [method, path] = key.split(' ');
                        return { path, method };
                    });
                await authority.saveApis(dialog.id, apis);
            }
            notify.success('權限已儲存');
            setDialog(null);
        } catch (error) {
            notify.error(error);
        }
    };

    return {
        actions: [
            { label: '菜單權限', icon: IconApps, onClick: (row) => open('menu', row) },
            { label: '接口權限', icon: IconLink, onClick: (row) => open('api', row) }
        ],
        dialog: dialog && (
            <TreeDialog
                title={dialog.type === 'menu' ? '菜單權限' : '接口權限'}
                nodes={dialog.nodes}
                value={dialog.value}
                onSubmit={save}
                onClose={() => setDialog(null)}
            />
        )
    };
};
