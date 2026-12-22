import { useRef } from 'react';
import { Outlet, useMatches } from 'react-router';
import { AppLayout } from '@sa/ui';

const DOCS_URL = 'https://doc.ryansu.tech/zh';

/** 已登入頁面的外框。路由以 handle.title 提供頁面標題；titleOverride 用於路由標題需改顯示時 */
const MainLayoutView = ({
    navItems,
    titleOverride,
    version,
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
    const routeTitle = useMatches().at(-1)?.handle?.title ?? '';
    const title = titleOverride ?? routeTitle;
    const { user, company } = session;

    const pageKey = `${title}:${company}`;
    const prevPageKey = useRef(pageKey);
    if (prevPageKey.current !== pageKey) {
        prevPageKey.current = pageKey;
        window.scrollTo?.(0, 0);
    }
    document.title = company ? `${title}（${company}）` : title;

    return (
        <AppLayout
            navItems={navItems}
            version={version}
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
