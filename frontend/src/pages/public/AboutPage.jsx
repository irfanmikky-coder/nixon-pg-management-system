import { Building2, CheckCircle2 } from 'lucide-react';

const AboutPage = () => (
  <div className="container section">
    <div style={{ maxWidth: 820 }}>
      <h1>About NIXON PG</h1>
      <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
        Nixon PG is a dedicated, single-building Paying Guest residence engineered for students and
        working professionals seeking safe, clean, and transparently managed accommodation.
      </p>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="flex-center" style={{ marginBottom: 12 }}>
          <Building2 size={22} color="var(--brand-primary)" />
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Building Configuration (5 Floors • 25 Rooms • 80 Beds)</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>
          Every floor from Floor 1 to Floor 5 follows a consistent layout of five rooms (16 beds per floor):
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room Slot</th>
                <th>Room Numbers</th>
                <th>Sharing Capacity</th>
                <th>Beds Per Floor</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Room 01</td><td>101, 201, 301, 401, 501</td><td>2 Sharing</td><td>2</td></tr>
              <tr><td>Room 02</td><td>102, 202, 302, 402, 502</td><td>2 Sharing</td><td>2</td></tr>
              <tr><td>Room 03</td><td>103, 203, 303, 403, 503</td><td>3 Sharing</td><td>3</td></tr>
              <tr><td>Room 04</td><td>104, 204, 304, 404, 504</td><td>4 Sharing</td><td>4</td></tr>
              <tr><td>Room 05</td><td>105, 205, 305, 405, 505</td><td>5 Sharing</td><td>5</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: '1.15rem' }}>Resident House Standards</h2>
        <ul style={{ paddingLeft: 20, color: 'var(--text-secondary)', display: 'grid', gap: 8 }}>
          <li className="flex-center"><CheckCircle2 size={16} color="var(--brand-primary)" /> Transparent monthly rent billing with official manual payment receipts.</li>
          <li className="flex-center"><CheckCircle2 size={16} color="var(--brand-primary)" /> Strict resident privacy: personal details and payment records remain strictly confidential.</li>
          <li className="flex-center"><CheckCircle2 size={16} color="var(--brand-primary)" /> Dedicated maintenance logging and quick issue resolution across all 5 floors.</li>
        </ul>
      </div>
    </div>
  </div>
);

export default AboutPage;
