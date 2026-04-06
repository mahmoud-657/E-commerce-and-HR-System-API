# Backend API

## Project Description

Node.js/Express REST API for an e-commerce workflow (authentication, catalog, cart, checkout) plus an HR add-on covering staff management, attendance, deductions, and salary calculation. MongoDB is accessed with Mongoose; JWT secures protected routes; Joi validates input; Multer stores uploaded images; Nodemailer sends verification and reset emails; Socket.IO lets admins broadcast offers/announcements in real time.

## Features

- JWT auth with email verification, resend, password reset, and roles (`user`, `admin`, `staff`).
- User profile view/update/delete with optional avatar upload.
- Catalog: categories & subcategories (admin), products with up to 5 images; stock updates can auto-hide products when zero.
- Cart per user with stock checks; add/update/remove/clear.
- Orders: checkout from cart (COD), user order history/detail, admin order list and status updates.
- HR: create/manage staff, staff self check-in/out (late and short-hours deductions), admin manual deductions, monthly salary calculation, payment marking, and adjustments.
- Socket.IO: JWT-authenticated connections where admins push offers/announcements to all clients.
- Email delivery via Gmail for verification and password reset links.

## Tech Stack

- Node.js (ES modules), Express 5
- MongoDB, Mongoose
- JWT (`jsonwebtoken`), bcrypt
- Joi validation
- Multer (disk storage)
- Nodemailer (Gmail service)
- Socket.IO
- dotenv

## Folder Structure

```
src/
  main.js
  app.controller.js
  database/
    connection.js
    model/
      user.model.js
      category.model.js
      subcategory.model.js
      product.model.js
      cart.model.js
      order.model.js
      staff.model.js
      attendance.model.js
      deduction.model.js
      message.model.js
      salary.model.js
  middleware/
    auth.js
    multer.js
  common/email/sendEmail.js
  utils/validation.js
  socket/socket.controller.js
  modules/
    auth/
    users/
    categories/
    subcategories/
    products/
    carts/
    orders/
    staff/
    attendance/
    salary/
    deduction/
uploads/              (runtime upload target, gitignored)
```

## Installation

1. Install dependencies: `npm install`
2. Create your env file: `cp .env.example .env`
3. Fill required values (see Environment Variables).
4. Start MongoDB and set `MONGODB_URI` accordingly.
5. Run the server in watch mode: `npm start`

## Environment Variables

- `PORT` - server port (default 3000)
- `NODE_ENV` - environment label
- `MONGODB_URI` - MongoDB connection string (required)
- `JWT_SECRET` - JWT signing secret (required)
- `JWT_EXPIRE` - token TTL (default `24h`)
- `BASE_URL` - used in email links (e.g., `http://localhost:3000`)
- `SMTP_HOST` - SMTP host (example: `smtp.gmail.com`)
- `SMTP_PORT` - SMTP port (example: `587`)
- `SMTP_USER` - SMTP username (Gmail address)
- `SMTP_PASS` - SMTP password or app password
- `SMTP_FROM` - sender address shown in emails
- `MAX_FILE_SIZE` - upload limit in bytes (example: `5242880`)

## Running

- Dev: `npm start` (runs `node --watch src/main.js`)
- HTTP APIs mount under `/api/v1`; Socket.IO shares the same server with CORS origin `*`.

## Base URL

All endpoints are prefixed with:

`/api/v1`

## Authentication & Roles

- Obtain JWT via `POST /api/v1/auth/login` after verifying email.
- Send as `Authorization: Bearer <token>`.
- Role gates:
  - `admin`: catalog/product management, order admin routes, staff/deductions/salary.
  - `staff`: attendance check-in/out.
  - `user` (default): shopping features.

## API Overview (selected)

Base path: `/api/v1`

**Auth**

- `POST /auth/signup` - password must include >=8 chars, 1 uppercase, 1 number; sends verification email.
- `POST /auth/login`
- `POST /auth/verify-email/:token`
- `POST /auth/resend-verification`
- `POST /auth/forgot-password`
- `POST /auth/reset-password/:token`

**Users (auth)**

