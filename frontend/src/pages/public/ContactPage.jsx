import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const ContactPage = () => (
  <div className="container section">
    <h1>Contact NIXON PG</h1>
    <p style={{ color: 'var(--text-secondary)', maxWidth: 600, marginBottom: 28 }}>
      Reach out to the Nixon PG Management Desk for property visits, room availability inquiries, or resident assistance.
    </p>

    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Property & Owner Desk</h2>
        <div style={{ display: 'grid', gap: 14, color: 'var(--text-secondary)' }}>
          <div className="flex-center">
            <MapPin size={18} color="var(--brand-primary)" />
            <span>Nixon PG Building, Academic Enclave Road, Sector 4</span>
          </div>
          <div className="flex-center">
            <Phone size={18} color="var(--brand-primary)" />
            <span>+91 90000 00000 (Management Office)</span>
          </div>
          <div className="flex-center">
            <Mail size={18} color="var(--brand-primary)" />
            <span>office@nixonpg.example.com</span>
          </div>
          <div className="flex-center">
            <Clock size={18} color="var(--brand-primary)" />
            <span>Visiting Hours: Monday – Sunday, 9:00 AM to 7:00 PM</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>How Room Booking Works</h2>
        <ol style={{ paddingLeft: 20, color: 'var(--text-secondary)', display: 'grid', gap: 8 }}>
          <li>Browse live room & bed availability on our Rooms page.</li>
          <li>Register a customer account and sign in.</li>
          <li>Select an available room and preferred move-in date to submit a request.</li>
          <li>The Nixon PG Admin reviews your request and assigns an available bed.</li>
        </ol>
      </div>
    </div>
  </div>
);

export default ContactPage;
