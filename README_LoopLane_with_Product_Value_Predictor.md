# LoopLane --- Campus Second-Hand Marketplace

> **Tagline:** Buy smart. Sell easily. Stay on campus.
>
> A campus-only marketplace where students can buy and sell used
> textbooks, electronics, furniture, calculators, cycles, hostel
> essentials and other student items.

## 1. Project overview

LoopLane is a student-to-student marketplace designed for one college or
university community. Students often need affordable second-hand items,
while other students have items they no longer use. General marketplaces
can feel too broad, and it can be difficult to know whether a seller is
really a student.

LoopLane brings buyers and sellers from the same campus together. The
demo should show:

-   Student registration and campus verification.
-   A marketplace with realistic sample listings and prices in Indian
    rupees.
-   Search, filters, item details and a buy/contact flow.
-   In-app buyer--seller chat with working demo replies.
-   Seller profiles, ratings, saved items and listing management.
-   Safe-meetup guidance and report-listing controls.
-   A Gemini AI helper for marketplace questions and listing
    descriptions.
-   A Product Value Predictor that estimates a fair resale price from
    original price, item age, condition and product-specific details.

**Important demo distinction:** seeded accounts and sample listings are
fictional demo data. Show a clear "Demo account" or "Sample listing"
label. Do not claim a real student has been verified unless a real
verification process has been completed.

## 2. Product goals

1.  Make it easy for students to find affordable items inside their
    campus.
2.  Help sellers list unused items in a few minutes.
3.  Increase trust through campus email/student-ID review, profiles and
    ratings.
4.  Let buyers ask questions before agreeing to buy.
5.  Encourage safe handovers at public, approved campus locations.
6.  Demonstrate a complete product journey during the entrepreneurship
    presentation.

## 3. Target users and roles

### Student buyer

-   Create an account and complete campus verification.
-   Browse, search, filter and save listings.
-   View seller profile, item condition, price and photos.
-   Chat with the seller and make an offer.
-   Mark an item as collected after the handover.

### Student seller

-   Create and edit listings.
-   Add photos, category, condition, price and description.
-   Reply to buyer messages.
-   Mark an item as reserved, sold or available.
-   View ratings and manage their profile.

### Admin / moderator

-   Review student verification requests.
-   Approve or reject reported listings and users.
-   Remove scams, prohibited items or misleading listings.
-   Manage categories and approved meetup suggestions.

### Demo visitor

-   Can explore the public demo marketplace.
-   Must sign in with a demo account to use protected actions such as
    chat, saving or listing an item.

## 4. Student sign-up and verification

The sign-up flow should explain exactly what is needed. Keep it simple
and transparent.

### Suggested registration flow

1.  Student opens **Create account**.
2.  Student enters full name, college email, password, university,
    campus and course/year.
3.  Student verifies their email using the verification link or code.
4.  Student submits one campus proof option:
    -   Student ID card image, with the student name and institution
        visible; or
    -   College-issued email verification, if the institution provides
        an approved student email domain; or
    -   Admin-reviewed enrolment proof for institutions without student
        email addresses.
5.  The student sees a status: **Not submitted**, **Under review**,
    **Verified**, or **Needs resubmission**.
6.  Once approved, a **Campus verified** label appears on the profile.

### Verification rules and privacy

-   Email verification proves access to an email address; it does not
    automatically prove current student enrolment.
-   Do not automatically approve an account just because someone types a
    college name or uploads an image.
-   For a real launch, an authorised moderator must review student
    proof, or the institution must provide a trusted verification
    method.
-   Store only the minimum information needed. Do not display student ID
    numbers or ID-card images publicly.
-   Restrict access to uploaded proof to authorised moderators. Delete
    it when no longer needed under the institution's retention policy.
-   For this presentation prototype, provide a clearly labelled **Demo
    verification** path and pre-approved sample accounts. Never describe
    demo approval as real verification.

