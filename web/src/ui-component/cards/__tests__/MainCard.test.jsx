import { render, screen } from '@testing-library/react';
import MainCard from '../MainCard';

describe('MainCard', () => {
  it('should render children inside card content by default', () => {
    render(<MainCard>卡片內容</MainCard>);

    expect(screen.getByText('卡片內容')).toBeInTheDocument();
  });

  it('should render title and secondary action when title is given', () => {
    render(
      <MainCard title="標題文字" secondary={<button type="button">動作</button>}>
        卡片內容
      </MainCard>,
    );

    expect(screen.getByText('標題文字')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '動作' })).toBeInTheDocument();
  });

  it('should render title as h3 when darkTitle is true', () => {
    render(<MainCard title="深色標題" darkTitle />);

    expect(screen.getByRole('heading', { level: 3, name: '深色標題' })).toBeInTheDocument();
  });

  it('should render children without wrapping in CardContent when content is false', () => {
    render(<MainCard content={false}>無內容包裝</MainCard>);

    expect(screen.getByText('無內容包裝')).toBeInTheDocument();
    expect(document.querySelector('.MuiCardContent-root')).not.toBeInTheDocument();
  });

  it('should render without a border when border is false', () => {
    render(<MainCard border={false}>無邊框</MainCard>);

    expect(screen.getByText('無邊框')).toBeInTheDocument();
    expect(document.querySelector('.MuiCard-root')).toBeInTheDocument();
  });

  it('should use the given shadow when boxShadow is true and shadow is provided', () => {
    render(
      <MainCard boxShadow shadow="0 0 1px 0 red">
        自訂陰影
      </MainCard>,
    );

    expect(screen.getByText('自訂陰影')).toBeInTheDocument();
  });

  it('should fall back to the default shadow when boxShadow is true without a shadow value', () => {
    render(<MainCard boxShadow>預設陰影</MainCard>);

    expect(screen.getByText('預設陰影')).toBeInTheDocument();
  });
});
