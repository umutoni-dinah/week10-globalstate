export async function submitBooking(payload) {
  const delay = Math.floor(500 + Math.random() * 1000);

  await new Promise((resolve) => setTimeout(resolve, delay));

  if (Math.random() < 0.2) {
    throw new Error("The booking service is busy. Please try again.");
  }

  const reference = Math.random().toString(36).slice(2, 8).toUpperCase();

  return {
    reference: `RWX-${reference}`,
    timestamp: new Date().toISOString(),
    ...payload,
  };
}