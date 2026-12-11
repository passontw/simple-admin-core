import PathIcon from './PathIcon';

// 圖示路徑取自設計稿
const designIcon = (path) => () => <PathIcon path={path} />;

export const EditIcon = designIcon('M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4');
export const LogoutIcon = designIcon('M10 4H5v16h5M9 12h11M16 8l4 4-4 4');
export const RemoveIcon = designIcon('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13');
export const MenuPermissionIcon = designIcon('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z');
export const ApiPermissionIcon = designIcon('M9 15l6-6M7 11l-3 3a4 4 0 0 0 6 6l3-3M17 13l3-3a4 4 0 0 0-6-6l-3 3');
export const ReauthorizeIcon = designIcon('M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6l8-3zM12 8v5M12 16h.01');
export const TenantLoginIcon = designIcon('M14 4h5v16h-5M4 12h11M11 8l4 4-4 4');
export const ListIcon = designIcon('M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01');