### Verification status copy

  -----------------------------------------------------------------------
  Status                              Message shown to student
  ----------------------------------- -----------------------------------
  Not submitted                       "Submit your campus proof to
                                      request verification."

  Under review                        "Your details have been submitted.
                                      We'll update your status after
                                      review."

  Verified                            "Your campus profile is verified.
                                      You can now use all marketplace
                                      features."

  Needs resubmission                  "We could not confirm your details.
                                      Please upload a clearer or valid
                                      campus document."
  -----------------------------------------------------------------------

## 5. Demo accounts and seeded seller profiles

Create fictional accounts and label them **DEMO SELLER**. Use these
accounts to make the website feel active during the presentation. Do not
use real students' names, IDs, phone numbers or personal information.

  -----------------------------------------------------------------------
  Demo account            Role                    Sample profile
  ----------------------- ----------------------- -----------------------
  Aanya Sharma            Seller                  First-year B.Tech
                                                  student; books and
                                                  notes

  Rohan Mehta             Seller                  Second-year engineering
                                                  student; electronics

  Priya Verma             Seller                  Third-year student;
                                                  hostel and room items

  Arjun Singh             Seller                  Second-year student;
                                                  cycles and sports

  Neha Jain               Seller                  Final-year student;
                                                  calculators and study
                                                  items

  Demo Buyer              Buyer                   A student account used
                                                  to demonstrate browsing
                                                  and chat
  -----------------------------------------------------------------------

Suggested demo sign-in options: - **Continue as Demo Buyer** -
**Continue as Demo Seller** - **Continue as Demo Admin**

For a presentation-only build, these buttons can enter seeded demo
sessions without real passwords. Add a visible banner: "Demo mode ---
sample accounts and listings." Do not ship this shortcut in a public
production release.

## 6. Sample marketplace inventory and prices

Use the following fictional sample listings to populate the homepage.
Prices are illustrative demo prices, not live market quotations. Let the
admin or seller edit them.

  Item                               Category                Condition   Demo price
  ---------------------------------- ------------------- ------------- ------------
  Engineering Mathematics textbook   Books                        Good         ₹250
  C Programming textbook             Books                   Very good         ₹180
  Engineering Physics notes bundle   Notes                        Good         ₹100
  Scientific calculator              Study tools             Very good         ₹450
  Casio-style basic calculator       Study tools                  Good         ₹250
  Wireless mouse                     Electronics                  Good         ₹300
  Wired keyboard                     Electronics                  Good         ₹250
  USB-C earphones                    Electronics              Like new         ₹400
  Study table                        Furniture              Used, good         ₹900
  Study chair                        Furniture                    Good         ₹650
  Table lamp                         Hostel essentials       Very good         ₹220
  Single mattress                    Hostel essentials     Used, clean         ₹700
  Bicycle                            Transport                    Good       ₹2,500
  Badminton racket                   Sports                       Good         ₹350
  Mini bookshelf                     Furniture                    Good         ₹400
  Extension board                    Electronics                  Good         ₹180

Each listing card should show: - Item image. - Item name and category. -
Price in ₹. - Condition. - Seller name and campus verification badge. -
Posted date (use realistic demo dates). - **View details** and **Chat
with seller** actions. - Availability: Available / Reserved / Sold.

Do not create fake reviews that look like genuine customer feedback. If
sample ratings are shown, label them "Demo rating".

## 7. Main website pages

### A. Landing page

-   LoopLane logo and tagline.
-   Search bar: "Search books, electronics, furniture..."
-   Category shortcuts.
-   Featured listings.
-   "How it works" in three steps: Verify → Discover → Chat & meet.
-   Buttons: Browse marketplace, Sign in, Create account.

### B. Sign up / Login

-   Student email and password.
-   Google sign-in if configured.
-   Email verification.
-   College, campus, course and year fields.
-   Forgot-password link.
-   Link to verification requirements.
-   Demo login buttons for the presentation.

### C. Verification page

