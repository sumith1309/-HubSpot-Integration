# HubSpot Contact Manager

A modern, intuitive web application to manage, clean, and standardize your HubSpot contacts. Built with React, Vite, and Netlify Functions for seamless deployment.

![HubSpot Contact Manager](https://img.shields.io/badge/HubSpot-Contact%20Manager-ff7a59)

## Features

### 📤 CSV Upload
- Drag & drop CSV file upload
- Auto-mapping of CSV columns to HubSpot properties
- Preview data before upload
- Batch upload to HubSpot

### ✨ Clean Bot
- Automatically identifies missing fields in contacts
- Fills empty fields with consistent placeholder values
- Visual breakdown of missing data by field type
- Track all changes made

### 🪄 Standardize Bot
- Converts names to Title Case
- Formats phone numbers to standard US format (+1 (XXX) XXX-XXXX)
- Normalizes email addresses to lowercase
- Standardizes company names

### 📊 Audit Agent
- Comprehensive data quality report
- Visual comparisons (before vs after)
- Interactive charts and graphs
- Detailed breakdown of all fixes

### 🚀 Summary & Push
- Pipeline progress overview
- One-click push to HubSpot
- Batch updates for efficiency
- Confirmation before changes

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- HubSpot account with API access
- Netlify CLI (for local development with functions)

### Installation

1. **Clone or download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Netlify CLI globally** (if not already installed)
   ```bash
   npm install -g netlify-cli
   ```

4. **Run the development server**
   ```bash
   npm run netlify
   ```
   
   Or run frontend only (API calls won't work):
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:8888`

### HubSpot API Setup

1. Go to your HubSpot account
2. Navigate to **Settings** → **Integrations** → **Private Apps**
3. Click **Create a private app**
4. Give it a name (e.g., "Contact Manager")
5. Under **Scopes**, select:
   - `crm.objects.contacts.read`
   - `crm.objects.contacts.write`
6. Click **Create app**
7. Copy the **Access Token**
8. Paste the token in the application when prompted

## Deployment to Netlify

### Option 1: Deploy via Netlify CLI

```bash
# Login to Netlify
netlify login

# Initialize the site
netlify init

# Deploy
netlify deploy --prod
```

### Option 2: Deploy via GitHub

1. Push your code to a GitHub repository
2. Log in to [Netlify](https://netlify.com)
3. Click **Add new site** → **Import an existing project**
4. Connect your GitHub repository
5. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
6. Click **Deploy site**

### Option 3: Drag & Drop

1. Run the build command:
   ```bash
   npm run build
   ```
2. Go to [Netlify Drop](https://app.netlify.com/drop)
3. Drag the `dist` folder to the browser

> ⚠️ **Note:** Drag & drop deployment won't include Netlify Functions. Use CLI or GitHub deployment for full functionality.

## Project Structure

```
hubspot-contact-manager/
├── netlify/
│   └── functions/
│       └── hubspot-contacts.js  # Serverless function for HubSpot API
├── public/
│   └── hubspot-icon.svg
├── src/
│   ├── components/
│   │   ├── ApiKeySetup.jsx     # API key input screen
│   │   ├── AuditAgentTab.jsx   # Audit report with charts
│   │   ├── CleanBotTab.jsx     # Clean missing fields
│   │   ├── CSVUploadTab.jsx    # CSV file upload
│   │   ├── StandardizeBotTab.jsx # Format standardization
│   │   ├── SummaryTab.jsx      # Summary and push
│   │   └── TabNavigation.jsx   # Tab navigation
│   ├── context/
│   │   └── ContactContext.jsx  # Global state management
│   ├── App.jsx                 # Main application
│   ├── index.css               # Global styles
│   └── main.jsx               # Entry point
├── index.html
├── netlify.toml               # Netlify configuration
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Tech Stack

- **Frontend:** React 18, Vite
- **Styling:** TailwindCSS
- **Charts:** Recharts
- **Icons:** Lucide React
- **CSV Parsing:** PapaParse
- **Backend:** Netlify Functions
- **API:** HubSpot CRM API v3

## Security

- API keys are stored only in memory (browser session)
- No data is persisted to disk
- All API calls go through Netlify Functions (server-side)
- CORS headers configured for security

## Customization

### Adding More Fields

Edit `src/context/ContactContext.jsx` to add more HubSpot properties to the cleaning and standardization logic.

### Changing Standardization Rules

Modify the `standardizeContacts` function in `ContactContext.jsx` to adjust formatting rules.

### Styling

The application uses TailwindCSS with custom HubSpot-inspired colors defined in `tailwind.config.js`.

## Troubleshooting

### "Invalid API key" error
- Ensure you're using a Private App access token, not a legacy API key
- Check that your token has the required scopes

### Functions not working locally
- Make sure you're running `npm run netlify` (not just `npm run dev`)
- Check that Netlify CLI is installed globally

### CORS errors
- The Netlify Functions handle CORS automatically
- If deploying elsewhere, ensure proper CORS headers are set

## License

MIT License - feel free to use and modify for your own projects.

## Support

For issues related to:
- **This application:** Open an issue in this repository
- **HubSpot API:** Visit [HubSpot Developer Documentation](https://developers.hubspot.com/)
- **Netlify Functions:** Visit [Netlify Functions Documentation](https://docs.netlify.com/functions/overview/)
