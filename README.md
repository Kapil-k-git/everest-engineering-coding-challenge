# 🚚 Kiki's Courier Service

A comprehensive delivery cost and time estimation system built with MERN stack for Kiki's courier service business.

## Features

### 💰 Delivery Cost Estimation
- Calculate delivery costs based on base cost, package weight, and distance
- Apply discount offers with validation criteria
- Support for multiple offer codes (OFR001, OFR002, OFR003)

### ⏰ Delivery Time Estimation
- Optimize package delivery using vehicle fleet management
- Maximize package capacity per shipment
- Calculate estimated delivery times with vehicle constraints

### 🎯 Offer System
- **OFR001**: 10% discount - Distance < 200km, Weight 70-200kg
- **OFR002**: 7% discount - Distance 50-150km, Weight 100-250kg  
- **OFR003**: 5% discount - Distance 50-250km, Weight 10-150kg

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js
- **Database**: In-memory (extensible to MongoDB/PostgreSQL)
- **API**: RESTful APIs

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kiki-courier-service
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

## Usage

### Web Application

1. **Start the backend server**
   ```bash
   npm run dev
   ```

2. **Start the frontend (in a new terminal)**
   ```bash
   npm run client
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000`

### Command Line Interface

1. **Run the CLI application**
   ```bash
   node cli.js
   ```

2. **Follow the interactive menu**
   - Choose option 1 for cost calculation only
   - Choose option 2 for cost and time calculation
   - Choose option 3 to run sample test cases

## API Endpoints

### POST /api/delivery/cost
Calculate delivery cost for packages.

**Request Body:**
```json
{
  "baseDeliveryCost": 100,
  "packages": [
    {
      "pkgId": "PKG1",
      "weight": 5,
      "distance": 5,
      "offerCode": "OFR001"
    }
  ]
}
```

**Response:**
```json
{
  "results": [
    {
      "pkgId": "PKG1",
      "discount": 0,
      "totalCost": 175
    }
  ]
}
```

### POST /api/delivery/time
Calculate delivery cost and time with vehicle optimization.

**Request Body:**
```json
{
  "baseDeliveryCost": 100,
  "packages": [...],
  "vehicles": {
    "noOfVehicles": 2,
    "maxSpeed": 70,
    "maxCarriableWeight": 200
  }
}
```

**Response:**
```json
{
  "results": [
    {
      "pkgId": "PKG1",
      "discount": 0,
      "totalCost": 750,
      "estimatedDeliveryTime": 3.98
    }
  ]
}
```

## Sample Test Cases

### Test Case 1: Cost Calculation
**Input:**
```
100 3
PKG1 5 5 OFR001
PKG2 15 5 OFR002
PKG3 10 100 OFR003
```

**Expected Output:**
```
PKG1 0 175
PKG2 0 275
PKG3 35 665
```

### Test Case 2: Cost & Time Calculation
**Input:**
```
100 5
2 70 200
PKG1 50 30 OFR001
PKG2 75 125 OFR002
PKG3 175 100 OFR003
PKG4 110 60 OFR002
PKG5 155 95 NA
```

**Expected Output:**
```
PKG1 0 750 3.98
PKG4 105 1395 0.85
PKG2 0 1475 1.78
PKG5 0 2125 4.19
PKG3 0 2350 1.42
```

## Cost Calculation Formula

```
Delivery Cost = Base Delivery Cost + (Package Weight × 10) + (Distance × 5)
Final Cost = Delivery Cost - Discount
```

## Vehicle Optimization Algorithm

1. **Sort packages** by weight (heavier first)
2. **Select packages** that fit within vehicle capacity
3. **Calculate delivery time** based on maximum distance in shipment
4. **Update vehicle availability** after return trip
5. **Repeat** until all packages are assigned

## Project Structure

```
kiki-courier-service/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js         # Main app component
│   │   └── App.css        # Styles
├── routes/                 # Express routes
│   └── delivery.js        # Delivery API routes
├── services/               # Business logic
│   └── deliveryService.js # Core calculation logic
├── server.js              # Express server
├── cli.js                 # Command line interface
└── package.json           # Dependencies
```

## Extensibility

The system is designed to be easily extensible:

- **New Offer Codes**: Add to `OFFERS` object in `deliveryService.js`
- **Additional Vehicle Types**: Extend vehicle configuration
- **Database Integration**: Replace in-memory storage with MongoDB/PostgreSQL
- **Real-time Updates**: Add WebSocket support
- **Authentication**: Add user management system

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - Built with ❤️ for Kiki, Tombo & Joji

