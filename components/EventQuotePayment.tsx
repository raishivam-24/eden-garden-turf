
'use client';

import { useCallback, useEffect, useState } from 'react';
import Script from 'next/script';
import {
  CheckCircle2,
  CreditCard,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react';

type EventQuote = {
  id?: string;
  eventType: string;
  date: string | null;
  guests: number | null;
  quoteAmount: number;
  advanceAmount: number;
  quoteStatus: string;
  paymentStatus: string;
};

type RazorpayPayment = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailure = {
  error?: {
    description?: string;
    reason?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes: {
    event_enquiry_id: string;
  };
  theme: {
    color: string;
  };
  handler: (payment: RazorpayPayment) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: 'payment.failed',
    handler: (failure: RazorpayFailure) => void
  ) => void;
};

type RazorpayConstructor = new (
  options: RazorpayOptions
) => RazorpayInstance;

type RazorpayWindow = Window & {
  Razorpay?: RazorpayConstructor;
};

type Props = {
  id: string;
};

const money = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function EventQuotePayment({ id }: Props) {
  const [quote, setQuote] = useState<EventQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const loadQuote = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `/api/arena/events/pay?id=${encodeURIComponent(id)}`,
        { cache: 'no-store' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load event quotation.');
      }

      setQuote(data);

      if (data.paymentStatus === 'paid') {
        setSuccess(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load event quotation.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadQuote();
  }, [loadQuote]);

  async function pay() {
    setError('');

    if (!quote) {
      setError('Event quotation is not available.');
      return;
    }

    if (quote.paymentStatus === 'paid') {
      setSuccess(true);
      return;
    }

    const Razorpay = (window as RazorpayWindow).Razorpay;

    if (!scriptReady || !Razorpay) {
      setError('Razorpay checkout is loading. Please retry shortly.');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch('/api/arena/events/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      const order = await response.json();

      if (!response.ok) {
        throw new Error(order.error || 'Could not start event payment.');
      }

      if (
        !order.keyId ||
        !order.orderId ||
        !order.enquiryId ||
        !Number.isFinite(Number(order.amount))
      ) {
        throw new Error('Payment order response is incomplete.');
      }

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'THE EDEN GARDENS',
        description: `${quote.eventType} event advance payment`,
        order_id: order.orderId,
        prefill: {},
        notes: {
          event_enquiry_id: id,
        },
        theme: {
          color: '#096B2D',
        },

        handler: async (payment) => {
          try {
            const verification = await fetch(
              '/api/arena/payments/verify',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  bookingId: order.enquiryId,
                  ...payment,
                }),
              }
            );

            const result = await verification.json();

            if (!verification.ok || result.ok === false) {
              throw new Error(
                result.error || 'Payment verification failed.'
              );
            }

            setSuccess(true);
            setQuote((previous) =>
              previous
                ? { ...previous, paymentStatus: 'paid' }
                : previous
            );
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : 'Payment verification could not be completed. Contact the events team before paying again.'
            );
          } finally {
            setBusy(false);
          }
        },

        modal: {
          ondismiss: () => {
            setBusy(false);
          },
        },
      });

      checkout.on('payment.failed', (failure) => {
        setError(
          failure.error?.description ||
            'Payment failed. Please try again.'
        );
        setBusy(false);
      });

      checkout.open();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start event payment.'
      );
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="booking-card">
        <LoaderCircle className="animate-spin" size={28} />
        <p>Loading your event quotation...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="booking-card booking-success">
        <CheckCircle2 size={46} />
        <span className="booking-eyebrow">PAYMENT VERIFIED</span>
        <h2>Payment successful.</h2>
        <p>
          Your event advance payment has been verified by Razorpay.
          The events team will contact you with further details.
        </p>
        {quote && (
          <div className="booking-ticket">
            <div>
              <small>EVENT</small>
              <b>{quote.eventType}</b>
            </div>
            <div>
              <small>QUOTATION</small>
              <b>{money(quote.quoteAmount)}</b>
            </div>
            <div>
              <small>ADVANCE PAID</small>
              <b>{money(quote.advanceAmount)}</b>
            </div>
            <div>
              <small>BALANCE</small>
              <b>
                {money(
                  Math.max(
                    0,
                    quote.quoteAmount - quote.advanceAmount
                  )
                )}
              </b>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="booking-card">
        <p className="booking-error">
          {error || 'Event quotation could not be found.'}
        </p>
        <button
          type="button"
          className="booking-secondary"
          onClick={() => void loadQuote()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="booking-card">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() => {
          setScriptReady(false);
          setError('Razorpay checkout could not be loaded.');
        }}
      />

      <div className="booking-topline">
        <span>EVENT PAYMENT</span>
        <b>THE EDEN GARDENS</b>
      </div>

      <span className="booking-eyebrow">YOUR EVENT QUOTATION</span>

      <h2>{quote.eventType}</h2>

      <div className="booking-ticket">
        <div>
          <small>EVENT DATE</small>
          <b>{quote.date || 'To be confirmed'}</b>
        </div>

        <div>
          <small>GUESTS</small>
          <b>{quote.guests ?? 'To be confirmed'}</b>
        </div>

        <div>
          <small>TOTAL QUOTATION</small>
          <b>{money(quote.quoteAmount)}</b>
        </div>

        <div>
          <small>ADVANCE PAYMENT</small>
          <b>{money(quote.advanceAmount)}</b>
        </div>

        <div>
          <small>REMAINING BALANCE</small>
          <b>
            {money(
              Math.max(
                0,
                quote.quoteAmount - quote.advanceAmount
              )
            )}
          </b>
        </div>
      </div>

      {error && (
        <p className="booking-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className="booking-submit"
        onClick={pay}
        disabled={busy || !scriptReady}
      >
        {busy ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard size={18} />
            Pay advance {money(quote.advanceAmount)}
          </>
        )}
      </button>

      <p className="booking-muted">
        <ShieldCheck size={16} />
        Secure payment powered by Razorpay.
      </p>
    </div>
  );
}
