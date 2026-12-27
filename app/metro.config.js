const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

// app 與 web 各自獨立安裝（無 JS workspaces），但共用 ../shared 底下的常數，
// 需明確加入 watchFolders，Metro 才能解析專案目錄以外的檔案。
config.watchFolders = [path.resolve(projectRoot, '..', 'shared')];

module.exports = config;
