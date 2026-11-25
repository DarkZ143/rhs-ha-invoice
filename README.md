# Restore Health Services COI Generator

This Next.js app generates a two-page A4 Certificate of Insurance using the supplied sample PDF as its design reference and the Restore Health Services logo in `public`.

## Entering member details

Member information is entered manually in the **Member details** panel. There is no Firebase lookup or customer-data fetch in this app. The member name, date of birth, and gender are required. DOB input only accepts people who are at least 18 years old; gender options are Male, Female, and Others. Relationship, phone, email, and rider answers can also be filled in and are printed in the COI.

The policy number always starts with `RHSP1-261111165000`; enter up to five digits for its suffix. The phone field fixes `+91` and accepts up to ten digits. Purchase date, place, net payable, and benefit credit quantities are entered in the app. Expiry is calculated exactly 365 calendar days after the entered purchase date, and CGST and SGST are calculated at 9% each. The **Download / Print COI** button opens the browser print dialog; choose **Save as PDF** to create the PDF.

No environment variables or Firebase credentials are required for this manual-entry version. Any Firebase values in a local `.env.local` file are unused.

## Commands

```bash
npm run dev
npm run lint
npm run build
```
