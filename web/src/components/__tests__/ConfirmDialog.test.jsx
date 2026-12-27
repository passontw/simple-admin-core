import { render, screen, fireEvent } from '@testing-library/react';
import ConfirmDialog from '../ConfirmDialog';

describe('ConfirmDialog', () => {
  it('should not render dialog content when closed', () => {
    render(<ConfirmDialog open={false} title="刪除確認" message="確定要刪除嗎？" onConfirm={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.queryByText('刪除確認')).not.toBeInTheDocument();
  });

  it('should render title and message when open', () => {
    render(<ConfirmDialog open title="刪除確認" message="確定要刪除嗎？" onConfirm={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByText('刪除確認')).toBeInTheDocument();
    expect(screen.getByText('確定要刪除嗎？')).toBeInTheDocument();
  });

  it('should call onConfirm when the confirm button is clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog open title="刪除確認" message="確定要刪除嗎？" onConfirm={onConfirm} onCancel={vi.fn()} />);

    fireEvent.click(screen.getByTestId('confirm-dialog-confirm'));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('should call onCancel when the cancel button is clicked', () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="刪除確認" message="確定要刪除嗎？" onConfirm={vi.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByText('取消'));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