-   Explains acceptable proof.
-   Upload field for student ID/enrolment proof.
-   Privacy notice.
-   Verification status tracker.
-   Demo-only quick approval option for seeded accounts.

### D. Marketplace

-   Search by item name.
-   Filters: category, price range, condition, newest first.
-   Sort: newest, price low-to-high, price high-to-low.
-   Listing cards with clear prices and availability.
-   Empty state with a helpful message.

### E. Listing details

-   Multiple item photos.
-   Title, price, condition and description.
-   Seller profile and verification status.
-   "Chat with seller", "Make an offer", "Save item" and "Report
    listing".
-   Safe meetup reminder.
-   Never show a seller's private phone number publicly.

### F. Create listing

Required fields: - Item title. - Category. - Price in ₹. - Condition:
Like new / Very good / Good / Fair. - Description. - Up to several
photos. - Preferred public meetup point. - Checkbox confirming the item
is legal, accurately described and owned by the seller.

### G. Product Value Predictor

Add a working **Product Value Predictor** to the Sell an Item form. It helps
sellers choose a sensible asking price and helps buyers judge whether a
listing price is reasonable. It must be a functional feature, not just a
static demo card.

#### Seller flow

1. Select the product category and enter its name.
2. Enter the original purchase price in INR (₹).
3. Select how long ago it was purchased.
4. Select the current condition: Like New, Very Good, Good or Fair.
5. Show extra questions based on category. For books, ask for title, edition
   or publication year, and whether pages are missing, torn, highlighted or
   annotated. For electronics, ask about working condition, battery health
   where relevant, accessories and visible damage. For furniture, ask about
   age, stability and visible wear.
6. Click **Estimate Price**. Show a suggested fair price, a recommended
   listing range, an optional quick-sale price, a confidence label and a
   short explanation in simple language.
7. Add a **Use this price** button to copy the suggested price into the
   listing form. The seller can always edit or ignore the suggestion.

#### Buyer view

- Keep the seller's actual asking price clearly visible.
- On the listing detail page, optionally show **Estimated fair value: ₹X–₹Y**.
- Explain that this is an estimate for guidance, not a guaranteed market
  valuation.
- Keep the estimated value separate from the seller's asking price.

#### First-version calculation (must work without Gemini)

Use a transparent rule-based calculator for the first demo. Calculate:

`base resale value = original price × condition multiplier × age multiplier`

Starting condition multipliers (prototype assumptions):

| Condition | Multiplier |
|---|---:|
| Like New | 0.75 |
| Very Good | 0.65 |
| Good | 0.50 |
| Fair | 0.35 |

Starting age multipliers (prototype assumptions):

| Item age | Multiplier |
|---|---:|
| Under 6 months | 1.00 |
| 6–12 months | 0.90 |
| 1–2 years | 0.80 |
| 2–3 years | 0.65 |
| More than 3 years | 0.50 |

Example: a book originally bought for ₹600, around one year old and in
Good condition: ₹600 × 0.50 × 0.90 = ₹270 estimated fair value. Display a
suggested listing range of approximately ₹240–₹300 and an optional quick-sale
price around ₹240. These values are only illustrative starting assumptions;
they are not verified market data. Keep the multipliers in one editable
configuration file so they can be tuned after collecting real campus sales.

#### Category-specific adjustments

- **Books:** current edition, demand for the subject/course, missing pages,
  tears, highlighting and annotations can affect value. An older edition or
  significant damage should lower the estimate.
- **Electronics:** working status, battery health, age, included accessories
  and physical damage should affect the estimate.
- **Furniture and other goods:** age, usability, visible wear and completeness
  should affect the estimate.
- Do not apply the same damage penalty twice if it is already reflected in
  the selected condition.

For the classroom demo, a simple condition-and-age calculation is enough.
Keep the design extensible for future category-specific rules and real
completed campus transactions.

#### Accuracy, privacy and fallback

- Clearly label the first version **Demo estimate — based on item age and
  condition, not live market data**.
