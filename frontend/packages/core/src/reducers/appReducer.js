import initialState from './initialState';

/** scope 於建立 store 時指定，之後不變 */
export default function appReducer(app = initialState.app) {
    return app;
}
