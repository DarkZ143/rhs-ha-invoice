"use client";

import Image from "next/image";
import { useState } from "react";
import CoiDocument, { type CoiDocumentData, type CoiMemberDetails } from "@/components/coi-document";

const INVOICE_NUMBER_PREFIX = "RHS000";
const MAX_MEMBERS = 5;
const RIDER_OPTIONS = [
  ["personalAccidentCover", "Personal Accident Cover"],
  ["dailyHospicash", "Daily Hospicash"],
  ["criticalIllnessBenefit", "Critical Illness Benefit"],
  ["vectorBorneDisease", "Vector Borne Disease"],
  ["convalescenceBenefit", "Convalescence Benefit"],
] as const;

function latestEligibleDateOfBirth() {
  const today = new Date();
  const year = today.getFullYear() - 18;
  const month = today.getMonth();
  const day = Math.min(today.getDate(), new Date(year, month + 1, 0).getDate());
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function createMember(relationship = ""): CoiMemberDetails {
  return {
    name: "",
    dateOfBirth: "",
    gender: "",
    relationship,
    phone: "",
    email: "",
    riders: {
      personalAccidentCover: "",
      dailyHospicash: "",
      criticalIllnessBenefit: "",
      vectorBorneDisease: "",
      convalescenceBenefit: "",
    },
  };
}

export default function Home() {
  const [members, setMembers] = useState<CoiMemberDetails[]>([createMember("SELF")]);
  const [dobErrors, setDobErrors] = useState<string[]>([""]);
  const [invoiceSuffix, setInvoiceSuffix] = useState("");
  const invoiceNumber = `${INVOICE_NUMBER_PREFIX}${invoiceSuffix}`;
  const [purchaseDate, setPurchaseDate] = useState("");
  const [place, setPlace] = useState("Noida");
  const [netPayable, setNetPayable] = useState("");
  const [credits, setCredits] = useState<[string, string]>(["", ""]);
  const amount = netPayable.trim() ? Number(netPayable) : Number.NaN;
  const membersReady = members.every((member) => member.name.trim() && member.dateOfBirth && member.gender);
  const ridersReady = members.every((member) => RIDER_OPTIONS.every(([key]) => member.riders[key]));
  const ready = Boolean(
    membersReady && ridersReady && invoiceSuffix && purchaseDate && place.trim() &&
    Number.isFinite(amount) && amount >= 0 &&
    credits.every((credit) => credit !== "" && Number.isInteger(Number(credit)) && Number(credit) >= 0),
  );

  const documentData: CoiDocumentData | null = membersReady && invoiceSuffix && Number.isFinite(amount) && amount >= 0
    ? {
        members: members.map((member) => ({ ...member, phone: member.phone ? `+91${member.phone}` : "" })),
        invoiceNumber,
        purchaseDate,
        place,
        netPayable: amount,
        credits,
      }
    : null;

  function updateMember<K extends keyof CoiMemberDetails>(index: number, field: K, value: CoiMemberDetails[K]) {
    setMembers((current) => current.map((member, item) => item === index ? { ...member, [field]: value } : member));
  }

  function updateRider(index: number, field: keyof CoiMemberDetails["riders"], value: string) {
    setMembers((current) => current.map((member, item) => item === index
      ? { ...member, riders: { ...member.riders, [field]: value } }
      : member));
  }

  function addMember() {
    setMembers((current) => current.length < MAX_MEMBERS ? [...current, createMember()] : current);
    setDobErrors((current) => [...current, ""]);
  }

  function removeMember(index: number) {
    setMembers((current) => current.filter((_, item) => item !== index));
    setDobErrors((current) => current.filter((_, item) => item !== index));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <Image src="/restore-health-services-logo-transparent.png" alt="Restore Health Services" width={470} height={530} priority unoptimized />
          <div>
            <div className="brand-name">Restore Health Services</div>
            <div className="brand-caption">Member Benefit Page</div>
          </div>
        </div>
        <div className="topbar-note">A4 document | 365-day benefit period</div>
      </header>

      <main className="workspace">
        <aside className="controls">
          <section className="panel">
            <h1>Generate a Benefit Page</h1>
            <p className="panel-intro">Add the parent details first, then add up to four more members.</p>
            <div className="member-list">
              {members.map((member, index) => (
                <section className="member-entry" key={`member-${index}`}>
                  <div className="member-entry-heading">
                    <h2>{index === 0 ? "Parent / Primary Member" : `Member ${index + 1}`}</h2>
                    {index > 0 && (
                      <button className="text-button" type="button" onClick={() => removeMember(index)}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="member-grid">
                    <div className="field member-full">
                      <label htmlFor={`member-${index}-name`}>Member name</label>
                      <input id={`member-${index}-name`} autoComplete={index === 0 ? "name" : "off"} value={member.name} onChange={(event) => updateMember(index, "name", event.target.value)} required />
                    </div>
                    <div className="field">
                      <label htmlFor={`member-${index}-dob`}>Date of birth</label>
                      <input
                        id={`member-${index}-dob`}
                        type="date"
                        value={member.dateOfBirth}
                        onFocus={(event) => { event.currentTarget.max = latestEligibleDateOfBirth(); }}
                        onChange={(event) => {
                          const value = event.target.value;
                          const latestAllowed = latestEligibleDateOfBirth();
                          event.currentTarget.max = latestAllowed;
                          if (value && value > latestAllowed) {
                            updateMember(index, "dateOfBirth", "");
                            setDobErrors((current) => current.map((error, item) => item === index ? "Member must be at least 18 years old." : error));
                          } else {
                            updateMember(index, "dateOfBirth", value);
                            setDobErrors((current) => current.map((error, item) => item === index ? "" : error));
                          }
                        }}
                        aria-describedby={`member-${index}-dob-help`}
                        required
                      />
                      <p id={`member-${index}-dob-help`} className="help-text">Only members aged 18 or older are eligible.</p>
                      {dobErrors[index] && <p className="help-text field-error" role="alert">{dobErrors[index]}</p>}
                    </div>
                    <div className="field">
                      <label htmlFor={`member-${index}-gender`}>Gender</label>
                      <select id={`member-${index}-gender`} value={member.gender} onChange={(event) => updateMember(index, "gender", event.target.value)} required>
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor={`member-${index}-relationship`}>Relationship</label>
                      <input id={`member-${index}-relationship`} value={member.relationship} onChange={(event) => updateMember(index, "relationship", event.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor={`member-${index}-phone`}>Phone number</label>
                      <div className="fixed-prefix-control">
                        <span className="fixed-prefix" aria-hidden="true">+91</span>
                        <input
                          id={`member-${index}-phone`}
                          type="tel"
                          autoComplete={index === 0 ? "tel-national" : "off"}
                          aria-label={`Member ${index + 1} 10 digit phone number after +91`}
                          inputMode="numeric"
                          maxLength={10}
                          value={member.phone}
                          onChange={(event) => {
                            const digits = event.target.value.replace(/\D/g, "");
                            const nationalNumber = digits.length > 10 && digits.startsWith("91") ? digits.slice(2) : digits;
                            updateMember(index, "phone", nationalNumber.slice(0, 10));
                          }}
                          placeholder="10 digit number"
                        />
                      </div>
                    </div>
                    <div className="field member-full">
                      <label htmlFor={`member-${index}-email`}>Email</label>
                      <input id={`member-${index}-email`} type="email" autoComplete={index === 0 ? "email" : "off"} value={member.email} onChange={(event) => updateMember(index, "email", event.target.value)} />
                    </div>
                    <div className="member-full rider-fields">
                      <div className="rider-fields-heading">
                        <span>Rider cover</span>
                        <span>Choose Yes or No for each</span>
                      </div>
                      <div className="rider-input-grid">
                        {RIDER_OPTIONS.map(([key, label]) => (
                          <div className="field" key={key}>
                            <label htmlFor={`member-${index}-${key}`}>{label}</label>
                            <select id={`member-${index}-${key}`} value={member.riders[key]} onChange={(event) => updateRider(index, key, event.target.value)} required>
                              <option value="">Select</option><option>Yes</option><option>No</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>
            <button className="button secondary full add-member-button" type="button" onClick={addMember} disabled={members.length >= MAX_MEMBERS}>
              {members.length >= MAX_MEMBERS ? "Maximum 5 members" : `Add member (${members.length}/${MAX_MEMBERS})`}
            </button>
          </section>

          <section className="panel">
            <h2>Invoice and payment</h2>
            <div className="field">
              <label htmlFor="invoice-number-suffix">Invoice No.</label>
              <div className="fixed-prefix-control">
                <span className="fixed-prefix" aria-hidden="true">{INVOICE_NUMBER_PREFIX}</span>
                <input
                  id="invoice-number-suffix"
                  aria-label="Invoice number suffix, up to five digits"
                  value={invoiceSuffix}
                  onChange={(event) => setInvoiceSuffix(event.target.value.replace(/\D/g, "").slice(0, 5))}
                  inputMode="numeric"
                  maxLength={5}
                  placeholder="Up to 5 digits"
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="purchase-date">Date of purchase</label>
              <input id="purchase-date" type="date" value={purchaseDate} onChange={(event) => setPurchaseDate(event.target.value)} required />
              <p className="help-text">Benefit end date is calculated exactly 365 calendar days after purchase.</p>
            </div>
            <div className="field">
              <label htmlFor="place">Place</label>
              <input id="place" value={place} onChange={(event) => setPlace(event.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="net-payable">Net payable (INR, before GST)</label>
              <input id="net-payable" type="number" min="0" step="0.01" value={netPayable} onChange={(event) => setNetPayable(event.target.value)} required />
              <p className="help-text">CGST and SGST are calculated at 9% each; the total is shown on the benefit page.</p>
            </div>
          </section>

          <section className="panel">
            <h2>Benefits</h2>
            <p className="help-text">Enter the quantities to print for each benefit.</p>
            <div className="credit-grid">
              {["Blood Test", "Teleconsultant Online"].map((label, index) => (
                <div className="field" key={label}>
                  <label htmlFor={`credits-${index}`}>{label} credits</label>
                  <input
                    id={`credits-${index}`}
                    type="number"
                    min="0"
                    step="1"
                    value={credits[index]}
                    onChange={(event) => setCredits((current) => current.map((value, item) => item === index ? event.target.value : value) as [string, string])}
                    required
                  />
                </div>
              ))}
            </div>
            <button className="button full" type="button" disabled={!ready} onClick={() => window.print()}>
              {ready ? "Print / Save Benefit Page" : "Complete required fields to print"}
            </button>
          </section>
        </aside>

        <section className="preview-column">
          <div className="preview-heading"><h2>Benefit page preview</h2><span>1 page | A4</span></div>
          {documentData ? (
            <div className="preview-viewport"><CoiDocument data={documentData} /></div>
          ) : (
            <div className="preview-empty">Enter the primary member details, invoice number, and amount to preview the benefit page.</div>
          )}
        </section>
      </main>
    </div>
  );
}
