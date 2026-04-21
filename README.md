# AI Banking Guardian 🛡️

An intelligent banking platform with AI-powered fraud detection, cheque scanning, and blockchain-verified beneficiary management.

## Features

- 🤖 **AI Fraud Detection** - Real-time transaction risk scoring using Google Gemini
- 📸 **Cheque OCR** - Intelligent cheque scanning and verification
- ⛓️ **Blockchain Trust** - Ethereum-based beneficiary registry
- 🌍 **International Transfers** - AI-assisted cross-border payments
- 📊 **Smart Insights** - Spending analytics and overdraft prediction
- 🔒 **Multi-layer Security** - Location, behavioral, and network analysis

## Tech Stack

**Frontend:**
- React 19 + Vite
- Tailwind CSS
- React Router
- Framer Motion
- Chart.js

**Backend:**
- Node.js + Express
- Firebase Admin SDK
- Google Gemini AI
- Ethers.js (Ethereum)
- Vercel Serverless Functions

## Quick Start

### Local Development

1. **Clone and Install**
```bash
git clone <your-repo>
cd banking-guardian
npm install
cd Frontend && npm install
cd ../functions && npm install
```

2. **Environment Setup**

Create `functions/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key
ALCHEMY_API_KEY=your_alchemy_key
PRIVATE_KEY=your_ethereum_private_key
```

3. **Run Development Servers**
```bash
# Terminal 1 - Backend
npm run backend

# Terminal 2 - Frontend
npm run frontend
```

Frontend: http://localhost:5173
Backend: http://localhost:5001

## Deployment to Vercel

See [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md) for detailed instructions.

**Quick Deploy:**
1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

## API Endpoints

- `POST /api/ingestTransaction` - Process transaction with fraud detection
- `POST /api/scanCheque` - OCR cheque scanning
- `POST /api/approveBeneficiary` - Verify and register beneficiary
- `POST /api/processPayment` - Execute payment
- `POST /api/chatTransfer` - AI chat for international transfers
- `GET /api/getTransactionHistory` - Fetch transaction history
- `GET /api/getUserProfile` - Get user profile
- `GET /api/getAlerts` - Fetch security alerts
- `GET /api/getBeneficiaries` - List approved beneficiaries
- `GET /api/health` - Health check

## Project Structure

```
├── Frontend/              # React application
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Route pages
│   │   ├── hooks/        # Custom hooks
│   │   └── services/     # API services
│   └── public/
├── functions/            # Backend
│   ├── api/             # Vercel serverless functions
│   ├── utils/           # Business logic
│   │   ├── gemini.js    # AI integration
│   │   ├── blockchain.js # Ethereum integration
│   │   └── transfer.js   # FX utilities
│   └── server.js        # Local dev server
└── contracts/           # Smart contracts
```

## Environment Variables

### Required
- `GEMINI_API_KEY` - Google Gemini API key

### Optional
- `FIREBASE_SERVICE_ACCOUNT` - Firebase credentials (JSON string)
- `ALCHEMY_API_KEY` - Alchemy API for Ethereum
- `PRIVATE_KEY` - Ethereum wallet private key

## Features in Detail

### Fraud Detection
Multi-layer AI analysis:
- Location anomaly detection
- Behavioral pattern matching
- Network signal analysis
- Real-time risk scoring (0-100)

### Cheque Scanning
Extracts:
- Amount
- Account number
- IFSC code
- Bank name
- Signature verification
- MICR band

### Blockchain Registry
- Immutable beneficiary records
- Trust score verification
- Ethereum Sepolia testnet
- Etherscan integration

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
