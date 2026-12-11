import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { configureStore } from '@sa/core';

import AppRoot from '../../../app/AppRoot';
import PositionScreen from '..';

const renderScreen = async () => {
    const { store, persistor } = configureStore('platform');
    render(
        <AppRoot store={store} persistor={persistor}>
            <PositionScreen />
        </AppRoot>
    );
    await screen.findByRole('cell', { name: '001' });
    return store;
};

const total = (store) => store.getState().position.total;
const click = (name, scope = screen) => fireEvent.click(scope.getByRole('button', { name }));
const type = (scope, label, value) => fireEvent.change(scope.getByRole('textbox', { name: label }), { target: { value } });
const fill = (dialog, name, code) => {
    type(dialog, /名稱/, name);
    type(dialog, /職位代碼/, code);
    type(dialog, /備註/, name);
    fireEvent.change(dialog.getByRole('spinbutton', { name: /排序/ }), { target: { value: '2' } });
};

describe('PositionScreen', () => {
    beforeEach(() => localStorage.clear());

    it('should validate required fields, then show the created row from the store', async () => {
        const store = await renderScreen();

        click('新增職位');
        const dialog = within(await screen.findByRole('dialog'));
        click('確認', dialog);

        expect(await dialog.findByText('名稱為必填')).toBeInTheDocument();
        expect(total(store)).toBe(1);

        fill(dialog, '經理', '002');
        click('確認', dialog);

        expect(await screen.findByRole('cell', { name: '002' })).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(total(store)).toBe(2);
    });

    it('should keep the dialog open and show the message when saving fails', async () => {
        await renderScreen();

        click('新增職位');
        const dialog = within(await screen.findByRole('dialog'));
        fill(dialog, '重複', '001');
        click('確認', dialog);

        expect(await screen.findByText('資料重複，請確認名稱或代碼')).toBeInTheDocument();
        expect(dialog.getByRole('textbox', { name: /職位代碼/ })).toHaveValue('001');
        await waitFor(() => expect(dialog.getByRole('button', { name: '確認', hidden: true })).toBeEnabled());
    });

    it('should filter by search and restore on reset', async () => {
        await renderScreen();
        const form = within(screen.getByRole('search'));

        type(form, '名稱', '不存在');
        click('搜尋');
        expect(await screen.findByText('暫無資料')).toBeInTheDocument();

        click('重置');
        expect(await screen.findByRole('cell', { name: '001' })).toBeInTheDocument();
    });

    it('should toggle status through the store', async () => {
        const store = await renderScreen();

        fireEvent.click(screen.getByRole('switch'));

        expect(await screen.findByRole('switch', { name: 'CEO狀態', checked: false })).toHaveTextContent('停用');
        expect(store.getState().position.rows[0].status).toBe(2);
    });

    it('should batch delete only after confirmation', async () => {
        const store = await renderScreen();

        // 未選取任何列時確認後不刪除
        click('批次刪除');
        click('刪除', within(await screen.findByRole('dialog')));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(total(store)).toBe(1);

        fireEvent.click(screen.getByRole('checkbox', { name: '全選' }));
        click('批次刪除');
        const dialog = within(await screen.findByRole('dialog'));
        expect(total(store)).toBe(1);
        click('刪除', dialog);

        await waitFor(() => expect(screen.getByText('暫無資料')).toBeInTheDocument());
        expect(total(store)).toBe(0);
    });
});
