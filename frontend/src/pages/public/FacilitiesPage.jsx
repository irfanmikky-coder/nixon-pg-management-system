import { Wifi, ShieldCheck, Zap, Droplets, Sparkles, Utensils, WashingMachine, BookOpen } from 'lucide-react';

const FACILITIES = [
  { icon: Wifi, title: 'High-Speed Fiber Wi-Fi', desc: 'Floor-wise mesh access points supporting online classes and remote work.' },
  { icon: Zap, title: '24/7 Power Backup', desc: 'Uninterrupted lighting and study socket backup during grid outages.' },
  { icon: Droplets, title: 'RO Purified Water', desc: 'Chilled and normal purified drinking water stations on residential wings.' },
  { icon: ShieldCheck, title: 'CCTV & Biometric Entry', desc: 'Common-area surveillance and controlled main entrance access.' },
  { icon: Sparkles, title: 'Daily Housekeeping', desc: 'Regular room and corridor sanitization for a hygienic stay.' },
  { icon: Utensils, title: 'Hygienic Dining', desc: 'Nutritious home-style meals with clean dining hall seating.' },
  { icon: WashingMachine, title: 'Laundry Access', desc: 'Dedicated washing machines and terrace drying space on the 5th floor.' },
  { icon: BookOpen, title: 'Quiet Study Environment', desc: 'Individual study desks and wardrobes provided in rooms.' },
];

const FacilitiesPage = () => (
  <div className="container section">
    <h1>Facilities & Amenities at NIXON PG</h1>
    <p style={{ color: 'var(--text-secondary)', maxWidth: 640, marginBottom: 28 }}>
      Every floor and room at Nixon PG is equipped to provide safe, convenient, and productive living.
    </p>
    <div className="grid grid-4">
      {FACILITIES.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="card">
            <div className="stat-icon" style={{ marginBottom: 12 }}>
              <Icon size={20} />
            </div>
            <h3 style={{ fontSize: '1.02rem', marginBottom: 6 }}>{item.title}</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
          </div>
        );
      })}
    </div>
  </div>
);

export default FacilitiesPage;
