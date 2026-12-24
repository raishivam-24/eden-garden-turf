
'use client';

import {
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Phone,
  Instagram,
  Facebook,
} from 'lucide-react';

const address =
  'The Eden Gardens, Near Deorikurd Mod, Main Road Torwa, Bilaspur, Chhattisgarh';

const mapUrl =
  'https://www.google.com/maps/search/?api=1&query=The+Eden+Gardens+Near+Deorikurd+Mod+Main+Road+Torwa+Bilaspur+Chhattisgarh';

const contacts = [
  {
    title: 'SPORTS BOOKINGS',
    people: [
      { name: 'Shubham Agrawal', phone: '+91 8889500007', link: 'tel:+918889500007' },
      { name: 'Sumit Agrawal', phone: '+91 8982270000', link: 'tel:+918982270000' },
    ],
  },
  {
    title: 'WEDDINGS & EVENTS',
    people: [
      { name: 'Sumit Agrawal', phone: '+91 8982270000', link: 'tel:+918982270000' },
      { name: 'Shubham Agrawal', phone: '+91 8889500007', link: 'tel:+918889500007' },
    ],
  },
];

export function LocationContactSection() {
  return (
    <section id="contact" className="eden-contact-section section-pad">
      <div className="eden-contact-wrap">
        <div className="eden-contact-heading">
          <span className="section-kicker">WE ARE HERE FOR YOU</span>
          <h2>LET&apos;S <em>CONNECT.</em></h2>
          <p>
            Book your next game, plan a celebration, or visit The Eden Gardens.
            Our team is ready to help.
          </p>
        </div>

        <div className="eden-contact-grid">
          <div className="eden-contact-card">
            <div className="eden-contact-card-heading">
              <span>GET IN TOUCH</span>
              <h3>Contact our team</h3>
              <p>Choose the right team for your enquiry.</p>
            </div>

            <div className="eden-contact-groups">
              {contacts.map((group) => (
                <div className="eden-contact-group" key={group.title}>
                  <div className="eden-contact-group-title">
                    <span className="eden-contact-dot" />
                    {group.title}
                  </div>

                  <div className="eden-contact-people">
                    {group.people.map((person) => (
                      <a
                        className="eden-contact-person"
                        href={person.link}
                        key={person.name}
                      >
                        <span className="eden-contact-person-info">
                          <strong>{person.name}</strong>
                          <small>{person.phone}</small>
                        </span>
                        <span className="eden-contact-person-icon">
                          <Phone size={17} />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="eden-contact-address">
              <span className="eden-contact-icon">
                <MapPin size={20} />
              </span>
              <div>
                <span className="eden-contact-label">OUR ADDRESS</span>
                <p>{address}</p>
                <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                  Get directions <ArrowUpRight size={15} />
                </a>
              </div>
            </div>

            <div className="eden-contact-actions">
              <a
                className="eden-contact-whatsapp"
                href="https://wa.me/918889500007?text=Hello%20The%20Eden%20Gardens%2C%20I%20would%20like%20to%20enquire."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} /> WhatsApp Us
              </a>
              <a
                className="eden-contact-call"
                href="tel:+918889500007"
              >
                <Phone size={18} /> Call Now
              </a>
            </div>
          </div>

          <div className="eden-map-card">
            <div className="eden-map-top">
              <div>
                <span>FIND US</span>
                <h3>Visit The Eden Gardens</h3>
              </div>
              <MapPin size={23} />
            </div>

            <iframe
              title="The Eden Gardens Google Maps Location"
              src="https://maps.google.com/maps?q=The+Eden+Gardens,+Near+Deorikurd+Mod,+Main+Road+Torwa,+Bilaspur,+Chhattisgarh&t=&z=15&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            <div className="eden-map-caption">
              <span>TORWA, BILASPUR · CHHATTISGARH</span>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                OPEN IN GOOGLE MAPS <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
