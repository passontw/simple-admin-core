import { useEffect } from 'react';
import { API_GROUP_LABELS } from '@sa/core';
import { buildTree, TreeDialog } from '@sa/ui';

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

const KINDS = {
    menu: {
        title: '菜單權限',
        // 上層菜單本身也是權限，任一下層勾選即一併授權
        parentChecked: 'any',
        toNodes: menuNodes,
        toKeys: (value) => value,
        toValues: (keys) => keys
    },
    api: {
        title: '接口權限',
        // 服務與分組只是歸類，全部接口勾選才顯示為勾選
        parentChecked: 'all',
        toNodes: apiNodes,
        toKeys: (value) => value.map(apiKey),
        toValues: (keys) =>
            keys
                .filter((key) => !key.startsWith('service:') && !key.startsWith('group:'))
                .map((key) => {
                    const [method, path] = key.split(' ');
                    return { path, method };
                })
    }
};

/** 角色與套餐共用的菜單權限、接口權限對話框 */
const PermissionDialogView = ({ owner, kind, id, rows, value, onLoad, onSave, onReset, onClose }) => {
    const { title, parentChecked, toNodes, toKeys, toValues } = KINDS[kind];

    useEffect(() => {
        onLoad({ owner, kind, id, onError: onClose });
        return () => onReset();
    }, [owner, kind, id, onLoad, onReset, onClose]);

    return (
        <TreeDialog
            title={title}
            parentChecked={parentChecked}
            nodes={value === null ? [] : toNodes(rows)}
            value={value === null ? null : toKeys(value)}
            onSubmit={(keys) => onSave({ owner, kind, id, values: toValues(keys), onSuccess: onClose })}
            onClose={onClose}
        />
    );
};

export default PermissionDialogView;
