
import EventQuotePayment from '@/components/EventQuotePayment';

export default async function EventPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EventQuotePayment id={id} />;
}
