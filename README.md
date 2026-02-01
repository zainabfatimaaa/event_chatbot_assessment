# EventFlow AI Chatbot Prototype

A complete Vite + React + TypeScript prototype demonstrating the AI-powered chatbot
for managing event landing pages. Every pathway from your user-flow diagram is implemented.

---

## 📂 Directory Structure

```
eventflow-chatbot-prototype/
├── index.html                      ← Entry HTML (loads Google Fonts)
├── vite.config.ts                  ← Vite config with @ alias
├── tsconfig.json                   ← TS project references
├── tsconfig.app.json               ← App TS config (strict)
├── tsconfig.node.json              ← Node TS config (for vite.config)
├── package.json                    ← Dependencies (react, vite, ts)
│
└── src/
    ├── main.tsx                    ← React entry point
    │
    ├── styles/
    │   └── global.css              ← CSS variables, reset, shared utilities
    │
    ├── types/
    │   └── index.ts                ← ALL TypeScript interfaces & types
    │                                  (LandingPage, ChatMessage, ChatbotMode,
    │                                   PendingChange, HighlightState, RichContent…)
    │
    ├── data/
    │   └── seedData.ts             ← Default page data, action/section constants, uid()
    │
    ├── utils/
    │   └── promptParser.ts         ← Free-text NLP parser → PendingChange patches
    │                                  (detects section + action from natural language,
    │                                   builds pure patch functions)
    │
    ├── hooks/
    │   └── useChatbot.ts           ← Core state machine hook
    │                                  (manages all modes, pages, pending changes,
    │                                   highlight state; handles every flow branch)
    │
    └── components/
        ├── App.tsx / App.css               ← Root layout + wiring
        ├── LandingPage.tsx / .css          ← Live event page renderer
        │                                      (hero, speakers, agenda, sponsors, contact)
        │                                      (reacts to highlight & pending states)
        ├── ChatPanel.tsx / .css            ← Sliding chat drawer + input
        ├── ChatFAB.tsx / .css              ← Floating action button (bottom-right)
        └── RichContent.tsx / .css          ← All interactive widgets inside chat:
                                               action buttons, section selectors,
                                               multi-select picker, apply/skip,
                                               pending summary, publish confirm
```

---

## 🚀 Setup & Run

```bash
cd eventflow-chatbot-prototype
npm install
npm run dev
# → Open http://localhost:5173
```

---

## 🧠 What's Implemented (mapped to your flow diagram)

### Flow: Start → Choose Action
- Click the **🤖 AI Assistant** FAB (bottom-right) to open the chat.
- The bot greets you and offers **Create New Page** or **Modify Existing**.

### Flow: Create New Page
1. Bot asks for the event name → **type it in the text input**
2. Bot shows a **multi-select section picker** (Hero, Speakers, Agenda, Sponsors, Contact)
3. Click the chips to toggle, then **"Create Page"** — a draft page appears live on the left
4. Bot offers **Publish** or **Discard Draft**
5. On publish, the new page becomes the active live page ✅

### Flow: Modify Existing Page
1. Bot offers: **Add a New Section**, **Modify a Section**, or **Tell Me What to Do**

#### Add a New Section
- Shows section types not already on the page
- Selecting one **immediately previews** it on the live page (dashed orange border = pending)
- Bot shows **Apply / Skip** — Apply keeps it, Skip reverts

#### Modify a Section
- Lists all current sections; clicking one **highlights it** on the live page (blue border)
- Offers: **Type a Custom Edit** or **Remove Section**
- Remove shows a pending preview → Apply / Skip

#### Free-Text Prompt (the real chatbot experience)
The text input accepts natural language. The parser understands:

| Example prompt                                    | What happens                                          |
|---------------------------------------------------|-------------------------------------------------------|
| "Add a new speaker named David Lee"               | New speaker card appears in Speakers (pending)        |
| "Remove the last agenda item"                     | Last agenda item disappears (pending)                 |
| "Add a new sponsor"                               | New sponsor card appears in Sponsors (pending)        |
| "Change the hero title to Innovation Summit 2025" | Hero title updates live (pending)                     |
| "Change the hero subtitle to ..."                 | Hero subtitle updates live (pending)                  |
| "Change the CTA button to Get Tickets"            | CTA text updates live (pending)                       |
| "Remove a speaker named Sarah Chen"               | That speaker card disappears (pending)                |
| "Update the contact email to x@y.com"            | Contact email updates live (pending)                  |

After every change, the bot shows **Apply / Skip**:
- **Apply** → change is kept locally (green border, ✅ badge)
- **Skip** → page reverts to before that change

### Flow: Review & Publish
- After applying changes, the bot offers **Review & Publish**
- Shows a numbered summary of all pending changes with badges
- **Publish All Changes** → page status flips to 🟢 Live, all changes are permanent

### Visual Feedback on the Landing Page
- 🔵 **Blue border** = section is highlighted / selected in chat
- 🟠 **Dashed orange border + "Preview – Pending"** = change is being previewed
- 🟢 **Green border + "✅ Applied"** = change has been applied locally
- 🟠 **Left orange stripe** = section has applied (but not yet published) changes

---

## 🏗 Architecture Notes

- **Pure patch functions**: Every change is a `(LandingPage) => LandingPage` function.
  This makes apply/skip/revert trivial — just re-apply all other applied patches.
- **Single source of truth**: `useChatbot` hook owns all state. Components are pure renderers.
- **No backend**: Everything runs client-side. Seed data bootstraps the default page.
- **CSS-only animations**: All highlight pulses, transitions, and badge animations use CSS.