- Never call an estimate an exact price or guaranteed resale value.
- If original price or age is missing, ask the seller to enter it or show a
  lower-confidence wider range. Validate that the original price is a
  positive number.
- Do not invent comparable sales or claim to have checked live prices.
- Gemini may explain the estimate in simple language or suggest missing
  details, but deterministic application code must do the arithmetic. The
  feature must still work if the Gemini API is unavailable.
- If real completed campus sales are added later, use them as a separate
  comparable-price signal and show how many comparisons were available.

### G. Chat / Inbox

-   Conversation list with buyer/seller names and listing title.
-   Message history with timestamps.
-   Text input and Send button.
-   Listing preview at the top of the conversation.
-   Quick prompts such as "Is this still available?", "Can you share
    more photos?" and "Can we meet at the library?"
-   Demo seller accounts must return realistic replies so the
    conversation works during the presentation.

### H. Profile

-   Name, campus, course and year.
-   Campus verification badge/status.
-   Active listings and sold items.
-   Saved listings.
-   Demo ratings and feedback.
-   Edit profile and sign out.

### I. Admin dashboard

-   Pending verification queue.
-   Approve / reject with reason.
-   Reported listings and users.
-   Remove listing / suspend demo user.
-   Clearly separate demo moderation from real verification.

## 8. Buyer journey --- how a student buys an item

1.  Open LoopLane and sign in.
2.  Complete campus verification, or use a clearly labelled demo
    account.
3.  Search for an item, for example "Scientific calculator".
4.  Compare prices, item condition and seller profiles.
5.  Open a listing and read the description.
6.  Select **Chat with seller**.
7.  Ask questions about condition, availability and price.
8.  Agree on a public campus meetup location and time in chat.
9.  Meet in person, inspect the item and pay the seller directly.
10. Both students confirm the handover in the demo app; buyer can then
    leave feedback.

**Prototype payment approach:** Do not build a real payment gateway
unless required. For the demo, show "Pay the seller at meetup" and a
mock order status. Make it clear that LoopLane does not hold money or
guarantee a transaction in this prototype.

## 9. Seller journey --- how a student sells an item

1.  Sign in and complete campus verification.
2.  Select **Sell an item**.
3.  Add title, category, condition, price, description and photos.
4.  Preview the listing and publish it.
5.  Receive buyer messages in the inbox.
6.  Reply to questions and agree on a safe public meetup.
7.  Mark the item as **Reserved** when an agreement is made.
8.  After handover, mark it **Sold**.
9.  Buyer can leave a rating or feedback.

## 10. Chat system requirements

Build a real working chat interface for the prototype, not just a
decorative chat screen.

### Required behaviour

-   A buyer can start a conversation from a listing.
-   The conversation is linked to the listing and both user IDs.
-   Messages show sender, text and timestamp.
-   The seller can open the inbox and reply.
-   New messages appear in the conversation without refreshing where the
    chosen backend supports realtime updates.
-   Prevent users who are not part of a conversation from reading or
    sending messages.
-   Add basic reporting and blocking controls.
-   Keep phone numbers and private contact information out of public
    listing pages.

### Demo seller auto-replies

For seeded demo sellers, implement simple scripted replies if no real
seller is logged in. Example:

**Buyer:** "Hi, is the calculator still available?"

**Demo seller:** "Yes, it is available. It is in very good condition and
all buttons are working."

**Buyer:** "Can you reduce the price?"

**Demo seller:** "I can offer it for ₹400. You can check it before
buying."

**Buyer:** "Where can we meet?"

**Demo seller:** "We can meet near the college library during the
afternoon."

Show a small label such as "Demo seller reply" so viewers know these are
simulated responses. In a real deployment, messages must be written by
the actual seller.

## 11. Gemini AI features

Integrate Google's Gemini API for useful, limited marketplace
assistance.

### AI assistant --- "LoopLane Helper"

