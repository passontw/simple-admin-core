/**
 * 作為 ref 使用：節點掛載時聚焦。Modal 的內容比父層的 effect 晚掛載，
 * 且 autoFocus 會被前一個面板的焦點還原蓋掉
 */
const focusOnMount = (node) => node?.focus();

export default focusOnMount;
