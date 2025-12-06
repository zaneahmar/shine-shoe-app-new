# Shine Shoe App - Frontend API Integration Guide

This document provides instructions for setting up and testing the frontend-backend API integration.

## Prerequisites

- Node.js and npm installed
- PostgreSQL running with `shine_shoe_db` database
- Backend server running on `http://localhost:5000`

## Frontend Setup

### 1. Install Dependencies (if not already done)
```bash
npm install
```

### 2. Configure Environment Variables

The frontend already has a `.env` file configured:
```
REACT_APP_API_URL=http://localhost:5000/api
```

If you need to change the backend URL, update this value.

### 3. Start the Frontend Development Server
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Backend Setup

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Set up Environment Variables

Create a `.env` file in the `backend` directory:
```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL credentials:
```
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shine_shoe_db
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### 3. Create PostgreSQL Database
```bash
createdb shine_shoe_db
```

### 4. Start the Backend Server
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

## Testing the Integration

### 1. Health Check
Open your browser and visit:
```
http://localhost:5000/api/health
```

You should see:
```json
{ "message": "Backend is running" }
```

### 2. Test Frontend Features

Navigate to `http://localhost:3000` and test the following:

#### Inventory Management
- Go to "Inventory" page
- Add a new product with:
  - Name: "Nike Air Max"
  - SKU: "NIKE001"
  - Size: "7-13"
  - Cost Price: 2500
  - Selling Price: 4999
  - Stock: 50
- Verify the product appears in the list
- Edit and delete to test CRUD operations

#### Customer Management
- Go to "Customers" page
- Add a new customer with:
  - Name: "John Doe"
  - Email: "john@example.com"
  - Phone: "9876543210"
  - Address: "123 Main St"
  - City: "Mumbai"
  - State: "Maharashtra"
- Verify the customer appears in the list

#### Check Data in PostgreSQL
```bash
psql shine_shoe_db

# View all products
SELECT * FROM products;

# View all customers
SELECT * FROM customers;

# View all orders
SELECT * FROM orders;
```

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

### Inventory
- `GET /api/inventory` - Get all inventory
- `POST /api/inventory` - Create inventory entry
- `PUT /api/inventory/:productId` - Update inventory

### Sales
- `GET /api/sales` - Get all sales
- `POST /api/sales` - Create sale

### Billing
- `GET /api/billing` - Get all billing records
- `POST /api/billing` - Create billing record

## Troubleshooting

### Backend Connection Error
If you see connection errors in the browser console:
1. Verify backend is running: `http://localhost:5000/api/health`
2. Check CORS is enabled in backend (should be by default)
3. Verify `REACT_APP_API_URL` in `.env` is correct

### Database Connection Error
If backend fails to start:
1. Verify PostgreSQL is running
2. Check credentials in `.env`
3. Verify database exists: `createdb shine_shoe_db`

### CORS Issues
If you see CORS errors:
1. Backend has CORS enabled by default
2. Make sure `CLIENT_URL` in backend `.env` is set to `http://localhost:3000`
3. Restart backend after changing `.env`

## Development Workflow

1. Start PostgreSQL (if not running)
2. Start backend: `cd backend && npm run dev`
3. In another terminal, start frontend: `npm start`
4. Both should connect automatically
5. Test features through the web UI
6. Changes to frontend code auto-reload
7. Changes to backend code auto-reload (with nodemon)

## Next Steps

Once the basic CRUD operations are working:
- Add authentication/authorization
- Implement advanced filtering and search
- Add data validation
- Create comprehensive error handling
- Add unit and integration tests
