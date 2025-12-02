export const generateSlipNumber = (prefix: string) => {
  const random = Math.floor(1000 + Math.random() * 9000);
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}${random}`;
};

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(value);

export const monthLabel = (month: number, year: number) => {
  return new Date(year, month - 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

export const numericMonth = (date: Date) => date.getMonth() + 1;
export const numericYear = (date: Date) => date.getFullYear();

