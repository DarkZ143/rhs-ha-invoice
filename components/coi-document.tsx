import Image from "next/image";

export type CoiMemberDetails = {
  name: string;
  dateOfBirth: string;
  gender: string;
  relationship: string;
  phone: string;
  email: string;
  hospicash: string;
  healthInsurance: string;
};

export type CoiDocumentData = {
  members: CoiMemberDetails[];
  invoiceNumber: string;
  purchaseDate: string;
  place: string;
  netPayable: number;
  credits: [string, string];
};

function dateLabel(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(parsed)
    .replace(/(\d{1,2}) (.+) (\d{4})/, "$1 $2, $3");
}

function memberDateLabel(value: string) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return dateLabel(parsed.toISOString());
}

function expiryDate(purchaseDate: string) {
  if (!purchaseDate) return "";
  const date = new Date(`${purchaseDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + 365);
  return date.toISOString();
}

function money(value: number) {
  return value.toFixed(2);
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <th>{label}</th>
      <td>{children}</td>
    </tr>
  );
}

export default function CoiDocument({ data }: { data: CoiDocumentData }) {
  const { members, invoiceNumber, purchaseDate, place, netPayable, credits } = data;
  const date = dateLabel(purchaseDate);
  const expiry = dateLabel(expiryDate(purchaseDate));
  const cgst = Math.round((netPayable * 0.09 + Number.EPSILON) * 100) / 100;
  const sgst = cgst;
  const total = Math.round((netPayable + cgst + sgst + Number.EPSILON) * 100) / 100;
  const paidBy = [members[0]?.name, members[0]?.phone].filter(Boolean).join(", ");

  return (
    <div className="coi-document" aria-label="Certificate of insurance PDF preview">
      <section className="coi-page coi-page-one">
        <header className="coi-header">
          <Image className="coi-logo" src="/restore-health-services-logo-transparent.png" alt="Restore Health Services" width={470} height={530} priority unoptimized />
          <div className="coi-company">RESTORE HEALTH SERVICES</div>
          <h1>RESTORE HEALTH SERVICES PLAN1</h1>
          <div className="coi-page-subtitle">Benefits Page</div>
          <div className="coi-policy-meta">
            Invoice No.: <strong>{invoiceNumber}</strong><span>|</span>
            Date: <strong>{date}</strong><span>|</span>
            Place: <strong>{place}</strong>
          </div>
          <p className="coi-certificate">
            This is to certify that <strong>{members[0]?.name}</strong> paid <strong>Rs. {money(total)}</strong> towards
            <strong> RESTORE HEALTH SERVICES PLAN1</strong> on {date} Valid till {expiry}
          </p>
        </header>

        <table className="coi-table policy-details">
          <colgroup><col style={{ width: "29.5%" }} /><col style={{ width: "70.5%" }} /></colgroup>
          <tbody>
            <DetailRow label="Policy Issuing Office">
              Office No. S-204, Second Floor, A-1, Sector 59, Noida, Gautam Buddha Nagar, Uttar Pradesh, 201301
            </DetailRow>
            <DetailRow label="Invoice No.">{invoiceNumber}</DetailRow>
            <DetailRow label="Plan Name">RESTORE HEALTH SERVICES PLAN1</DetailRow>
            <DetailRow label="Purchased by">{paidBy}</DetailRow>
            <DetailRow label="Date of Purchase">{date}</DetailRow>
            <DetailRow label="Expiry Date">{expiry}</DetailRow>
          </tbody>
        </table>

        <h2 className="coi-section-title member-title">Member Details</h2>
        <table className="coi-table member-table">
          <colgroup>
            <col style={{ width: "10%" }} /><col style={{ width: "14%" }} /><col style={{ width: "7%" }} />
            <col style={{ width: "12%" }} /><col style={{ width: "16%" }} /><col style={{ width: "18%" }} />
            <col style={{ width: "10%" }} /><col style={{ width: "13%" }} />
          </colgroup>
          <thead>
            <tr className="rider-heading"><th colSpan={6}></th><th colSpan={2}>Rider</th></tr>
            <tr>
              <th>Member<br />Name</th><th>Date of Birth</th><th>Gender</th><th>Relationship</th>
              <th>Phone Number</th><th>Email Id</th><th>Hospicash</th><th>Health<br />Insurance</th>
            </tr>
            <tr className="rider-subheading"><th colSpan={6}></th><th>[Y/N] [SI]</th><th>[Y/N] [SI]</th></tr>
          </thead>
          <tbody>
            {members.map((member, index) => (
              <tr key={`document-member-${index}`}>
                <td>{member.name}</td><td>{memberDateLabel(member.dateOfBirth)}</td><td>{member.gender}</td>
                <td>{member.relationship}</td><td>{member.phone}</td><td>{member.email}</td>
                <td>{member.hospicash}</td><td>{member.healthInsurance}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="coi-section-title benefits-title">Benefits Details</h2>
        <table className="coi-table benefit-table benefits-list">
          <colgroup><col style={{ width: "66%" }} /><col style={{ width: "34%" }} /></colgroup>
          <thead><tr><th>Benefit Name</th><th>Quantity</th></tr></thead>
          <tbody>
            <tr><td>Blood Test</td><td className="quantity">{credits[0]} Credits</td></tr>
            <tr><td>Teleconsultant Online</td><td className="quantity">{credits[1]} Credits</td></tr>
          </tbody>
        </table>

        <footer className="coi-footer">
          <div>
            <strong>In case of a grievance, You can contact Us with the details through</strong>
            <p>+91 9027111805<br />Support@restorehealthservices.in</p>
          </div>
          <div><strong>GST Registration No.: 09AAQCR1885F1ZU</strong></div>
          <div>
            <strong>Registered Office:</strong>
            <p>Office No. S-204, Second Floor, A-1, Sector 59, Noida, Gautam Buddha Nagar, Uttar Pradesh, 201301</p>
          </div>
        </footer>
      </section>
    </div>
  );
}
