import { buildSchema } from '../components/fields';

const schema = buildSchema([{ name: 'redirectUrl', label: '重定向地址', type: 'url' }]);

describe('url field', () => {
    it.each(['http://localhost:5173/callback', 'https://example.com', ''])('should accept %j', async (redirectUrl) => {
        await expect(schema.isValid({ redirectUrl })).resolves.toBe(true);
    });

    it.each(['not a url', 'ftp://example.com'])('should reject %j', async (redirectUrl) => {
        await expect(schema.isValid({ redirectUrl })).resolves.toBe(false);
    });
});
