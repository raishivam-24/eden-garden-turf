'use client';
import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';

const address = 'The Eden Gardens, Near Deorikurd Mod, Main Road Torwa, Bilaspur, Chhattisgarh';
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=The+Eden+Gardens+Near+Deorikurd+Mod+Main+Road+Torwa+Bilaspur+Chhattisgarh';

export function LocationContactSection() {
  return (
    <section id="contact" className="eden-contact-section section-pad">
      <div className="eden-contact-wrap">
        <div className="eden-contact-heading">
          <span className="section-kicker">VISIT THE EDEN GARDENS</span>
          <h2>LOCATION &amp; <em>CONTACT.</em></h2>
          <p>Plan your visit, enquire about a game or get in touch with our team.</p>
        </div>
        <div className="eden-contact-grid">
          <div className="eden-contact-card">
            <div className="eden-contact-item">
              <span>SPORTS BOOKINGS</span>
              <a className="eden-contact-phone" href="tel:+918889500007">Shubham: +91 8889500007</a>
            </div>
            <div className="eden-contact-item"><span>SPORTS BOOKINGS</span><a href="tel:+918982270000">Sumit: +91 8982270000</a></div>
            <div className="eden-contact-item"><span>WEDDINGS &amp; EVENTS</span><a href="tel:+918982270000">Sumit: +91 8982270000</a><a href="tel:+918889500007">Shubham: +91 8889500007</a></div>
            <div className="eden-contact-item">
              <span>ADDRESS</span>
              <p><MapPin size={19}/>{address}</p>
            </div>
            <div className="eden-contact-item"><span>SPORTS &amp; EVENTS SOCIALS</span><p>Instagram and Facebook links will be added when the official account URLs are provided.</p></div>
            <div className="eden-contact-actions">
              <a className="eden-contact-whatsapp" href="https://wa.me/918889500007?text=Hello%20The%20Eden%20Gardens%2C%20I%20would%20like%20to%20book%20a%20sports%20facility." target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp</a>
              <a className="eden-contact-call" href="tel:+918889500007"><Phone size={17}/> Call Now</a>
            </div>
          </div>
          <div className="eden-map-card">
            <iframe title="Eden Garden Turf Google Maps Location" src="https://maps.google.com/maps?q=The+Eden+Gardens,+Near+Deorikurd+Mod,+Main+Road+Torwa,+Bilaspur,+Chhattisgarh&t=&z=15&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
            <div className="eden-map-caption">
              <span>DEORIKURD, TORWA, BILASPUR · 495001</span>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer">OPEN IN GOOGLE MAPS <ArrowUpRight size={15}/></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
