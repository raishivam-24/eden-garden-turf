
'use client';

import Script from 'next/script';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

type Facility = {
  id: string;
  label: string;
  sports: string[];
};

type Slot = {
  startTime: string;
  endTime: string;
  available: boolean;
  availableUnits: string[];
};

type BookingResult = {
  id: string;
  facility: string;
  sport: string;
  resourceUnit: string;
  date: string;
  startTime: string;
  hours: number;
  advance: number;
  total: number;
};

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailure = {
  error?: {
    description?: string;
    code?: string;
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
  theme: { color: string };
  modal: {
    confirm_close: boolean;
    escape: boolean;
    ondismiss: () => void;
    animation: boolean;
  };
  handler: (payment: RazorpayPaymentResponse) => Promise<void>;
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

const facilities: Facility[] = [
  {
    id: 'turf',
    label: 'Turf',
    sports: ['Cricket', 'Football'],
  },
  {
    id: 'ground-day',
    label: 'Ground – Day',
    sports: ['Cricket', 'Football'],
  },
  {
    id: 'ground-night',
    label: 'Ground – Night',
    sports: ['Cricket', 'Football'],
  },
  {
    id: 'pickleball',
    label: 'Pickleball',
    sports: ['Pickleball'],
  },
  {
    id: 'padelball',
    label: 'Padelball',
    sports: ['Padelball'],
  },
  {
    id: 'cricket-machine',
    label: 'Cricket Bowling Machine',
    sports: ['Cricket Practice'],
  },
];

const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const money = (value: number) =>
  '₹' + Number(value || 0).toLocaleString('en-IN');

const timeLabel = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number);

  return new Date(
    2000,
    0,
    1,
    hours === 24 ? 0 : hours,
    minutes
  ).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const dateLabel = (value: string) => {
  if (!value) return '—';

  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const estimatedRate = (facilityId: string, date: string): number => {
  if (facilityId === 'turf') {
    const day = new Date(`${date}T12:00:00+05:30`).getDay();
    return day === 0 || day === 6 ? 1200 : 1000;
  }

  const rates: Record<string, number> = {
    'ground-day': 1600,
    'ground-night': 2000,
    pickleball: 800,
    padelball: 1000,
    'cricket-machine': 1000,
  };

  return rates[facilityId] || 0;
};

export function ArenaBookingSection() {
  const [facility, setFacility] = useState('turf');
  const [sport, setSport] = useState('Cricket');
  const [date, setDate] = useState(today());
  const [hours, setHours] = useState(1);
  const [slot, setSlot] = useState('');
  const [resourceUnit, setResourceUnit] = useState('');

  const [slots, setSlots] = useState<Slot[]>([]);
  const [rate, setRate] = useState(0);
  const [advancePercent, setAdvancePercent] = useState(15);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState('');

  const [done, setDone] = useState<BookingResult | null>(null);

  const selected = facilities.find((item) => item.id === facility)!;

  const available = useMemo(
    () => slots.filter((item) => item.available),
    [slots]
  );

  const selectedSlot = slots.find((item) => item.startTime === slot);
  const availableUnits = selectedSlot?.availableUnits || [];

  const displayRate = estimatedRate(facility, date);
  const total = displayRate * hours;
  const advance = Math.ceil((total * advancePercent) / 100);
  const remaining = Math.max(0, total - advance);

  useEffect(() => {
    const nextFacility = facilities.find(
      (item) => item.id === facility
    );

    if (nextFacility) setSport(nextFacility.sports[0]);

    setSlot('');
    setResourceUnit('');
  }, [facility]);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');
    setSlot('');
    setResourceUnit('');
    setRate(0);
    setSlots([]);

    fetch(
      `/api/arena/bookings?facility=${encodeURIComponent(
        facility
      )}&date=${encodeURIComponent(date)}&hours=${hours}`,
      { cache: 'no-store' }
    )
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Availability could not be loaded.'
          );
        }

        if (active) {
          setSlots(data.slots || []);
          setRate(Number(data.pricePerHour || 0));
          setAdvancePercent(Number(data.advancePercent ?? 15));
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Availability unavailable.'
          );
          setSlots([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [facility, date, hours]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (paying) return;

    if (!slot || !resourceUnit) {
      setError('Please select an available time and court.');
      return;
    }

    if (name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    const RazorpayClass = (
      window as Window & { Razorpay?: RazorpayConstructor }
    ).Razorpay;

    if (!RazorpayClass || !scriptReady) {
      setError('Payment checkout is loading. Please try again.');
      return;
    }

    setPaying(true);
    let checkoutOpened = false;

    try {
      const response = await fetch('/api/arena/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          facility,
          sport,
          resourceUnit,
          date,
          startTime: slot,
          hours,
          customerName: name.trim(),
          phone,
          email: email.trim(),
        }),
      });

      const order = await response.json();

      if (!response.ok) {
        throw new Error(order.error || 'Could not start checkout.');
      }

      if (
        !order.orderId ||
        !order.keyId ||
        !order.bookingId ||
        !Number.isFinite(Number(order.amount)) ||
        Number(order.amount) <= 0
      ) {
        throw new Error('The payment order response is incomplete.');
      }

      const checkout = new RazorpayClass({
        key: order.keyId,
        amount: Number(order.amount),
        currency: order.currency || 'INR',
        name: 'THE EDEN GARDENS',
        description: `${selected.label} - ${sport} booking`,
        order_id: order.orderId,

        prefill: {
          name: name.trim(),
          contact: phone,
          email: email.trim(),
        },

        notes: {
          booking_id: order.bookingId,
          sport,
          facility,
          resource_unit: resourceUnit,
        },

        theme: { color: '#096B2D' },

        modal: {
          confirm_close: true,
          escape: true,
          animation: true,
          ondismiss: () => {
            checkoutOpened = false;
            setPaying(false);
          },
        },

        handler: async (payment) => {
          try {
            setError('');

            const verification = await fetch(
              '/api/arena/payments/verify',
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  bookingId: order.bookingId,
                  razorpay_order_id: payment.razorpay_order_id,
                  razorpay_payment_id: payment.razorpay_payment_id,
                  razorpay_signature: payment.razorpay_signature,
                }),
              }
            );

            const result = await verification.json();

            if (!verification.ok || !result.ok) {
              setError(
                result.error ||
                  'Payment verification failed. Contact the club before retrying.'
              );
              return;
            }

            setDone({
              id: order.bookingId,
              facility: selected.label,
              sport,
              resourceUnit,
              date,
              startTime: slot,
              hours,
              advance: Number(order.advanceAmount),
              total: Number(order.totalAmount),
            });
          } catch {
            setError(
              'Payment verification could not be completed. Your payment may have been received. Contact the club before making another payment.'
            );
          } finally {
            checkoutOpened = false;
            setPaying(false);
          }
        },
      });

      checkout.on('payment.failed', async (failure) => {
        try {
          await fetch('/api/arena/payments/fail', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              bookingId: order.bookingId,
              razorpay_order_id: order.orderId,
            }),
          });
        } catch (err) {
          console.error('Could not release failed booking:', err);
        }

        setError(
          failure.error?.description ||
            'Payment failed. Please try another payment method.'
        );

        checkoutOpened = false;
        setPaying(false);
      });

      checkoutOpened = true;
      checkout.open();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start payment.'
      );
    } finally {
      if (!checkoutOpened) setPaying(false);
    }
  }

  if (done) {
    const message = [
      'Hello Eden Garden Turf, my payment has been verified.',
      `Booking ID: ${done.id}`,
      `Facility: ${done.facility}`,
      `Sport: ${done.sport}`,
      `Court / Unit: ${done.resourceUnit}`,
      `Date: ${dateLabel(done.date)}`,
      `Time: ${timeLabel(done.startTime)}`,
      `Duration: ${done.hours} hour(s)`,
      `Total: ${money(done.total)}`,
      `Advance paid: ${money(done.advance)}`,
      `Remaining balance: ${money(done.total - done.advance)}`,
    ].join('\n');

    return (
      <div className="booking-card booking-success">
        <CheckCircle2 size={42} />
        <span className="booking-eyebrow">PAYMENT VERIFIED</span>

        <h3>
          BOOKING
          <br />
          <em>CONFIRMED.</em>
        </h3>

        <p>Your advance payment has been verified by Razorpay.</p>

        <div className="booking-ticket">
          <div>
            <small>REFERENCE</small>
            <b>{done.id.slice(0, 8).toUpperCase()}</b>
          </div>
          <div>
            <small>FACILITY</small>
            <b>{done.facility}</b>
          </div>
          <div>
            <small>SPORT</small>
            <b>{done.sport}</b>
          </div>
          <div>
            <small>COURT / UNIT</small>
            <b>{done.resourceUnit}</b>
          </div>
          <div>
            <small>DATE & TIME</small>
            <b>
              {dateLabel(done.date)} · {timeLabel(done.startTime)}
            </b>
          </div>
          <div>
            <small>DURATION</small>
            <b>{done.hours} hour(s)</b>
          </div>
          <div>
            <small>ADVANCE PAID</small>
            <b>{money(done.advance)}</b>
          </div>
          <div>
            <small>REMAINING BALANCE</small>
            <b>{money(done.total - done.advance)}</b>
          </div>
        </div>

        <a
          className="booking-submit"
          href={`https://wa.me/918889500007?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Send booking details on WhatsApp <ArrowRight size={18} />
        </a>

        <button
          type="button"
          className="booking-secondary"
          onClick={() => {
            setDone(null);
            setName('');
            setPhone('');
            setEmail('');
            setSlot('');
            setResourceUnit('');
            setError('');
          }}
        >
          Make another booking
        </button>
      </div>
    );
  }

  return (
    <form className="arena-booking-layout" onSubmit={submit}>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() => {
          setScriptReady(false);
          setError('Razorpay checkout could not be loaded. Please retry.');
        }}
      />

      <div className="arena-booking-main">
        <div className="arena-booking-heading">
          <div>
            <span className="arena-eyebrow">EDEN GARDENS · RESERVATIONS</span>
            <h2>Book your <em>game.</em></h2>
          </div>
          <span className="arena-live">
            <i /> LIVE AVAILABILITY
          </span>
        </div>

        <section className="arena-step">
          <label className="arena-field">
            <span>FACILITY</span>
            <select
              value={facility}
              onChange={(event) => setFacility(event.target.value)}
              required
            >
              {facilities.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="arena-field">
            <span>SPORT</span>
            <select
              value={sport}
              onChange={(event) => setSport(event.target.value)}
              required
            >
              {selected.sports.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <div className="arena-date-grid">
            <label className="arena-field">
              <span>DATE</span>
              <div className="arena-input-wrap">
                <CalendarDays size={18} />
                <input
                  type="date"
                  min={today()}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </div>
            </label>

            <label className="arena-field">
              <span>DURATION</span>
              <select
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((value) => (
                  <option key={value} value={value}>
                    {value} hour{value > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="arena-date-grid">
            <label className="arena-field">
              <span>AVAILABLE TIME</span>
              <select
                value={slot}
                disabled={loading || !available.length}
                onChange={(event) => {
                  setSlot(event.target.value);
                  setResourceUnit('');
                }}
                required
              >
                <option value="">Select time</option>
                {available.map((item) => (
                  <option key={item.startTime} value={item.startTime}>
                    {timeLabel(item.startTime)} - {timeLabel(item.endTime)}
                  </option>
                ))}
              </select>
            </label>

            <label className="arena-field">
              <span>COURT / UNIT</span>
              <select
                value={resourceUnit}
                disabled={!slot || loading || !availableUnits.length}
                onChange={(event) => setResourceUnit(event.target.value)}
                required
              >
                <option value="">Select court</option>
                {availableUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading && (
            <div className="arena-loading">
              <LoaderCircle className="spin" />
              Checking availability...
            </div>
          )}

          {!loading && !available.length && (
            <p className="arena-note">
              No slots available. Choose another date or duration.
            </p>
          )}
        </section>

        <section className="arena-step">
          <div className="arena-customer-grid">
            <label className="arena-field">
              <span>FULL NAME</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={120}
                required
                placeholder="Your full name"
              />
            </label>

            <label className="arena-field">
              <span>MOBILE NUMBER</span>
              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                }
                inputMode="numeric"
                maxLength={10}
                required
                placeholder="10-digit mobile number"
              />
            </label>

            <label className="arena-field arena-email-field">
              <span>EMAIL (OPTIONAL)</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
          </div>
        </section>
      </div>

      <aside className="arena-summary">
        <div className="arena-summary-top">
          <span>YOUR BOOKING</span>
          <span>EDEN / 01</span>
        </div>

        <div className="arena-summary-card">
          <h3>{sport}</h3>

          <div className="arena-summary-line">
            <span>Facility</span>
            <b>{selected.label}</b>
          </div>
          <div className="arena-summary-line">
            <span>Court</span>
            <b>{resourceUnit || '—'}</b>
          </div>
          <div className="arena-summary-line">
            <span>Date</span>
            <b>{dateLabel(date)}</b>
          </div>
          <div className="arena-summary-line">
            <span>Time</span>
            <b>{slot ? timeLabel(slot) : '—'}</b>
          </div>
          <div className="arena-summary-line">
            <span>Duration</span>
            <b>{hours} hour{hours > 1 ? 's' : ''}</b>
          </div>

          <div className="arena-summary-total">
            <span>TOTAL</span>
            <strong>{money(total)}</strong>
          </div>

          <div className="arena-summary-payment">
            <div>
              <span>Advance ({advancePercent}%)</span>
              <b>{money(advance)}</b>
            </div>
            <div>
              <span>Remaining</span>
              <b>{money(remaining)}</b>
            </div>
          </div>

          {loading && (
            <p className="arena-note">Updating availability...</p>
          )}
        </div>

        <div className="arena-booking-rules">
          <div className="arena-rules-heading">
            <ShieldCheck size={19} />
            <strong>BOOKING RULES</strong>
          </div>

          <div className="arena-rule-item">
            <span>01</span>
            <p>
              <strong>
                ALL BOOKINGS SHOULD BE DONE THROUGH WEBSITE WITH ADVANCE
                PAYMENT.
              </strong>
            </p>
          </div>

          <div className="arena-rule-item">
            <span>02</span>
            <p>
              <strong>CANCELLATION:</strong> AFTER ADVANCE PAYMENT, NO
              CANCELLATION WILL BE ALLOWED AND NO REFUNDS.
            </p>
          </div>

          <div className="arena-rule-item">
            <span>03</span>
            <p>
              BASIC SPORTS EQUIPMENTS WILL BE PROVIDED BY THE STAFF MEMBERS.
            </p>
          </div>
        </div>

        {error && <div className="arena-error">{error}</div>}

        <button
          className="arena-confirm-button"
          type="submit"
          disabled={
            paying ||
            loading ||
            !slot ||
            !resourceUnit ||
            !scriptReady ||
            !rate
          }
        >
          {paying ? (
            <>
              <LoaderCircle className="spin" />
              Payment window open...
            </>
          ) : (
            <>
              CONFIRM BOOKING
              <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="arena-payment-note">
          <ShieldCheck size={15} />
          Pay {money(advance)} advance securely with Razorpay.
        </p>

        <p className="arena-payment-note">
          Remaining balance is payable at the venue.
        </p>
      </aside>
    </form>
  );
}
