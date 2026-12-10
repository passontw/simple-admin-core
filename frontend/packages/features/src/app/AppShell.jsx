import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useMatches } from 'react-router';
import { changePreferences, initialPreferences, lock, logoutRequest, unlock, useApi, useScope } from '@sa/core';
import { AppLayout, useNotify } from '@sa/ui';

import { rememberKey } from '../auth/remember';

const DOCS_URL = 'https://doc.ryansu.tech/zh';

/** 已登入頁面的外框。路由以 handle.title 提供頁面標題 */
const AppShell = ({ navItems }) => {
    const dispatch = useDispatch();
    const api = useApi();
    const scope = useScope();
    const notify = useNotify();
    const { session, locked } = useSelector((state) => state.auth);
    const preferences = useSelector((state) => state.preferences);
    const title = useMatches().at(-1)?.handle?.title ?? '';
    const user = session.user;

    useEffect(() => {
        document.title = `${title}（${session.company}）`;
        window.scrollTo?.(0, 0);
    }, [title, session.company]);

    const copyPreferences = async () => {
        try {
            await navigator.clipboard.writeText(JSON.stringify(preferences, null, 2));
            notify.success('偏好設定已複製');
        } catch {
            notify.error('無法存取剪貼簿');
        }
    };

    const clearCache = () => {
        localStorage.removeItem(rememberKey(scope));
        dispatch(changePreferences(initialPreferences));
        dispatch(logoutRequest());
    };

    return (
        <AppLayout
            navItems={navItems}
            title={title}
            company={session.company}
            user={{ name: user.nickname, roles: user.roleName, department: user.departmentName }}
            profilePath="/profile"
            docsUrl={DOCS_URL}
            preferences={preferences}
            onPreferencesChange={(changes) => dispatch(changePreferences(changes))}
            onCopyPreferences={copyPreferences}
            onClearCache={clearCache}
            locked={locked}
            onLock={() => dispatch(lock())}
            onUnlock={async (password) => {
                await api.auth.verifyPassword(password);
                dispatch(unlock());
            }}
            onLogout={() => dispatch(logoutRequest())}
        >
            <Outlet />
        </AppLayout>
    );
};

export default AppShell;
