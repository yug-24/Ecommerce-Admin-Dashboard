# E-Commerce Admin Dashboard - Backend API

Express.js + MongoDB backend for the E-Commerce Admin Dashboard application.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
# Edit .env with your MongoDB URI

# 3. Start server
npm run dev              # Development with hot reload
npm run start            # Production

# Server will run on http://localhost:5000
```

## Project Structure

```
server/
├── index.js              # Express app entry point
├── .env                  # Environment variables
├── package.json          # Dependencies
├── models/               # Mongoose schemas
│   ├── Product.js       # Product model
│   ├── Order.js         # Order model
│   └── AdminUser.js     # User authentication model
├── routes/               # API route handlers
│   ├── auth.js          # Authentication routes
│   ├── products.js      # Product CRUD routes
│   ├── orders.js        # Order management routes
│   └── stats.js         # Dashboard statistics route
└── middleware/
    └── auth.js          # JWT authentication middleware
```

## Environment Variables

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ecommerce_admin

# Server Configuration
PORT=5000

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production
```

## API Documentation

### Authentication

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"          // optional, defaults to "admin"
}

Response:
{
  "message": "User created successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

### Products

#### Get All Products
```
GET /api/products

Response:
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "stock": 50,
    "category": "Electronics",
    "image_url": "https://...",
    "sku": "PROD-001",
    "created_at": "2025-12-19T10:00:00.000Z",
    "updated_at": "2025-12-19T10:00:00.000Z"
  }
]
```

#### Get Product by ID
```
GET /api/products/:id

Response:
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Product Name",
  ...
}
```

#### Create Product
```
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Product Name",
  "description": "Description",
  "price": 99.99,
  "stock": 50,
  "category": "Electronics",
  "image_url": "https://...",
  "sku": "PROD-001"
}

Response: 201 Created
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Product Name",
  ...
}
```

#### Update Product
```
PUT /api/products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 149.99
  // Only include fields to update
}

Response: 200 OK
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Updated Name",
  ...
}
```

#### Delete Product
```
DELETE /api/products/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Product deleted successfully"
}
```

### Orders

#### Get All Orders
```
GET /api/orders

Response:
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "order_number": "ORD-001",
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "total_amount": 299.99,
    "status": "pending",
    "items": [
      {
        "product_id": "507f1f77bcf86cd799439012",
        "product_name": "Product",
        "quantity": 2,
        "price": 99.99
      }
    ],
    "created_at": "2025-12-19T10:00:00.000Z",
    "updated_at": "2025-12-19T10:00:00.000Z"
  }
]
```

#### Get Order by ID
```
GET /api/orders/:id

Response:
{
  "_id": "507f1f77bcf86cd799439011",
  "order_number": "ORD-001",
  ...
}
```

#### Update Order Status
```
PUT /api/orders/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "shipped"
}

Valid statuses: "pending", "processing", "shipped", "delivered", "cancelled"

Response: 200 OK
{
  "_id": "507f1f77bcf86cd799439011",
  "status": "shipped",
  ...
}
```

#### Bulk Update Order Status
```
PUT /api/orders/bulk/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "ids": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "status": "shipped"
}

Response: 200 OK
{
  "message": "Orders updated successfully"
}
```

### Statistics

#### Get Dashboard Statistics
```
GET /api/stats/dashboard

Response:
{
  "totalRevenue": 5000.00,
  "totalOrders": 25,
  "totalProducts": 150,
  "lowStockProducts": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Product",
      "stock": 5
    }
  ],
  "recentOrders": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "order_number": "ORD-001",
      ...
    }
  ],
  "salesByDay": [
    {
      "date": "Dec 13",
      "sales": 450.00
    },
    ...
  ]
}
```

## Authentication

### JWT Token Usage

Include token in request headers:
```
Authorization: Bearer <jwt_token>
```

Example:
```javascript
const response = await fetch('/api/products', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  body: JSON.stringify(productData)
});
```

### Token Expiration
- Tokens expire after 24 hours
- Expired tokens return 401 Unauthorized
- Users must re-login to get new token

## Error Responses

### 400 Bad Request
```json
{
  "error": "Email and password are required"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid token"
}
```

### 404 Not Found
```json
{
  "error": "Product not found"
}
```

### 500 Server Error
```json
{
  "error": "Error message"
}
```

## Database

### Collections

#### Products
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: String (required),
  price: Number (required, min: 0),
  stock: Number (required, min: 0),
  category: String (required),
  image_url: String (required),
  sku: String (required, unique),
  created_at: Date (auto),
  updated_at: Date (auto)
}
```

#### Orders
```javascript
{
  _id: ObjectId,
  order_number: String (required, unique),
  customer_name: String (required),
  customer_email: String (required),
  total_amount: Number (required, min: 0),
  status: String (enum: pending|processing|shipped|delivered|cancelled),
  items: [
    {
      product_id: ObjectId (ref: Product),
      product_name: String,
      quantity: Number,
      price: Number
    }
  ],
  created_at: Date (auto),
  updated_at: Date (auto)
}
```

#### Admin Users
```javascript
{
  _id: ObjectId,
  email: String (required, unique, lowercase),
  password: String (required, hashed),
  role: String (enum: admin|manager, default: admin),
  created_at: Date (auto),
  updated_at: Date (auto)
}
```

## Development

### Prerequisites
- Node.js 18+
- MongoDB 5.0+

### Installation
```bash
npm install
```

### Running Development Server
```bash
npm run dev
```

Server will auto-reload on file changes (nodemon)

### Running Production Server
```bash
npm run start
```

## Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify database name and credentials

### Port Already in Use
- Change `PORT` in `.env`
- Or kill process using port 5000

### Token Validation Failed
- Verify JWT_SECRET is set in `.env`
- Check token hasn't expired
- Ensure Authorization header format is correct

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Generate strong `JWT_SECRET`
3. Use MongoDB Atlas for cloud database
4. Configure `MONGODB_URI` with connection string

### Build for Production
```bash
# No build step required for backend
npm run start
```

### Server Options
- Heroku
- DigitalOcean
- AWS EC2
- Railway
- Render
- Fly.io

## Security

- Passwords hashed with bcryptjs (10 salt rounds)
- JWT tokens signed with SECRET
- CORS enabled for frontend
- Input validation on all endpoints
- Protected routes require authentication
- Environment variables for sensitive data

## License

MIT

## Support

For issues or questions, refer to:
- `../ARCHITECTURE.md` - System design
- `../MONGODB_SETUP.md` - Setup guide
- `../TESTING_GUIDE.md` - Testing procedures
