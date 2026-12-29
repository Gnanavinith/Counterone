/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check
 *     description: Returns API status, database connectivity, and application version.
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *
 * /auth/register:
 *   post:
 *     tags: [Authentication]
 *     summary: Register a new business and owner account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Business and owner registered successfully
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Authenticated successfully; returns accessToken and refreshToken
 *       401:
 *         description: Invalid credentials
 *
 * /auth/refresh:
 *   post:
 *     tags: [Authentication]
 *     summary: Rotate refresh token and issue a new access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: New token pair issued
 *       401:
 *         description: Invalid or expired refresh token
 *
 * /auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Logout and revoke current session
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *
 * /auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Get current authenticated user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *       401:
 *         description: Unauthorized
 *
 * /auth/forgot-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Request password reset email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Reset link sent if account exists
 *
 * /auth/reset-password:
 *   post:
 *     tags: [Authentication]
 *     summary: Reset password using token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password reset successful
 *
 * /businesses/current:
 *   get:
 *     tags: [Businesses]
 *     summary: Get current tenant business profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business profile
 *   patch:
 *     tags: [Businesses]
 *     summary: Update current tenant business profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business updated
 *
 * /branches:
 *   get:
 *     tags: [Branches]
 *     summary: List all branches for the current business
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of branches
 *   post:
 *     tags: [Branches]
 *     summary: Create a new branch
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Branch created
 *
 * /employees:
 *   get:
 *     tags: [Employees]
 *     summary: List employees
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Employee list
 *   post:
 *     tags: [Employees]
 *     summary: Create employee account
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Employee created
 *
 * /products:
 *   get:
 *     tags: [Products]
 *     summary: List garment products and variants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Paginated product list
 *   post:
 *     tags: [Products]
 *     summary: Create a product with size/colour variants
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product created
 *
 * /products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product details by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details
 *   patch:
 *     tags: [Products]
 *     summary: Update product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product updated
 *   delete:
 *     tags: [Products]
 *     summary: Archive/delete product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted
 *
 * /inventory:
 *   get:
 *     tags: [Inventory]
 *     summary: List branch inventory levels
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inventory list
 *
 * /inventory/adjust:
 *   post:
 *     tags: [Inventory]
 *     summary: Adjust variant stock and record StockMovement
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stock adjusted
 *
 * /inventory/transfer:
 *   post:
 *     tags: [Inventory]
 *     summary: Transfer stock between branches
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stock transferred
 *
 * /customers:
 *   get:
 *     tags: [Customers]
 *     summary: List customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer list
 *   post:
 *     tags: [Customers]
 *     summary: Create customer
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Customer created
 *
 * /suppliers:
 *   get:
 *     tags: [Suppliers]
 *     summary: List suppliers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Supplier list
 *   post:
 *     tags: [Suppliers]
 *     summary: Create supplier
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Supplier created
 *
 * /purchases:
 *   get:
 *     tags: [Purchases]
 *     summary: List purchase orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Purchase list
 *   post:
 *     tags: [Purchases]
 *     summary: Create purchase order and inward stock
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Purchase recorded
 *
 * /invoices:
 *   get:
 *     tags: [Invoices]
 *     summary: List invoices
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Invoice list
 *   post:
 *     tags: [Invoices]
 *     summary: Create POS invoice (server-validated GST & integer-paise totals)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Invoice'
 *     responses:
 *       201:
 *         description: Invoice created
 *
 * /invoices/{id}:
 *   get:
 *     tags: [Invoices]
 *     summary: Get invoice details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invoice details
 *
 * /payments:
 *   get:
 *     tags: [Payments]
 *     summary: List payments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment list
 *   post:
 *     tags: [Payments]
 *     summary: Record payment against an invoice
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Payment recorded
 *
 * /returns:
 *   get:
 *     tags: [Returns]
 *     summary: List sales returns and exchanges
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns list
 *   post:
 *     tags: [Returns]
 *     summary: Create sales return or size/colour exchange
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Return processed
 *
 * /expenses:
 *   get:
 *     tags: [Expenses]
 *     summary: List expenses
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Expense list
 *   post:
 *     tags: [Expenses]
 *     summary: Record expense
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Expense created
 *
 * /offers:
 *   get:
 *     tags: [Offers]
 *     summary: List offers and discount rules
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Offer list
 *   post:
 *     tags: [Offers]
 *     summary: Create offer
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Offer created
 *
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: List notifications
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification list
 *
 * /reports/dashboard:
 *   get:
 *     tags: [Reports]
 *     summary: Get dashboard KPIs and charts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard analytics
 *
 * /accounting/gst-summary:
 *   get:
 *     tags: [Accounting]
 *     summary: Get CGST/SGST/IGST summary
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: GST summary
 *
 * /uploads/signature:
 *   post:
 *     tags: [Uploads]
 *     summary: Generate signed Cloudinary upload signature
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Signed upload parameters
 *
 * /settings:
 *   get:
 *     tags: [Settings]
 *     summary: Get business settings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business settings
 *   patch:
 *     tags: [Settings]
 *     summary: Update business settings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Settings updated
 *
 * /sync/push:
 *   post:
 *     tags: [Mobile Sync]
 *     summary: Push offline SQLite outbox operations idempotently
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sync push results
 *
 * /sync/pull:
 *   get:
 *     tags: [Mobile Sync]
 *     summary: Pull delta updates since last sync timestamp
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Delta payload
 */
