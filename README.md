# CraftConnect AI – NOVATRIX starter prototype

A responsive website starter inspired by the layout direction of the supplied CraftLoom HTML, redesigned around the NECPS26090 problem statement.

## What works in this starter

- Responsive landing page and sample marketplace
- Search and category filters
- Product image preview and file validation
- Browser speech-to-text input where supported
- FastAPI image upload endpoint
- Gemini image-to-catalog generation (title, category, description, tags, indicative INR price)
- Editable AI draft and browser-local draft saving

## Important prototype limitations

- Sample marketplace products are demonstration data, not real artisan listings.
- Drafts are saved only in the current browser using localStorage.
- There is no real login, cloud database, order processing, payment, retailer account or admin verification yet.
- AI price suggestions are estimates. An artisan must review and set the final price.
- Browser speech recognition support varies by browser and device.
- This web prototype is not yet the Flutter mobile application.

## Folder structure

```text
craftconnect_ai_starter/
  frontend/
    index.html
    styles.css
    app.js
  backend/
    main.py
    requirements.txt
    .env.example
  .gitignore
  README.md
```

## Step 1 – Open the project in VS Code

1. Extract the ZIP.
2. Open the extracted `craftconnect_ai_starter` folder in VS Code.
3. Keep the `frontend` and `backend` folders as they are.

## Step 2 – Start the Python backend (Windows)

Open a VS Code terminal:

```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
py -m pip install -r requirements.txt
```

Create a copy of `.env.example` named `.env`. Add your own Gemini API key to that file. Do not paste the key into `main.py`, `app.js`, HTML, screenshots or GitHub.

Start FastAPI:

```powershell
uvicorn main:app --reload --port 8000
```

Check these addresses in your browser:

- http://127.0.0.1:8000/health
- http://127.0.0.1:8000/docs

The health response should show `status: ok` and `ai_configured: true`.

## Step 3 – Start the frontend

Keep the backend terminal running.

Open a second VS Code terminal from the project root:

```powershell
cd frontend
py -m http.server 5500
```

Open:

http://127.0.0.1:5500

Do not open `index.html` by double-clicking it; use the local server so browser requests can reach FastAPI.

## Step 4 – Test AI cataloging

1. Scroll to Artisan Studio.
2. Select a clear photo of one handmade product.
3. Choose Tamil or English.
4. Optionally type or speak product details.
5. Click **Generate smart catalog**.
6. Wait for the result.
7. Check and correct every field, especially materials and price.
8. Click **Save draft**. This starter saves the draft only in the current browser.

If it fails, check that both servers are running and that `/health` reports `ai_configured: true`. Read the backend terminal for the actual error. Never share the API key when asking for help.

## Step 5 – Recommended development order

### Phase A – Working website
- Replace sample products with verified sample artisan products.
- Add separate customer, artisan and admin screens.
- Add responsive mobile navigation and accessibility checks.

### Phase B – Real accounts and data
- Set up Firebase Authentication.
- Create Firestore collections: `users`, `artisans`, `products`, `orders`, `enquiries`.
- Create Firebase Storage folders for product images.
- Replace localStorage draft saving with an authenticated FastAPI endpoint and Firestore write.
- Add role-based authorization on the backend. Never trust a role supplied only by the browser.

### Phase C – AI features
- Keep image catalog generation on the backend.
- Add multilingual rewrite/translation with artisan review.
- Add speech-to-text and optional text-to-speech.
- Add pricing assistance using artisan-entered material cost, labour time, packaging, delivery and comparable sales data. Display a range and explain assumptions instead of presenting a guaranteed price.
- Let artisans approve or edit every AI-generated field before publishing.

### Phase D – Marketplace linkage
- Add product publishing and search.
- Add customer enquiries and direct artisan contact.
- Add retailer/wholesaler bulk enquiry forms.
- Add order status workflow and notifications.
- Integrate a payment provider only after the order and seller workflows are tested.

### Phase E – Flutter mobile app
- Build Flutter screens for login, artisan home, camera upload, AI review, product catalog, enquiries and orders.
- Reuse the same FastAPI endpoints.
- Test on Android phones with different screen sizes and slower internet connections.

## Suggested Firestore data model

- `users/{uid}`: displayName, role, phone, preferredLanguage, createdAt
- `artisans/{uid}`: craftType, region, story, verificationStatus
- `products/{productId}`: artisanId, title, description, category, tags, imageUrl, priceINR, stock, status, createdAt
- `enquiries/{enquiryId}`: customerId, artisanId, productId, message, quantity, status, createdAt
- `orders/{orderId}`: customerId, artisanId, items, totalINR, orderStatus, createdAt

## Suggested demo flow for judges

1. Explain the artisan's problem.
2. Open the marketplace and search a craft.
3. Switch to Artisan Studio.
4. Upload a product photo.
5. Generate the AI catalog in Tamil.
6. Edit and save the draft.
7. Explain how the saved listing will be published to customers, retailers and wholesalers after Firebase integration.
8. Show the planned Flutter screens and architecture.

Be transparent about which parts are live, simulated sample data, and planned integrations.
