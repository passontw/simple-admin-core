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

const leafKeys = (node) => (node.children?.length ? node.children.flatMap(leafKeys) : [node.key]);

/** 下層接口全部已授權的服務與分組 */
const completeGroupKeys = (nodes, granted) =>
    nodes.flatMap((node) => {
        if (!node.children?.length) return [];
        const complete = leafKeys(node).every((key) => granted.has(key));
        return [...(complete ? [node.key] : []), ...completeGroupKeys(node.children, granted)];
    });

const KINDS = {
    menu: {
        title: '菜單權限',
        toNodes: menuNodes,
        toKeys: (value) => value,
        toValues: (keys) => keys
    },
    api: {
        title: '接口權限',
        toNodes: apiNodes,
        // 服務與分組只是歸類，開啟時全部接口已授權才顯示為勾選，不會儲存
        toKeys: (value, nodes) => {
            const keys = value.map(apiKey);
            return [...keys, ...completeGroupKeys(nodes, new Set(keys))];
        },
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
    const { title, toNodes, toKeys, toValues } = KINDS[kind];
    const nodes = value === null ? [] : toNodes(rows);

    useEffect(() => {
        onLoad({ owner, kind, id, onError: onClose });
        return () => onReset();
    }, [owner, kind, id, onLoad, onReset, onClose]);

    return (
        <TreeDialog
            title={title}
            nodes={nodes}
            value={value === null ? null : toKeys(value, nodes)}
            onSubmit={(keys) => onSave({ owner, kind, id, values: toValues(keys), onSuccess: onClose })}
            onClose={onClose}
        />
    );
};

export default PermissionDialogView;
