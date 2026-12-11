import { useEffect } from 'react';
import { Outlet, useMatches } from 'react-router';
import { AppLayout } from '@sa/ui';

const DOCS_URL = 'https://doc.ryansu.tech/zh';

/** 已登入頁面的外框。路由以 handle.title 提供頁面標題；documentTitle 用於分頁標題與頁面標題不同時 */
const MainLayoutView = ({
    navItems,
    documentTitle,
    session,
    locked,
    unlockError,
    customization,
    onCustomizationChange,
    onCopyCustomization,
    onClearCache,
    onLock,
    onUnlock,
    onLogout
}) => {
    const title = useMatches().at(-1)?.handle?.title ?? '';
    const { user, company } = session;

    useEffect(() => {
        window.scrollTo?.(0, 0);
    }, [title, company]);

    useEffect(() => {
        document.title = `${documentTitle ?? title}（${company}）`;
    }, [documentTitle, title, company]);

    return (
        <AppLayout
            navItems={navItems}
            title={title}
            company={company}
            user={{ name: user.nickname, roles: user.roleName, department: user.departmentName }}
            profilePath="/profile"
            docsUrl={DOCS_URL}
            preferences={customization}
            onPreferencesChange={onCustomizationChange}
            onCopyPreferences={onCopyCustomization}
            onClearCache={onClearCache}
            locked={locked}
            unlockError={unlockError}
            onLock={onLock}
            onUnlock={onUnlock}
            onLogout={onLogout}
        >
            <Outlet />
        </AppLayout>
    );
};

export default MainLayoutView;
