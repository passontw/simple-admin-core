import { Box } from '@mui/material';

import { panelSx } from '../layout/designSx';

/** 展開節點的直接下層清單 */
const TreeChildren = ({ title, nodes, labelKey, idKey, renderActions }) => (
    <Box component="section" sx={[panelSx, { display: 'block', p: '16px' }]}>
        <Box component="h2" sx={{ m: '0 0 8px', fontSize: 15 }}>
            {title}
        </Box>
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, fontSize: 14 }}>
            {nodes.map((node) => (
                <Box
                    component="li"
                    key={node[idKey]}
                    sx={{
                        p: '6px 0',
                        borderTop: '1px solid var(--ui-line)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}
                >
                    {node[labelKey]}
                    {renderActions(node)}
                </Box>
            ))}
        </Box>
    </Box>
);

export default TreeChildren;