The assistant should answer questions such as: - "How do I get
verified?" - "How do I list my old books?" - "What does 'good condition'
mean?" - "How can I stay safe when meeting a buyer?" - "How do I report
a suspicious listing?"

It should use LoopLane's own rules and help text as its knowledge
source. It must not invent verification decisions, guarantee an item is
genuine, or claim that a seller is trustworthy.

### AI listing description helper

A seller enters basic details, for example: - Item: Engineering
Mathematics textbook - Condition: Good - Notes: A few highlighted pages,
no missing pages

Gemini suggests a clear description. The seller must review and approve
it before publishing.

### Optional AI price guidance

Gemini may suggest a broad asking-price range based on the seller's
entered item details, but label it **AI estimate --- not a verified
market price**. Do not pretend the model has checked live local listings
unless a real data source is connected.

### AI safety

-   AI must not approve student verification.
-   AI must not handle payments or make binding deals.
-   Do not send student ID images, passwords, private chat details or
    other sensitive personal data to the AI model.
-   Provide a normal help/FAQ fallback if the Gemini API is unavailable.
-   Keep the Gemini API key in a server-side secret, never in browser
    code or a public repository.

## 12. Recommended technology

Use a simple stack that Antigravity or Google AI Studio can generate and
maintain.

  -----------------------------------------------------------------------
  Part                    Suggested technology    Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React + TypeScript      Website pages and
                                                  interactions

  Styling                 Tailwind CSS            Responsive design

  Backend / data          Firebase                Store users, listings
                                                  and conversations

  Authentication          Firebase Authentication Email/password and
                                                  Google sign-in

  Database                Cloud Firestore         Listings, profiles,
                                                  chats and statuses

  Image storage           Firebase Storage        Listing photos and
                                                  restricted verification
                                                  uploads

  AI                      Gemini API via Google   Help assistant and
                          AI Studio               listing descriptions

  Hosting                 Google AI Studio        Share the demo website
                          deployment / Firebase   
                          Hosting                 
  -----------------------------------------------------------------------

If Google AI Studio Build mode is generating the app, let it configure
the Gemini integration using its server-side secret. If the project is
moved to another environment, configure `GEMINI_API_KEY` as a
server-side environment variable. Never paste the key into a React
component or commit it to Git.

For a quick classroom demo, the first version can use local seeded data
and simulated demo accounts. Keep the code structured so Firebase
Authentication and Firestore can replace the demo layer later.

## 13. Suggested data structure

Use these collections if Firebase is connected.

### `users`

-   `uid`
-   `fullName`
-   `email`
-   `university`
-   `campus`
-   `course`
-   `year`
-   `verificationStatus`
-   `isDemoAccount`
-   `createdAt`

### `listings`

