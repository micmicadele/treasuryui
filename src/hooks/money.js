export const toMoneyCents = (value) => Math.round(Number(value || 0) * 100);

export const moneyAmountsEqual = (left, right) =>
  toMoneyCents(left) === toMoneyCents(right);

export const debitCreditBalanced = ({ debit, credit }) =>
  moneyAmountsEqual(debit, credit);