- `GET /users/profile`
- `PUT /users/profile` - update name/phone/avatar URL
- `DELETE /users/profile`
- `POST /users/upload-avatar` - form-data `avatar` image

**Categories (admin)**

- `POST /categories`
- `PUT /categories/:id`
- `DELETE /categories/:id`
- `GET /categories`
- `GET /categories/:categoryId/subcategories` - public list by category

**Subcategories**

- `POST /subcategories` (admin)
- `PUT /subcategories/:id` (admin)
- `DELETE /subcategories/:id` (admin)
- `GET /subcategories/:id`

**Products**

- Admin: `POST /admin/products` (form-data `images[]` up to 5), `PUT /admin/products/:id`, `DELETE /admin/products/:id`, `PATCH /admin/products/:id/stock`
- Public: `GET /products` (query: `page`, `limit`, `minPrice`, `maxPrice`, `sort=price_asc|price_desc|name|createdAt`), `GET /products/:id`, `GET /products/category/:categoryId`, `GET /products/subcategory/:subcategoryId`

**Cart (auth user)**

- `POST /cart` - add item (`productId`, `quantity`) with stock check
- `GET /cart`
- `PUT /cart/:productId` - update quantity
- `DELETE /cart/:productId`
- `DELETE /cart` - clear cart

**Orders**

- User: `POST /orders/checkout` (uses current cart, `paymentMethod` supports `cod`, requires `shippingAddress`), `GET /orders`, `GET /orders/:id`
- Admin: `GET /admin/orders`, `PATCH /admin/orders/:id/status` (`pending|processing|shipped|delivered|cancelled`)

**Staff (HR, admin)**

- `POST /admin/staff` - promote an existing user to staff (sets `role` to `staff`)
- `GET /admin/staff`
- `GET /admin/staff/:id`
- `PUT /admin/staff/:id`
- `DELETE /admin/staff/:id` (soft delete, deactivates)

**Attendance (staff)**

- `POST /staff/checkin` - once per day; marks late if after 09:00
- `POST /staff/checkout` - records hours; if <8 hours, proportional deduction applied

**Salary & Deductions (admin)**

- Deductions: `POST /admin/staff/:id/deductions`, `GET /admin/staff/:id/deductions`, `PUT /admin/staff/:id/deductions/:deductionId`, `DELETE /admin/staff/:id/deductions/:deductionId`
- Salary: `GET /admin/staff/:id/salary/:month` - calculates for month prefix (e.g., `2026-04`), combining attendance late/absent/short-hour deductions, manual deductions, and adjustments
- `POST /admin/staff/:id/salary/:month/pay` - mark as paid
- `PUT /admin/staff/:id/salary/:month/adjust` - add positive/negative adjustment

## File Uploads

- Multer disk storage to `uploads/` with filenames `<timestamp>-<originalname>`
- Allowed: jpg, jpeg, png, webp; max size 5 MB
- Used by:
  - `POST /users/upload-avatar` (single `avatar`)
  - Product create/update routes (`images` array, max 5)

## Socket.IO

- Same server; CORS `*`
- Client sends `authenticate` with JWT; server sets `socket.user` on success
- Admin-only `admin:send-offer` `{ type, title, message, discountCode, expiresAt }` persists `messageModel` and broadcasts `user:receive-offer` to all clients
- Emits status events: `authenticated`, `unauthorized`, `forbidden`, `socket-error`

## HR Module Notes

- Staff records link to `User` and store department, daily salary, active/deleted flags, and monthly payroll reports.
- Attendance drives salary: late adds 10% daily deduction; missing checkout counts toward absent/short-hour deductions; manual deductions and adjustments are included.
- Salary payment and adjustments are tracked per month with timestamps.

## Postman Collection

A ready-to-use Postman collection is included in:

`docs/0.final.postman_collection.json`

It contains requests for:

- Authentication
- Users
- Categories
- Subcategories
- Products
- Cart
- Orders
- Staff
- Attendance
- Salary
- Deductions
- Socket events

## Author

Mahmoud Mostafa  
NTI Backend Final Project
