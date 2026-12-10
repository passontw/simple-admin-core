import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMockApi } from '../../../core/src/mock/createMockApi';

import CrudPage from '../components/CrudPage';
import { NotifyProvider } from '../components/Notify';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'status', label: '狀態', type: 'status' }
];
const SEARCH = [{ name: 'name', label: '搜尋名稱' }];
const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'code', label: '職位代碼', required: true }
];

const renderPage = () => {
    const { position } = createMockApi('platform');
    render(
        <NotifyProvider>
            <CrudPage noun="職位" resource={position} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} />
        </NotifyProvider>
    );
    return position;
};

const total = async (position) => (await position.list()).data.total;
const click = (name, scope = screen) => fireEvent.click(scope.getByRole('button', { name }));
const type = (scope, label, value) => fireEvent.change(scope.getByRole('textbox', { name: label }), { target: { value } });

describe('CrudPage', () => {
    it('should validate required fields before creating a row', async () => {
        const position = renderPage();
        await screen.findByText('CEO');

        click('新增職位');
        const dialog = within(await screen.findByRole('dialog'));
        click('確認', dialog);

        expect(await dialog.findByText('名稱為必填')).toBeInTheDocument();
        expect(await total(position)).toBe(1);

        type(dialog, /名稱/, '經理');
        type(dialog, /職位代碼/, '002');
        click('確認', dialog);

        expect(await screen.findByText('經理')).toBeInTheDocument();
        expect(await total(position)).toBe(2);
    });

    it('should filter by search and restore on reset', async () => {
        renderPage();
        await screen.findByText('CEO');

        type(screen, '搜尋名稱', '不存在');
        click('搜尋');
        expect(await screen.findByText('暫無資料')).toBeInTheDocument();

        click('重置');
        expect(await screen.findByText('CEO')).toBeInTheDocument();
    });

    it('should toggle status in the resource', async () => {
        const position = renderPage();
        await screen.findByText('CEO');

        fireEvent.click(screen.getByRole('switch'));

        expect(await screen.findByLabelText('停用')).toBeInTheDocument();
        expect((await position.getById(1)).data.status).toBe(2);
    });

    it('should batch delete only after confirmation', async () => {
        const position = renderPage();
        await screen.findByText('CEO');
        expect(screen.getByRole('button', { name: '批次刪除' })).toBeDisabled();

        fireEvent.click(screen.getByRole('checkbox', { name: '全選' }));
        click('批次刪除');
        const dialog = within(await screen.findByRole('dialog'));
        expect(await total(position)).toBe(1);
        click('刪除', dialog);

        await waitFor(() => expect(screen.getByText('暫無資料')).toBeInTheDocument());
        expect(await total(position)).toBe(0);
    });
});
