import { useEffect } from 'react';
import { Link } from 'react-router';
import { Box } from '@mui/material';
import { accentLinkSx, designSx } from '@sa/ui';

const cardSx = { bgcolor: 'var(--ui-card)', border: '1px solid var(--ui-line)', borderRadius: '12px' };

const Section = ({ title, children }) => (
    <Box component="section" sx={[cardSx, { p: '20px' }]}>
        <Box component="h2" sx={{ m: '0 0 12px', fontSize: 16 }}>
            {title}
        </Box>
        {children}
    </Box>
);

/** 欄數固定，窄螢幕不換欄（比照設計稿） */
const DashboardView = ({ version, links, note, onLoad }) => {
    useEffect(() => {
        onLoad();
    }, [onLoad]);

    return (
        <Box sx={[designSx, { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px', alignItems: 'start' }]}>
            <Section title="系統版本">
                <Box sx={{ fontSize: 14 }}>{version}</Box>
            </Section>
            <Section title="快捷導航">
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
                    {links.map((link) => (
                        <Box
                            component={Link}
                            key={link.path}
                            to={link.path}
                            sx={[
                                cardSx,
                                accentLinkSx,
                                {
                                    minHeight: 88,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 15,
                                    fontWeight: 500
                                }
                            ]}
                        >
                            {link.title}
                        </Box>
                    ))}
                </Box>
                {note && (
                    <Box component="p" sx={{ m: '12px 0 0', fontSize: 13, color: 'var(--ui-sub)' }}>
                        {note}
                    </Box>
                )}
            </Section>
        </Box>
    );
};

export default DashboardView;
