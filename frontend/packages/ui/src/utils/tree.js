/** 將扁平資料依 parentId 組成樹；找不到上層的節點視為根節點 */
export const buildTree = (rows, parentKey = 'parentId', idKey = 'id') => {
    const nodes = new Map(rows.map((row) => [row[idKey], { ...row, children: [] }]));
    const roots = [];
    nodes.forEach((node) => {
        const parent = nodes.get(node[parentKey]);
        (parent ? parent.children : roots).push(node);
    });
    return roots;
};

/** 依展開狀態攤平成表格列，附上層級 */
export const flattenTree = (nodes, expanded, level = 0) =>
    nodes.flatMap((node) => [
        { ...node, level },
        ...(expanded.has(node.id) ? flattenTree(node.children, expanded, level + 1) : [])
    ]);
