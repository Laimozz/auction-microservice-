const pickMessage = (...values) => values.find((value) => typeof value === 'string' && value.trim());

const extractApiError = (error, fallbackMessage) => {
  const data = error?.response?.data;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  const nestedArrayMessage = Array.isArray(data?.errors)
    ? data.errors.find((item) => typeof item?.message === 'string')?.message
    : '';

  return (
    pickMessage(
      data?.message,
      data?.detail,
      data?.error,
      data?.title,
      nestedArrayMessage,
      error?.message,
      fallbackMessage
    ) || fallbackMessage
  );
};

export default extractApiError;
