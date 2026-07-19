# SkillSphere - Full-Stack Freelance Platform

SkillSphere is a role-based freelance platform connecting clients and freelancers. It features milestone management, real-time messaging, secure payments/escrow ledger logs, and media attachment uploads.

---

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, CSS, Lucide icons, Socket.io-client.
- **Backend**: Node.js, Express.js, Socket.io (WebSockets).
- **Database**: MongoDB Atlas (Mongoose ODM).
- **File Uploads**: Cloudinary integration.

---

## ⚙️ Prerequisites
Ensure you have **Node.js** (v16+) and **npm** installed on your machine.

---

## 🚀 Step 1: Environment Variables Setup
Create or update the configuration file at `backend/.env` with the following variables:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.r7aunyy.mongodb.net/skillsphere?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret_key_here

# Cloudinary Integration (for mockups and project uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## 🌱 Step 2: Seed the Database
Reset and populate the MongoDB database collections with default users, projects, logs, transaction records, disputes, and mock chat messages by running:
```bash
# From workspace root
node backend/seed.js
```
*Expected output: `Database Seeding Successful!`*

---

## 🖥️ Step 3: Run the Application

Start both the backend server and frontend client in separate terminal windows.

### A. Run Backend Server
```bash
cd backend
npm install
npm run dev
```
*(Runs on [http://localhost:5000](http://localhost:5000))*

### B. Run Frontend Client
```bash
# In another terminal from root directory
npm install
npm run dev
```
*(Runs on [http://localhost:5173](http://localhost:5173))*

---

## ✅ Step 4: Verification Walkthrough

### 1. Fast Account Login
- Go to the login screen (`/auth/login`).
- Click any account avatar in the **Quick Login Accounts** panel at the bottom to instantly authenticate without typing credentials.
- **Preseeded Users**:
  - Freelancer: `alex.mercer@skillsphere.com`
  - Client: `sarah.jenkins@techcorp.com`
  - Password for all: `password123`

### 2. Verify Milestone Progress & Delivery
- **Freelancer Submission**: Log in as *Alex Mercer*, open an active project, select a pending milestone, write a description, select a local zip file, and click **Submit**.
- **Client Approval**: Log in as *Sarah Jenkins*, navigate to the same project or **Payments & Escrow** page, review the submission, and click **Approve & Release Funds**.
- Check **Recent Transactions** or **Notifications** to confirm the ledger records updated correctly.

### 3. Verify Real-time Chat
- Open the project chat view as *Alex Mercer*.
- Open an incognito browser window, log in as *Sarah Jenkins*, and open the same chat room.
- Send messages in either window to verify they sync instantly in real-time.
