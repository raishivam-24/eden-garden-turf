'use client';
import { ArrowUpRight, CalendarDays, MessageCircle, Phone } from 'lucide-react';

export function EventsBookingSection(){
  return (
    <section id="events" className="eden-events-section">
      <div className="eden-events-inner">
        <div className="eden-events-copy">
          <span className="section-kicker">MAKE YOUR DAY SPECIAL</span>
          <h2>YOUR CELEBRATION.<br/><em>OUR LAWN.</em></h2>
          <p>Make Eden Garden Turf the setting for your wedding functions, birthday celebrations, corporate gatherings and private events.</p>
          <div className="eden-event-types">
            <span>Weddings &amp; Functions</span><span>Birthdays</span><span>Corporate Events</span><span>Private Parties</span>
          </div>
        </div>
        <div className="eden-events-contact">
          <div className="eden-events-icon"><CalendarDays size={24}/></div>
          <span className="eden-events-eyebrow">EVENT BOOKINGS &amp; ENQUIRIES</span>
          <a className="eden-events-number" href="tel:+918889500007">+91 8889500007</a>
          <p>Call or WhatsApp our team to discuss your event and availability.</p>
          <div className="eden-events-actions">
            <a className="eden-event-call" href="tel:+918889500007"><Phone size={17}/> Call for Booking</a>
            <a className="eden-event-whatsapp" href="https://wa.me/918889500007?text=Hi%20Eden%20Garden%20Turf%2C%20I%20would%20like%20to%20enquire%20about%20booking%20the%20lawn%20for%20an%20event." target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp <ArrowUpRight size={15}/></a>
          </div>
        </div>
      </div>
    </section>
  );
}
