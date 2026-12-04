# PropertyGuard AI – AI Property Title & Encumbrance Due Diligence Engine

**Tagline:** Verify Before You Invest.

PropertyGuard AI is an AI-powered property document analysis platform for Indian real estate. Users can create property profiles, upload property documents (PDF, JPG, JPEG, PNG), run OCR + **Groq AI** document classification and structured extraction, perform deterministic cross-document comparison, compute an explainable prototype risk indicator score (`0–100`), and download a multi-page PDF due diligence report.

> **Legal Limitation:** PropertyGuard AI is a preliminary decision-support tool. It does not certify legal ownership, establish clear title, prove fraud, or guarantee that a property is safe. Detected inconsistencies are potential risk indicators requiring independent verification by a qualified property-law professional.

---

## Tech Stack (Backend)

- **Runtime & Framework:** Node.js (ES Modules) + Express.js
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** `bcryptjs` + JSON Web Tokens (`jsonwebtoken`)
- **AI Engine:** Groq JavaScript SDK (`groq-sdk`)
- **Storage:** Cloudinary private/authenticated uploads (with private local fallback if `CLOUDINARY_CLOUD_NAME` is unset)
- **OCR & PDF Pipeline:** `tesseract.js` + `pdfjs-dist` + `@napi-rs/canvas` (pure prebuilt binary, no Poppler/Ghostscript system install required)
- **PDF Reports:** `pdfkit`
- **Security:** `helmet`, `cors`, `express-rate-limit`, `express-validator`, magic-byte file signature checks

---

## Setup & Installation

### 1. Install Server Dependencies
```powershell
cd server
npm install
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and fill in your credentials:
- **MongoDB Atlas (`MONGOURL` or `MONGO_URI`):** Create a cluster on MongoDB Atlas, whitelist your IP under *Network Access*, and paste the connection string.
- **Groq API (`GROQ_API_KEY`, `GROQ_MODEL`):** Generate an API key at [console.groq.com](https://console.groq.com) and use e.g. `openai/gpt-oss-120b`.
- **Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`):** Copy your Cloud Name, API Key, and API Secret from your Cloudinary Dashboard.
- **JWT (`JWT_API_KEY` or `JWT_SECRET`, `JWT_EXPIRES_IN`):** Set a strong random secret string and expiry (e.g. `7d`).

### 3. Run the Server
```powershell
# Development (with nodemon)
npm run dev

# Production
npm start

# Run automated unit tests
npm test
```

---

## API Endpoints

### Health
- `GET /api/health` — Backend & MongoDB status (no secrets exposed)

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register user (`INDIVIDUAL` or `BUSINESS`)
- `POST /api/auth/login` — Login & receive JWT
- `GET /api/auth/me` — Current user profile (Bearer token required)
- `PUT /api/auth/profile` — Update user profile
- `PUT /api/auth/change-password` — Change password
- `POST /api/auth/logout` — Logout-compatible response

### Properties (`/api/properties`)
- `POST /api/properties` — Create property
- `GET /api/properties` — List user's properties (supports `?state=`, `?district=`, `?propertyType=`, `?status=`, `?search=`)
- `GET /api/properties/:id` — Get property details + summary
- `PUT /api/properties/:id` — Update property
- `DELETE /api/properties/:id` — Archive if documents/analyses exist, or delete (`?force=true` for permanent delete)

### Documents (`/api`)
- `POST /api/properties/:id/documents` — Upload single (`file`) or multiple (`files`) PDF/JPG/JPEG/PNG documents
- `GET /api/properties/:id/documents` — List documents for a property
- `GET /api/documents/:id` — Get document metadata
- `PUT /api/documents/:id` — Update `documentType`
- `DELETE /api/documents/:id` — Soft-delete document & remove from storage
- `GET /api/documents/:id/download` — Generate short-lived signed download URL (or stream private local file)

### Extraction (`/api`)
- `POST /api/documents/:id/extract` — Run OCR + Groq AI classification & structured extraction (creates immutable version)
- `GET /api/documents/:id/extractions` — List all extraction versions for a document
- `GET /api/extractions/:id` — Get specific extraction record

### Analysis (`/api`)
- `POST /api/properties/:id/analyze` — Run full cross-document comparison, finding generation & risk scoring
- `GET /api/properties/:id/analyses` — List analysis history for a property
- `GET /api/analyses/:id` — Get analysis status & summary
- `GET /api/analyses/:id/findings` — List findings (supports `?severity=` & `?status=`)

### Reports (`/api`)
- `POST /api/analyses/:id/report` — Prepare report metadata & download path
- `GET /api/reports/:id/download` — Download generated multi-page PDF due diligence report

---

## Postman Quick-Test Examples

### Register (`POST /api/auth/register`)
```json
{
  "name": "Sohom Mandal",
  "email": "sohom@example.com",
  "password": "StrongPassword123",
  "accountType": "INDIVIDUAL"
}
```

### Create Property (`POST /api/properties`)
```json
{
  "propertyName": "Green Park Plot 14",
  "propertyType": "Residential",
  "ownershipType": "Freehold",
  "state": "West Bengal",
  "district": "Kolkata",
  "city": "Kolkata",
  "fullAddress": "14 Green Park Road, Salt Lake, Kolkata 700091",
  "pincode": "700091",
  "surveyNumber": "104/2",
  "area": 2400,
  "areaUnit": "Square Feet",
  "currentOwnerName": "Anita Sharma"
}
```
