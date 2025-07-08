export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNairaWithDecimal(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function abbreviateNaira(amount: number): string {
  const formatWithSuffix = (value: number, suffix: string) => {
    const formatted = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value);
    return formatted + suffix;
  };

  if (amount >= 1000000000) {
    return formatWithSuffix(amount / 1000000000, 'B');
  } else if (amount >= 1000000) {
    return formatWithSuffix(amount / 1000000, 'M');
  } else if (amount >= 1000) {
    return formatWithSuffix(amount / 1000, 'K');
  } else {
    return formatNaira(amount);
  }
}
