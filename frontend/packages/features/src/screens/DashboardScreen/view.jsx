import { useEffect } from 'react';
import { Box } from '@mui/material';
import { designSx } from '@sa/ui';

const cardSx = { bgcolor: 'var(--ui-card)', border: '1px solid var(--ui-line)', borderRadius: '12px' };

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const BAR_DATA = [42, 65, 38, 72, 55, 88, 61, 74, 50, 83, 67, 91];
const LINE_DATA = [30, 48, 35, 60, 52, 78, 58, 70, 45, 75, 62, 85];

const STAT_CARDS = [
    { label: '今日活躍用戶', value: '1,284', change: '+12%' },
    { label: '本月新增用戶', value: '346', change: '+8%' },
    { label: '系統角色數', value: '12', change: '+2' },
    { label: '待處理事項', value: '5', change: '-3' }
];

const StatCard = ({ label, value, change }) => (
    <Box sx={[cardSx, { p: '20px' }]}>
        <Box sx={{ fontSize: 13, color: 'var(--ui-sub, #888)', mb: '8px' }}>{label}</Box>
        <Box sx={{ fontSize: 28, fontWeight: 700, mb: '4px' }}>{value}</Box>
        <Box sx={{ fontSize: 12, color: 'var(--ui-accent, #1976d2)' }}>{change}</Box>
    </Box>
);

const BarChart = ({ data, labels }) => {
    const max = Math.max(...data);
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: 160, pt: '16px' }}>
            {data.map((value, i) => (
                <Box key={i} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <Box
                        sx={{
                            width: '100%',
                            height: `${(value / max) * 120}px`,
                            bgcolor: 'var(--ui-accent, #1976d2)',
                            borderRadius: '4px 4px 0 0',
                            opacity: 0.85,
                            transition: 'height 0.3s'
                        }}
                    />
                    <Box sx={{ fontSize: 10, color: 'var(--ui-sub, #888)', whiteSpace: 'nowrap' }}>{labels[i]}</Box>
                </Box>
            ))}
        </Box>
    );
};

const LineChart = ({ data }) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const w = 400;
    const h = 120;
    const pad = 8;
    const points = data.map((v, i) => {
        const x = pad + (i / (data.length - 1)) * (w - pad * 2);
        const y = pad + ((max - v) / range) * (h - pad * 2);
        return `${x},${y}`;
    });
    const polyline = points.join(' ');
    const area = `${pad},${h - pad} ${polyline} ${w - pad},${h - pad}`;

    return (
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none">
                <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--ui-accent, #1976d2)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--ui-accent, #1976d2)" stopOpacity="0.02" />
                    </linearGradient>
                </defs>
                <polygon points={area} fill="url(#chartGrad)" />
                <polyline points={polyline} fill="none" stroke="var(--ui-accent, #1976d2)" strokeWidth="2" strokeLinejoin="round" />
                {points.map((pt, i) => {
                    const [x, y] = pt.split(',').map(Number);
                    return <circle key={i} cx={x} cy={y} r="3" fill="var(--ui-accent, #1976d2)" />;
                })}
            </svg>
        </Box>
    );
};

const Section = ({ title, children }) => (
    <Box component="section" sx={[cardSx, { p: '20px' }]}>
        <Box component="h2" sx={{ m: '0 0 16px', fontSize: 16 }}>
            {title}
        </Box>
        {children}
    </Box>
);

const DashboardView = ({ onLoad }) => {
    useEffect(() => {
        onLoad();
    }, [onLoad]);

    return (
        <Box sx={[designSx, { display: 'flex', flexDirection: 'column', gap: '16px' }]}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '16px' }}>
                {STAT_CARDS.map((card) => (
                    <StatCard key={card.label} {...card} />
                ))}
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
                <Section title="每月用戶新增（柱狀圖）">
                    <BarChart data={BAR_DATA} labels={MONTHS} />
                </Section>
                <Section title="每月活躍趨勢（折線圖）">
                    <LineChart data={LINE_DATA} />
                    <Box sx={{ display: 'flex', gap: '16px', mt: '8px', flexWrap: 'wrap' }}>
                        {MONTHS.map((m, i) => (
                            <Box key={m} sx={{ fontSize: 11, color: 'var(--ui-sub, #888)' }}>
                                {m}: {LINE_DATA[i]}
                            </Box>
                        ))}
                    </Box>
                </Section>
            </Box>
        </Box>
    );
};

export default DashboardView;
