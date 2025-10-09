# PluggedAI Lead Qualifier MVP

🚀 **Production-ready AI-powered lead qualification platform**

## Overview

PluggedAI Lead Qualifier is a full-stack application that captures leads, uses OpenAI GPT-4 to analyze and qualify them, stores lead data securely, and notifies your team via email and Slack. A secure dashboard lets your team view and sort all leads and AI analysis.

---

## Features

- **Landing Page**

  - Headline: “Get AI-integrated solutions for your business”
  - Lead capture form: Name, Email, Phone, Message
  - Submit button triggers backend AI analysis
  - Toast notification for submission success/failure

- **Dashboard**

  - Login required (NextAuth: Email/Google)
  - Table of leads: Name, Email, Phone, Message, AI intent, confidence score, timestamp
  - Sortable by date

- **AI Analysis (GPT-4)**

  - Classifies lead intent, confidence score, summary, recommended action

- **Integrations**

  - Email confirmation to user (Resend Email)
  - Slack notification for new leads

- **Backend**
  - Next.js API routes for lead submission and retrieval
  - Firestore or Supabase for data storage

---

## Tech Stack

- **Frontend:** Next.js 13+, Tailwind CSS, shadcn/ui
- **Backend:** Next.js API Routes, OpenAI GPT-4
- **Database:** Firestore or Supabase
- **Auth:** NextAuth (Email/Google)
- **Integrations:** Resend Email, Slack Webhook

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/pluggedai-lead-qualifier.git
cd pluggedai-lead-qualifier
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file and add:

```
OPENAI_API_KEY=your-openai-key
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FIREBASE_API_KEY=your-firebase-key
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket
FIREBASE_MESSAGING_SENDER_ID=your-firebase-messaging-sender-id
FIREBASE_APP_ID=your-firebase-app-id
RESEND_API_KEY=your-resend-key
SLACK_WEBHOOK_URL=your-slack-webhook-url
```

### 4. Run the app

```bash
npm run dev
```

---

## Usage

- **Landing Page:** Fill out the lead form and submit. You’ll get a toast notification, and your team will be notified via email and Slack.
- **Dashboard:** Log in with Email or Google. View, sort, and analyze leads with AI-powered insights.

---

## API Endpoints

- `POST /api/leads` — Submit a new lead, triggers AI analysis and notifications
- `GET /api/leads` — Retrieve all leads

---

## Security

- Dashboard is protected by NextAuth. Only authorized users can view leads.

---

## License

MIT

---

## Credits

Built with [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [OpenAI](https://openai.com/), [Resend](https://resend.com/), [Slack](https://slack.com/), [Firestore](https://firebase.google.com/), [Supabase](https://supabase.com/).

---

Feel free to customize further for your team or deployment!
