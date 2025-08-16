# Krishna Janmashtami Sweets & Snacks — Ordering Site (Render + MongoDB)
Payments: **UPI QR** or **Pay on Delivery**. Admin updates status → customer gets **email/SMS** when **READY**.

## Deploy Steps
1) **MongoDB Atlas (Free)**
- Create account → New Free cluster
- Get Node.js connection string (looks like: mongodb+srv://USER:PASS@CLUSTER/DB?retryWrites=true&w=majority&appName=Cluster0)
- Allow access from anywhere

2) **GitHub**
- Create a repo (e.g., `krishna-janmashtami-site`) and upload these files

3) **Render**
- New → Web Service → Connect the repo
- Build Command: `npm install`
- Start Command: `npm start`
- Add Environment Variables (same as `.env.example`), especially `MONGO_URL` and `UPI_ID`
- Deploy

4) **Seed Menu (optional)**
- Run locally: `npm run seed` (with `MONGO_URL` set), or run a one-off job on Render shell

## URLs
- `/` menu, `/checkout.html` checkout, `/order.html?id=<id>` tracking, `/admin.html` admin
Default admin login: `admin / changeme` (change in env)
