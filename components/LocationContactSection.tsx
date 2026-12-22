'use client';
import { ArrowUpRight, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';

const address = 'Beside Hotel Red Diamond, Deorikurd, Torwa, Bilaspur, Chhattisgarh – 495001';
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Beside+Hotel+Red+Diamond+Deorikurd+Torwa+Bilaspur+Chhattisgarh+495001';

export function LocationContactSection() {
  return (
    <section id="contact" className="eden-contact-section section-pad">
      <div className="eden-contact-wrap">
        <div className="eden-contact-heading">
          <span className="section-kicker">VISIT EDEN GARDEN TURF</span>
          <h2>LOCATION &amp; <em>CONTACT.</em></h2>
          <p>Plan your visit, enquire about a game or get in touch with our team.</p>
        </div>
        <div className="eden-contact-grid">
          <div className="eden-contact-card">
            <div className="eden-contact-item">
              <span>BOOKING &amp; ENQUIRIES</span>
              <a className="eden-contact-phone" href="tel:+918889500007">+91 8889500007</a>
            </div>
            <div className="eden-contact-item">
              <span>ADDRESS</span>
              <p><MapPin size={19}/>{address}</p>
            </div>
            <div className="eden-contact-item">
              <span>INSTAGRAM</span>
              <a href="https://www.instagram.com/eden_garden_turf/" target="_blank" rel="noopener noreferrer"><Instagram size={19}/> @eden_garden_turf <ArrowUpRight size={15}/></a>
            </div>
            <div className="eden-contact-actions">
              <a className="eden-contact-whatsapp" href="https://wa.me/918889500007?text=Hi%20Eden%20Garden%20Turf%2C%20I%20would%20like%20to%20enquire%20about%20a%20slot." target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> WhatsApp</a>
              <a className="eden-contact-call" href="tel:+918889500007"><Phone size={17}/> Call Now</a>
            </div>
          </div>
          <div className="eden-map-card">
            <iframe title="Eden Garden Turf Google Maps Location" src="https://maps.google.com/maps?q=Hotel+Red+Diamond,+Deorikurd,+Torwa,+Bilaspur,+Chhattisgarh+495001&t=&z=15&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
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
