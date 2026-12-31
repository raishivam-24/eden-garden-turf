
'use client';

import Script from 'next/script';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from 'lucide-react';

type Package = {
  id: string;
  name: string;
  hours: number;
  price: number;
  description: string;
};

type PackageOrder = {
  purchaseId: string;
  orderId: string;
  keyId: string;
  amount: number;
  currency: string;
  package: Package;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
};

type RazorpayPaymentResponse = {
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
    name: string;
    contact: string;
    email: string;
  };
  notes: Record<string, string>;
  theme: {
    color: string;
  };
  modal: {
    ondismiss: () => void;
    confirm_close: boolean;
    escape: boolean;
    animation: boolean;
  };
  handler: (response: RazorpayPaymentResponse) => Promise<void>;
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: 'payment.failed',
    callback: (response: RazorpayFailure) => void
  ) => void;
};

type RazorpayConstructor = new (
  options: RazorpayOptions
) => RazorpayInstance;

const packages: Package[] = [
  {
    id: 'turf-30-hours',
    name: 'Turf Package',
    hours: 30,
    price: 24000,
    description: '30 hours of turf booking',
  },
  {
    id: 'pickleball-30-hours',
    name: 'Pickleball Package',
    hours: 30,
    price: 18000,
    description: '30 hours of pickleball booking',
  },
  {
    id: 'padelball-30-hours',
    name: 'Padelball Package',
    hours: 30,
    price: 24000,
    description: '30 hours of padelball booking',
  },
];

const money = (value: number) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

export function ArenaPackagesSection() {
  const [selectedPackage, setSelectedPackage] = useState<Package>(packages[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function pay() {
    setError('');
    setSuccess('');

    if (busy) return;

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (!scriptReady) {
      setError('Payment gateway is loading. Please try again shortly.');
      return;
    }

    const Razorpay = (
      window as Window & {
        Razorpay?: RazorpayConstructor;
      }
    ).Razorpay;

    if (!Razorpay) {
      setError('Razorpay checkout is unavailable. Refresh and try again.');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch('/api/arena/packages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageId: selectedPackage.id,
          name: name.trim(),
          phone: cleanPhone,
          email: email.trim(),
        }),
      });

      const data = (await response.json()) as
        | PackageOrder
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          'error' in data
            ? data.error || 'Could not create payment order.'
            : 'Could not create payment order.'
        );
      }

      if (
        !('orderId' in data) ||
        !data.orderId ||
        !data.purchaseId ||
        !data.keyId ||
        !Number.isFinite(Number(data.amount))
      ) {
        throw new Error('Payment order response is incomplete.');
      }

      const order = data;
      let opened = false;

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'THE EDEN GARDENS',
        description: `${order.package.name} - ${order.package.hours} hours`,
        order_id: order.orderId,

        prefill: {
          name: order.customer.name,
          contact: order.customer.phone,
          email: order.customer.email,
        },

        notes: {
          purchase_id: order.purchaseId,
          package_id: order.package.id,
        },

        theme: {
          color: '#096B2D',
        },

        modal: {
          ondismiss: () => {
            setCheckoutOpen(false);
            setBusy(false);
          },
          confirm_close: true,
          escape: true,
          animation: true,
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
                  bookingId: order.purchaseId,
                  ...payment,
                }),
              }
            );

            const result = await verification.json();

            if (!verification.ok || !result.ok) {
              throw new Error(
                result.error ||
                  'Payment verification failed. Please contact the club.'
              );
            }

            setSuccess(
              `Payment verified successfully! Your ${order.package.name} has been purchased.`
            );
          } catch (verificationError) {
            setError(
              verificationError instanceof Error
                ? verificationError.message
                : 'Payment verification failed. Contact the club before retrying.'
            );
          } finally {
            setCheckoutOpen(false);
            setBusy(false);
          }
        },
      });

      checkout.on('payment.failed', (failure) => {
        setError(
          failure.error?.description ||
            'Payment failed. Please try again.'
        );
        setCheckoutOpen(false);
        setBusy(false);
      });

      setCheckoutOpen(true);
      checkout.open();
      opened = true;
    } catch (paymentError) {
      setCheckoutOpen(false);
      setBusy(false);

      setError(
        paymentError instanceof Error
          ? paymentError.message
          : 'Unable to start payment. Please try again.'
      );
    } finally {
      if (!checkoutOpen) {
        // Checkout remains busy until success, failure, or dismissal.
        // React state may not have updated synchronously here.
      }
    }
  }

  return (
    <section className="arena-packages" id="packages">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() => {
          setScriptReady(false);
          setError('Unable to load Razorpay. Please refresh the page.');
        }}
      />

      <div className="section-container">
        <div className="section-heading">
          <span className="section-kicker">SAVE MORE WITH PACKAGES</span>
          <h2>
            MONTHLY <em>PACKAGES</em>
          </h2>
          <p>
            Get 30 hours of sports facility access with a prepaid monthly
            package.
          </p>
        </div>

        <div className="arena-package-grid">
          {packages.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`arena-package-card ${
                selectedPackage.id === item.id ? 'active' : ''
              }`}
              onClick={() => {
                setSelectedPackage(item);
                setError('');
                setSuccess('');
              }}
            >
              {selectedPackage.id === item.id && (
                <CheckCircle2 size={20} />
              )}

              <span>{item.name}</span>
              <strong>{money(item.price)}</strong>
              <b>{item.hours} Hours</b>
              <small>{item.description}</small>
              <small>Validity: 30 days</small>
            </button>
          ))}
        </div>

        <div className="arena-package-checkout">
          <label>
            FULL NAME
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              disabled={busy}
            />
          </label>

          <label>
            MOBILE NUMBER
            <input
              type="tel"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
              }
              placeholder="10-digit mobile number"
              autoComplete="tel"
              maxLength={10}
              disabled={busy}
            />
          </label>

          <label>
            EMAIL ADDRESS
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email address"
              autoComplete="email"
              disabled={busy}
            />
          </label>

          <button
            type="button"
            className="booking-submit"
            onClick={pay}
            disabled={busy || !scriptReady}
          >
            {busy ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                {checkoutOpen ? 'Payment in progress...' : 'Please wait...'}
              </>
            ) : (
              <>
                Pay {money(selectedPackage.price)}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>

        {error && (
          <p role="alert" className="booking-error">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="booking-success-message">
            <CheckCircle2 size={18} />
            {success}
          </p>
        )}

        <p className="booking-muted">
          <ShieldCheck size={15} />
          Full payment in advance. Package validity is 30 days.
          No cancellation or refund after purchase.
        </p>
      </div>
    </section>
  );
}
