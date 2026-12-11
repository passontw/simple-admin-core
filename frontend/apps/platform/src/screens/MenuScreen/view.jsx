import { CrudView, Tag } from '@sa/ui';
import { toOptions, YES_NO_OPTIONS } from '@sa/features';

const COLUMNS = [
    { key: 'title', label: '菜單名稱' },
    { key: 'serviceName', label: '所屬服務' },
    { key: 'path', label: '路由地址' },
    { key: 'sort', label: '排序' },
    { key: 'disabled', label: '狀態', render: (row) => <Tag positive={!row.disabled}>{row.disabled ? '停用' : '啟用'}</Tag> },
    { key: 'hideMenu', label: '隱藏', type: 'boolean' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const MENU_TYPES = [
    { value: 1, label: '菜單' },
    { value: 0, label: '目錄' },
    { value: 2, label: '頁面元素' }
];

const flag = (name, label) => ({ name, label, type: 'radio', options: YES_NO_OPTIONS, defaultValue: false });

/** 自身與所有子孫節點的 ID，避免選成自己的上級 */
const subtreeIds = (menus, id) => [id, ...menus.filter((menu) => menu.parentId === id).flatMap((menu) => subtreeIds(menus, menu.id))];

/** rows 為全部菜單，同時作為上級菜單選項 */
const MenuView = (props) => {
    const menus = props.rows;

    const fields = (row) => {
        const excluded = row ? subtreeIds(menus, row.id) : [];
        const parents = menus.filter((menu) => menu.menuType !== 2 && !excluded.includes(menu.id));

        return [
            { name: 'menuType', label: '菜單類型', type: 'radio', options: MENU_TYPES, defaultValue: 1, required: true },
            { name: 'name', label: '菜單名稱', required: true },
            { name: 'title', label: '顯示名稱', required: true },
            {
                name: 'parentId',
                label: '上級菜單',
                type: 'select',
                options: [{ value: 0, label: '根菜單' }, ...toOptions(parents.map((menu) => ({ id: menu.id, name: menu.title })))],
                blankOnEdit: true
            },
            { name: 'icon', label: '圖示', required: true, blankOnEdit: true },
            { name: 'serviceName', label: '所屬服務', required: true },
            { name: 'path', label: '路由地址', required: true },
            { name: 'component', label: '元件', required: true, blankOnEdit: true },
            { name: 'redirect', label: '跳轉路徑', blankOnEdit: true },
            { name: 'frameSrc', label: 'iframe 地址', blankOnEdit: true },
            { name: 'realPath', label: '實際路由地址', blankOnEdit: true },
            { name: 'permission', label: '權限標識', blankOnEdit: true },
            { name: 'sort', label: '排序', type: 'number', blankOnEdit: true },
            { name: 'dynamicLevel', label: '動態路由可開啟頁數', type: 'number', blankOnEdit: true },
            flag('disabled', '停用'),
            flag('hideMenu', '隱藏菜單'),
            flag('hideBreadcrumb', '隱藏麵包屑'),
            flag('ignoreKeepAlive', '不快取分頁'),
            flag('hideTab', '隱藏分頁標籤'),
            flag('affix', '固定分頁標籤'),
            flag('carryParam', '路由攜帶參數'),
            flag('hideChildrenInMenu', '隱藏子菜單')
        ];
    };

    // 新增時未選擇上級菜單即為根菜單；編輯時未選擇則不送出
    return (
        <CrudView
            tree
            canExpand={(menu) => !menu.hideMenu}
            noun="菜單"
            columns={COLUMNS}
            fields={fields}
            fromForm={(values) => ({ ...values, parentId: values.parentId || 0 })}
            {...props}
        />
    );
};

export default MenuView;
