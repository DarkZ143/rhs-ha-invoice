"use client";

import Image from "next/image";
import { useState } from "react";
import CoiDocument, { type CoiDocumentData, type CoiMemberDetails } from "@/components/coi-document";

const creditLabels = [
  "Section 1: Health Coach",
  "Section 2: Lab Tests & Scans",
  "Section 3: Tele-Consults / Specialist Visits",
  "Section 4: Report Review",
];
const POLICY_NUMBER_PREFIX = "RHSP1-261111165000";

function latestEligibleDateOfBirth() {
  const today = new Date();
  const year = today.getFullYear() - 18;
  const month = today.getMonth();
  const day = Math.min(today.getDate(), new Date(year, month + 1, 0).getDate());
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function Home() {
  const [member, setMember] = useState<CoiMemberDetails>({
    name: "",
    dateOfBirth: "",
    gender: "",
    relationship: "SELF",
    phone: "",
    email: "",
    hospicash: "",
    healthInsurance: "",
  });
  const [dobError, setDobError] = useState("");
  const [policySuffix, setPolicySuffix] = useState("");
  const policyNumber = `${POLICY_NUMBER_PREFIX}${policySuffix.trim()}`;
  const [purchaseDate, setPurchaseDate] = useState("");
  const [place, setPlace] = useState("Noida");
  const [netPayable, setNetPayable] = useState("");
  const [credits, setCredits] = useState<[string, string, string, string]>(["", "", "", ""]);
  const amount = netPayable.trim() ? Number(netPayable) : Number.NaN;
  const ready = Boolean(
    member.name.trim() && member.dateOfBirth && member.gender && policySuffix.trim() && purchaseDate && place.trim() &&
    Number.isFinite(amount) && amount >= 0 &&
    credits.every((credit) => credit !== "" && Number.isInteger(Number(credit)) && Number(credit) >= 0),
  );

  const documentData: CoiDocumentData | null = member.name.trim() && member.dateOfBirth && member.gender && policySuffix.trim() && Number.isFinite(amount) && amount >= 0
    ? {
        member: { ...member, phone: member.phone ? `+91${member.phone}` : "" },
        policyNumber,
        purchaseDate,
        place,
        netPayable: amount,
        credits,
      }
    : null;

  function updateMember<K extends keyof CoiMemberDetails>(field: K, value: CoiMemberDetails[K]) {
    setMember((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <Image src="/restore-health-services-logo-transparent.png" alt="Restore Health Services" width={470} height={530} priority unoptimized />
          <div>
            <div className="brand-name">Restore Health Services</div>
            <div className="brand-caption">Certificate of Insurance</div>
          </div>
        </div>
        <div className="topbar-note">A4 document | 365-day policy period</div>
      </header>

      <main className="workspace">
        <aside className="controls">
          <section className="panel">
            <h1>Generate a COI</h1>
            <p className="panel-intro">Enter the member details manually, then complete the policy and payment details.</p>
            <div className="member-grid">
              <div className="field member-full">
                <label htmlFor="member-name">Member name</label>
                <input id="member-name" autoComplete="name" value={member.name} onChange={(event) => updateMember("name", event.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="member-dob">Date of birth</label>
                <input
                  id="member-dob"
                  type="date"
                  value={member.dateOfBirth}
                  onFocus={(event) => { event.currentTarget.max = latestEligibleDateOfBirth(); }}
                  onChange={(event) => {
                    const value = event.target.value;
                    const latestAllowed = latestEligibleDateOfBirth();
                    event.currentTarget.max = latestAllowed;
                    if (value && value > latestAllowed) {
                      updateMember("dateOfBirth", "");
                      setDobError("Member must be at least 18 years old.");
                    } else {
                      updateMember("dateOfBirth", value);
                      setDobError("");
                    }
                  }}
                  aria-describedby="member-dob-help"
                  required
                />
                <p id="member-dob-help" className="help-text">Only members aged 18 or older are eligible.</p>
                {dobError && <p className="help-text field-error" role="alert">{dobError}</p>}
              </div>
              <div className="field">
                <label htmlFor="member-gender">Gender</label>
                <select id="member-gender" value={member.gender} onChange={(event) => updateMember("gender", event.target.value)} required>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="member-relationship">Relationship</label>
                <input id="member-relationship" value={member.relationship} onChange={(event) => updateMember("relationship", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="member-phone">Phone number</label>
                <div className="fixed-prefix-control">
                  <span className="fixed-prefix" aria-hidden="true">+91</span>
                  <input
                    id="member-phone"
                    type="tel"
                    autoComplete="tel-national"
                    aria-label="10 digit phone number after +91"
                    inputMode="numeric"
                    maxLength={10}
                    value={member.phone}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "");
                      const nationalNumber = digits.length > 10 && digits.startsWith("91") ? digits.slice(2) : digits;
                      updateMember("phone", nationalNumber.slice(0, 10));
                    }}
                    placeholder="10 digit number"
                  />
                </div>
              </div>
              <div className="field member-full">
                <label htmlFor="member-email">Email</label>
                <input id="member-email" type="email" autoComplete="email" value={member.email} onChange={(event) => updateMember("email", event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="member-hospicash">Hospicash</label>
                <select id="member-hospicash" value={member.hospicash} onChange={(event) => updateMember("hospicash", event.target.value)}>
                  <option value="">Select</option><option>Yes</option><option>No</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="member-health-insurance">Health insurance</label>
                <select id="member-health-insurance" value={member.healthInsurance} onChange={(event) => updateMember("healthInsurance", event.target.value)}>
                  <option value="">Select</option><option>Yes</option><option>No</option>
                </select>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2>Policy and payment</h2>
            <div className="field">
              <label htmlFor="policy-number-suffix">Policy number</label>
              <div className="fixed-prefix-control">
                <span className="fixed-prefix" aria-hidden="true">{POLICY_NUMBER_PREFIX}</span>
                <input
                  id="policy-number-suffix"
                  aria-label="Policy number suffix, up to five digits"
                  value={policySuffix}
                  onChange={(event) => setPolicySuffix(event.target.value.replace(/\D/g, "").slice(0, 5))}
                  inputMode="numeric"
                  maxLength={5}
                  placeholder="Max 5 digits"
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="purchase-date">Date of purchase</label>
              <input id="purchase-date" type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} required />
              <p className="help-text">Expiry is calculated exactly 365 calendar days after purchase.</p>
            </div>
            <div className="field">
              <label htmlFor="place">Place</label>
              <input id="place" value={place} onChange={(event) => setPlace(event.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="net-payable">Net payable (INR, before GST)</label>
              <input id="net-payable" type="number" min="0" step="0.01" value={netPayable} onChange={(event) => setNetPayable(event.target.value)} required />
              <p className="help-text">CGST and SGST are calculated at 9% each; total payable updates automatically.</p>
            </div>
          </section>

          <section className="panel">
            <h2>Benefit credits</h2>
            <p className="help-text">Enter the quantities to print for each section.</p>
            <div className="credit-grid">
              {creditLabels.map((label, index) => (
                <div className="field" key={label}>
                  <label htmlFor={`credits-${index}`}>{label}</label>
                  <input
                    id={`credits-${index}`}
                    type="number"
                    min="0"
                    step="1"
                    value={credits[index]}
                    onChange={(event) => setCredits((current) => current.map((value, item) => item === index ? event.target.value : value) as [string, string, string, string])}
                    required
                  />
                </div>
              ))}
            </div>
            <button className="button full" type="button" disabled={!ready} onClick={() => window.print()}>
              {ready ? "Download / Print COI" : "Complete required fields to print"}
            </button>
          </section>

        </aside>

        <section className="preview-column">
          <div className="preview-heading"><h2>Document preview</h2><span>2 pages | A4</span></div>
          {documentData ? (
            <div className="preview-viewport"><CoiDocument data={documentData} /></div>
          ) : (
            <div className="preview-empty">Enter a member name and the policy inputs to preview the COI.</div>
          )}
        </section>
      </main>
    </div>
  );
}
