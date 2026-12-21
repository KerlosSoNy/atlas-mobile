/** Same as the web: `amount.toLocaleString("en-US")`, used inside t('…price', { amount }). */
export const money = (amount: number) => Number(amount || 0).toLocaleString('en-US');
