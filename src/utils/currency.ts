/**
 * Currency & Indian Pharma Compliance Utility
 */

export function formatINR(amount: number, showDecimals = true): string {
  const valid = isNaN(amount) ? 0 : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(valid);
}

/**
 * Converts numeric amount to Indian Rupee Words for official tax invoices
 */
export function numberToWordsINR(amount: number): string {
  const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teen = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertTwoDigits(n: number): string {
    if (n === 0) return '';
    if (n < 10) return single[n];
    if (n < 20) return teen[n - 10];
    const unit = n % 10;
    return tens[Math.floor(n / 10)] + (unit ? ' ' + single[unit] : '');
  }

  function convertThreeDigits(n: number): string {
    const hundred = Math.floor(n / 100);
    const rem = n % 100;
    let res = '';
    if (hundred) res += single[hundred] + ' Hundred';
    if (rem) res += (res ? ' and ' : '') + convertTwoDigits(rem);
    return res;
  }

  const rounded = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - rounded) * 100);

  if (rounded === 0 && paise === 0) return 'Zero Rupees Only';

  const crore = Math.floor(rounded / 10000000);
  let rem = rounded % 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  const hundred = rem % 1000;

  let str = '';
  if (crore) str += convertTwoDigits(crore) + ' Crore ';
  if (lakh) str += convertTwoDigits(lakh) + ' Lakh ';
  if (thousand) str += convertTwoDigits(thousand) + ' Thousand ';
  if (hundred) str += convertThreeDigits(hundred) + ' ';

  str = str.trim() + ' Rupees';

  if (paise > 0) {
    str += ' and ' + convertTwoDigits(paise) + ' Paise';
  }

  return str + ' Only';
}
