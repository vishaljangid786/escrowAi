# Project Summary: Technotarang PS2

Technotarang PS2 is a **Decentralized AI-Driven Freelance Platform** that leverages blockchain technology for secure payments and Artificial Intelligence for automated milestone verification and dispute resolution.

## 🚀 Tech Stack

### Frontend
- **Framework:** React with Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Modern, responsive UI)
- **State Management:** Redux Toolkit
- **Blockchain Interaction:** Ethers.js / Viem
- **Icons:** Lucide React

### Backend
- **Framework:** NestJS (Node.js)
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Task Scheduling:** NestJS Schedule (Cron jobs for arbitration timeouts)
- **AI Integration:** OpenAI API (GPT-4o)
- **Authentication:** JWT (JSON Web Tokens) with Passport.js

### Blockchain / Smart Contracts
- **Language:** Solidity
- **Framework:** Hardhat
- **Contracts:** 
  - `Escrow.sol`: Handles the locking and releasing of funds between clients and freelancers.

---

## 🛠 Key Features & Modules

### 1. Escrow System
The core of the platform is a smart contract-based escrow system. When a project starts, the client "funds" the project, locking the budget in an Escrow contract on the blockchain. Funds are only released when milestones are completed and approved.

### 2. AI-Driven Milestone Verification
AI assists in reviewing the work submitted by freelancers.
- **Validation:** Compares the submitted proof (links, descriptions, etc.) against the initial project requirements.
- **Feedback:** Provides a confidence score and reasoning for approval or rejection.

### 3. Automated Arbitration & Dispute Resolution
If a dispute arises between a client and a freelancer:
- **AI Arbitrator:** GPT-4o analyzes the project description, the submission, and even chat logs to suggest a resolution (Release funds, Refund client, or Split the amount).
- **Timeouts:** Automatic resolution kicks in if a client doesn't respond to a submission within a set timeframe.

### 4. Bidding & Project Management
- **Project Posting:** Clients can post detailed projects with multiple milestones.
- **Freelancer Bidding:** Freelancers can bid on projects, specifying their proposed budget and approach.
- **Dashboard:** A centralized hub for users to track their active projects, bids, and profile status.

---

## 🔄 Application Flow

1.  **Onboarding:** Users connect their crypto wallets (e.g., MetaMask) and create a profile.
2.  **Discovery:** Clients post projects; Freelancers browse and bid.
3.  **Hiring:** Client selects a bid. This triggers the deployment/initialization of an Escrow contract.
4.  **Funding:** Client deposits the project budget into the Escrow contract.
5.  **Execution:** Freelancer works on milestones and submits "Proof of Work" (links to GitHub, docs, etc.).
6.  **Verification:**
    - AI reviews the submission and provides a recommendation.
    - Client reviews and approves the milestone.
7.  **Payment:** Upon approval, the smart contract automatically releases the milestone amount to the freelancer's wallet.
8.  **Completion:** Once all milestones are finished, the project is marked as COMPLETED.

---

## 📂 Project Structure

- `/frontend`: React application containing the UI, state management, and blockchain hooks.
- `/backend`: NestJS server handling business logic, AI integrations, and database operations.
- `/contracts`: Solidity smart contracts and Hardhat configuration for blockchain deployment.

---

## 💡 Key Methods & Logic (Backend)

- `AiService.performArbitration()`: Uses GPT-4o to analyze submissions and decide on payment.
- `ProjectsService.createProject()`: Initializes a new project record and prepares for escrow funding.
- `BidsService.placeBid()`: Allows freelancers to submit proposals to project posts.
- `Escrow.sol`: Implements `deposit()`, `release()`, and `dispute()` functions on-chain.
