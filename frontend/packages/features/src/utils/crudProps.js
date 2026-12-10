/** 清單頁容器共用：將清單領域的 actions 對應到 CrudView 的事件 */
export const crudDispatch = (actions) => ({
    onQuery: actions.list,
    onReset: actions.reset,
    onCreate: actions.create,
    onUpdate: actions.update,
    onRemove: actions.remove
});
