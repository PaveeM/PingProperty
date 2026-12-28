# How PingProperty Works

**PingProperty** is a property listing website that lets visitors browse and filter homes for sale or rent—while allowing the team to update listings anytime directly from a **Google Sheet**, with no coding required.

---

## 1. The Big Picture

The system is made of three simple parts working together:

```mermaid
flowchart LR
    Team["Property Team"] -- "1. Edits listings" --> Sheet[("Google Sheets (Property List)")]
    Sheet -- "2. Sends latest data" --> Bridge["Google Apps Script (Data Bridge)"]
    Bridge -- "3. Live listings" --> Site["PingProperty Website (Vercel)"]
    Visitor["Website Visitor"] -- "Browses & filters homes" --> Site
```

* **The Website (Vercel):** The storefront visitors open on their phone or computer.
* **The Spreadsheet (Google Sheets):** Where property details—titles, prices, locations, descriptions, and photo links—are stored.
* **The Data Bridge (Google Apps Script):** A lightweight connector that reads the spreadsheet and shares the latest listings with the website automatically.

---

## 2. Visitor Experience

```mermaid
flowchart LR
    Step1["1. Visit Website (Home & About)"] --> Step2["2. Browse & Filter Listings"]
    Step2 --> Step3["3. View Property Details & Photos"]
```

1. **Instant Filtering:** When a visitor opens the Property Listing page, the site loads the available listings once. Changing filters (price range, bedrooms, property type, or for sale/rent) updates the results immediately with no waiting.
2. **Smooth Detail View:** Clicking **View Details** carries that property's information straight to the detail page so it opens right away. If someone opens a shared link directly, the page automatically looks up that property from the spreadsheet.
3. **Bilingual & Multi-Photo Ready:** Property descriptions written in Thai and English are automatically separated into clean paragraphs, and every photo link added to a row appears in the interactive photo slider.

---

## 3. How the Team Updates Listings

Managing the website requires **zero technical steps**:

1. Open the **Google Sheet** containing the property list.
2. Add a new row or edit an existing one (Title, Sale/Rent, Type, Location, Price, Bedrooms, Bathrooms, Area, Description, and Image URLs).
3. Save—the website displays the updated listing on the next page refresh.

---

## 4. Pages in the Website

| Page | Purpose |
| :--- | :--- |
| **Home** (`index.html`) | Welcome banner, brief introduction, and contact information. |
| **About Us** (`about.html`) | Company story, team overview, and mission. |
| **Property Listing** (`property.html`) | Searchable list of properties with instant filter dropdowns. |
| **Property Detail** (`property-detail.html`) | Full breakdown of a single property with a photo gallery slider. |

---

## 5. Why It Was Built This Way

* **Zero Monthly Hosting Cost:** Runs on free static hosting (Vercel) and Google Sheets—no paid servers or databases needed.
* **Easy to Manage:** Anyone who can use a spreadsheet can add, edit, or remove listings in seconds.
* **Fast & Lightweight:** Built with plain web standards so pages load quickly on both desktop and mobile devices.
* **Automatic Publishing:** Whenever code updates are saved on GitHub, Vercel automatically publishes the updated website.

---

## 6. Future Improvements

As the business grows, the site can be upgraded in stages:
* **Stronger Security:** Add extra safeguards to protect visitors against malformed data and lock down browser security rules.
* **Faster Loading Under Heavy Traffic:** Add a caching layer between the website and Google Sheets so popular listings load faster and avoid spreadsheet request limits.
* **Better Search Engine Visibility (SEO):** Pre-generate individual property pages so each listing shows rich previews when shared on social media or searched on Google.
* **Built-in Image Hosting:** Store property photos in dedicated cloud storage for faster loading and automatic resizing.