-   `listingId`
-   `sellerId`
-   `title`
-   `category`
-   `description`
-   `price` (seller's actual asking price; keep separate from estimates)
-   `originalPrice` (optional, seller-entered purchase price)
-   `estimatedFairPrice` (optional calculated estimate)
-   `suggestedPriceMin` and `suggestedPriceMax` (optional range)
-   `quickSalePrice` (optional)
-   `priceEstimateInputs` (age, condition and category-specific inputs)
-   `priceEstimateMethod` (for example `demo-rule-v1`)
-   `condition`
-   `imageUrls`
-   `status`
-   `meetupSuggestions`
-   `createdAt`

### `conversations`

-   `conversationId`
-   `listingId`
-   `buyerId`
-   `sellerId`
-   `lastMessage`
-   `updatedAt`

### `messages`

-   `messageId`
-   `conversationId`
-   `senderId`
-   `text`
-   `createdAt`
-   `isDemoReply`

### `verificationRequests`

-   `requestId`
-   `userId`
-   `proofStoragePath`
-   `status`
-   `reviewNote`
-   `reviewedBy`
-   `createdAt`

### `reviews`

-   `reviewId`
-   `listingId`
-   `reviewerId`
-   `reviewedUserId`
-   `rating`
-   `comment`
-   `isDemoReview`

## 14. Security and trust requirements

-   Use Firebase Authentication; never store plain-text passwords.
-   Use Firestore Security Rules so users can edit only their own
    profile and listings.
-   Only conversation participants can read or send messages in that
    conversation.
-   Only authorised moderators can view verification proof and change
    verification status.
-   Validate listing prices, text lengths, file types and upload sizes.
-   Do not expose student ID documents, private email addresses or phone
    numbers.
-   Add report and block controls.
-   Show a safety reminder before arranging a meetup.
-   Use public, well-lit campus areas and encourage students to inspect
    an item before paying.
-   Do not allow prohibited, stolen or unsafe goods.
-   A prototype badge is not proof of real-world verification.

## 15. Design direction

Create a polished, modern student product --- not a generic shopping
template.

-   Brand: **LoopLane**
-   Tagline: **Buy smart. Sell easily. Stay on campus.**
-   Visual style: clean, friendly, trustworthy and youthful.
-   Suggested colours: deep navy or indigo, warm off-white, and a bright
    lime/green accent.
-   Use clear cards, rounded corners, readable typography and simple
    icons.
-   Design mobile-first because students will mainly use phones.
-   Keep prices, item condition and verification status easy to spot.
-   Use real-looking but clearly fictional product images and demo
    profiles.
-   Add a persistent **Demo Mode** indicator while sample data is
    active.

## 16. Demo presentation flow

Use this order to demonstrate the product in approximately 3--5 minutes:

1.  **Landing page:** Explain that LoopLane is only for the college
    community.
2.  **Sign in:** Select Demo Buyer and point out the demo-mode label.
3.  **Marketplace:** Search for "calculator" and show filters and
    prices.
4.  **Listing detail:** Open the calculator listing and show condition,
    seller badge and price.
5.  **Chat:** Ask if it is available; switch to the demo seller inbox
    and show the reply.
6.  **Sell an item:** Open the listing form and show the required
    fields.
7.  **Verification:** Show the student ID/email requirements and the
    status tracker.
8.  **AI helper:** Ask "How do I get verified?" and show the Gemini
    response.
9.  **Safety:** Point out the public meetup reminder and report option.

Do not spend the presentation waiting for real emails or real student-ID
approvals. Use pre-seeded demo accounts and clearly label simulated
steps.

## 17. Build phases

### Phase 1 --- Must work for the classroom demo

-   Landing page and responsive navigation.
-   Marketplace with at least 12--16 seeded listings.
-   Search, categories and price filters.
-   Listing detail page.
-   Demo buyer, seller and admin entry points.
-   Working chat UI with seeded seller replies.
-   Sell-item form and listing preview.
-   Verification explainer and demo status tracker.
-   Gemini helper, if API access is configured.
-   Demo mode labels and sample-data disclaimer.

### Phase 2 --- Connect real services

-   Firebase Authentication.
-   Firestore persistence for listings, profiles and messages.
-   Firebase Storage for listing photos.
-   Real email verification.
-   Admin-reviewed student verification.
-   Firestore Security Rules and upload restrictions.

### Phase 3 --- Production readiness

-   Institution-approved student verification.
-   Moderation workflow and abuse reporting.
-   Privacy notice, terms and retention policy.
-   Transaction dispute process and safety guidance.
-   Monitoring, rate limits, backups and accessibility testing.

## 18. Acceptance checklist

The prototype is ready to present when:

-   [ ] Homepage loads and navigation works.
-   [ ] Demo Buyer, Demo Seller and Demo Admin entry points work.
-   [ ] At least 12 sample listings display with prices in ₹.
-   [ ] Search and filters work.
-   [ ] A listing detail page shows seller, condition and availability.
-   [ ] Buyer can open a chat from a listing.
-   [ ] Seller can see and reply to the conversation.
-   [ ] Demo seller replies are labelled as simulated.
-   [ ] A student can fill and preview a new listing.
-   [ ] Verification requirements and statuses are understandable.
-   [ ] AI helper responds, or a helpful FAQ fallback appears.
-   [ ] No secret API key or private student document is exposed.
-   [ ] The interface works on a phone-sized screen.
-   [ ] All demo users, ratings and listings are clearly marked as
    sample data.

## 19. Instructions for Antigravity / Google AI Studio

Build the LoopLane project from this README. First inspect the existing
project and preserve working code. If no project exists, create the app
from scratch.

**Build requirements:**

1.  Implement the complete Phase 1 classroom demo before adding optional
    production features.
2.  Do not create a static-only mockup. Every visible button must work
    or be clearly disabled with an explanation.
3.  Seed the marketplace with the sample products, prices and fictional
    sellers listed in this README.
4.  Create separate Demo Buyer, Demo Seller and Demo Admin experiences.
    Make demo mode obvious in the UI.
5.  Implement a working buyer--seller conversation flow. Demo seller
    accounts must be able to reply using scripted responses, and
    messages must appear in the chat window.
6.  Implement student verification screens with clear requirements and
    statuses. Do not claim that a real ID has been checked in demo mode.
7.  Add Gemini-powered help and listing-description suggestions. Use a
    server-side API route/secret and provide a fallback if the API is
    not configured.
8.  If Firebase credentials are not available, use a clearly labelled
    local demo data layer so the whole presentation can still be
    completed. Do not invent Firebase credentials.
9.  Make the website responsive, accessible and visually consistent.
10. Test the complete demo journey from sign-in to browsing, chat,
    listing creation and AI help.
11. Fix build errors and broken interactions before declaring the
    project complete.
12. At the end, provide a short summary of completed features, features
    still using demo data, and exact setup steps for any missing API or
    Firebase credentials.

**Priority:** a complete, smooth and believable student marketplace demo
is more important than adding many unfinished features.

------------------------------------------------------------------------

## 20. Official setup references

-   [Google AI Studio --- Build
    apps](https://ai.google.dev/gemini-api/docs/aistudio-build-mode)
-   [Gemini API --- Get
    started](https://ai.google.dev/gemini-api/docs/get-started)
-   [Firebase Authentication](https://firebase.google.com/docs/auth)
-   [Firestore Security
    Rules](https://firebase.google.com/docs/firestore/security/get-started)
-   [Firebase Security Rules and
    Authentication](https://firebase.google.com/docs/rules/rules-and-auth)

These references are for implementation. Review current pricing, quotas
and service terms in the relevant Google consoles before a public
launch.


## Product Value Predictor — developer acceptance checklist

- [ ] Add a reusable price-estimation utility (for example,
  `src/lib/priceEstimator.ts` or the equivalent for the chosen stack).
- [ ] Keep age and condition multipliers in one editable configuration
  object; do not duplicate pricing logic across components.
- [ ] Accept category, product name, original price, age, condition and
  relevant category-specific details.
- [ ] Return estimated fair price, suggested minimum and maximum, optional
  quick-sale price, confidence label and a plain-language explanation.
- [ ] Round displayed prices to sensible whole-rupee values.
- [ ] Validate missing, zero, negative and malformed prices and missing age
  or condition.
- [ ] Avoid double-counting damage already represented by the condition.
- [ ] Use the same estimator in listing creation and listing details.
- [ ] Save estimate inputs, method/version and estimate separately from the
  seller's final asking price.
- [ ] Include loading, validation and error states, plus **Estimate Price**
  and **Use this price** controls.
- [ ] Let sellers manually set any permitted asking price regardless of
  the suggestion.
- [ ] Show the estimate disclaimer and make clear it is not live market
  data in the prototype.
- [ ] Add tests for every age band and condition, invalid/missing inputs,
  and damaged-book cases.
- [ ] Do not claim that the predictor learns from sales until a real
  transaction dataset and learning method have actually been implemented.
