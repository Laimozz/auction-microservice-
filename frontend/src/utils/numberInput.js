export const normalizeDigits = (value) => String(value ?? '').replace(/\D/g, '');

export const formatNumberInput = (value) => {
  const digits = normalizeDigits(value);

  if (!digits) {
    return '';
  }

  return new Intl.NumberFormat('vi-VN').format(Number(digits));
};

export const toDigitString = (value, fallback = '') => {
  const digits = normalizeDigits(value);
  return digits || fallback;
};
