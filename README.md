# Technotarang PS2: Decentralized AI Freelance Escrow

Technotarang PS2 is a state-of-the-art decentralized freelance platform that combines **Blockchain Escrow** with **AI-Driven Arbitration**. It ensures secure payments through smart contracts and uses GPT-4o to verify work quality and resolve disputes autonomously.

---

## 🏗 Project Architecture

- **`/frontend`**: React + Vite + Tailwind CSS + Redux Toolkit. Handles user interactions and wallet connections.
- **`/backend`**: NestJS + MongoDB + OpenAI. Manages business logic, AI reviews, and user data.
- **`/contracts`**: Solidity + Hardhat. Contains the core Escrow smart contract.

---

## 🚀 Quick Start Guide

Follow these steps to get the entire platform running locally.

### 1. Prerequisites
- **Node.js** (v18 or later)
- **MongoDB** (Local instance or Atlas URI)
- **Metamask** or any EIP-1193 compatible wallet
- **OpenAI API Key** (for AI features)
- **Clerk Account** (for authentication)

---

### 2. Smart Contracts Setup
Navigate to the `contracts` directory to compile and deploy the escrow contract.

```bash
cd contracts
npm install
# Compile contracts
npm run compile
# Deploy to local or testnet (e.g., Polygon Amoy)
# Update .env with your PRIVATE_KEY and RPC URL first
npm run deploy
```
*Note: After deployment, copy the contract address to the backend and frontend `.env` files.*

---

### 3. Backend Setup
Navigate to the `backend` directory.

```bash
cd backend
npm install
```

**Environment Variables:**
Create a `.env` file in the `backend` directory based on `.env.example`:
- `MONGODB_URI`: Your MongoDB connection string.
- `OPENAI_API_KEY`: Your OpenAI key for AI arbitration.
- `JWT_SECRET`: A secret string for session management.
- `CLERK_SECRET_KEY` & `CLERK_PUBLISHABLE_KEY`: From your Clerk dashboard.

**Run Backend:**
```bash
# Development mode
npm run start:dev
```
The backend will be available at `http://localhost:3000`. You can access the Swagger API documentation at `http://localhost:3000/api`.

**Seed Data (Optional):**
To populate the database with mock projects and users, visit:
`http://localhost:3000/api/seed/run` in your browser.

---

### 4. Frontend Setup
Navigate to the `frontend` directory.

```bash
cd frontend
npm install
```

**Environment Variables:**
Create a `.env` file in the `frontend` directory based on `.env.example`:
- `VITE_CLERK_PUBLISHABLE_KEY`: From your Clerk dashboard.
- `VITE_WALLETCONNECT_PROJECT_ID`: From WalletConnect Cloud.
- `VITE_API_URL`: Set to `http://localhost:3000/api`.

**Run Frontend:**
```bash
npm run dev
```
The frontend will be available at `http://localhost:5173`.

---

## 🛠 Key Commands Summary

| Component | Command | Description |
| :--- | :--- | :--- |
| **Contracts** | `npm run compile` | Compiles Solidity contracts |
| **Contracts** | `npm run deploy` | Deploys contracts to the network |
| **Backend** | `npm run start:dev` | Starts NestJS server in watch mode |
| **Backend** | `npm run build` | Builds the production bundle |
| **Frontend** | `npm run dev` | Starts Vite development server |
| **Frontend** | `npm run build` | Builds for production |

---

## 🔄 Core Workflow for Testing

1. **Deploy Contract**: Ensure the Escrow contract is deployed and address is updated in `.env` files.
2. **Start Backend**: Ensure MongoDB is running and `.env` is configured.
3. **Seed Data**: Run the seed endpoint to get initial data.
4. **Connect Wallet**: Open the frontend and connect your Metamask.
5. **Post/Bid**: Post a project as a Client or bid as a Freelancer.
6. **Milestone Review**: Use the dashboard to submit work; the AI will automatically trigger a review process.
7. **Dispute**: If a dispute is raised, the AI Arbitrator will analyze chat logs and proof to suggest a resolution.
