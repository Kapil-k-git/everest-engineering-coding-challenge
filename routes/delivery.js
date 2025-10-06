const express = require('express');
const router = express.Router();
const { calculateDeliveryCost, calculateDeliveryTime } = require('../services/deliveryService');

// Calculate delivery cost for packages
router.post('/cost', (req, res) => {
  try {
    const { baseDeliveryCost, packages } = req.body;
    
    if (!baseDeliveryCost || !packages || !Array.isArray(packages)) {
      return res.status(400).json({ 
        error: 'Invalid input. baseDeliveryCost and packages array are required.' 
      });
    }

    const results = packages.map(pkg => {
      const result = calculateDeliveryCost(baseDeliveryCost, pkg);
      return {
        pkgId: pkg.pkgId,
        discount: result.discount,
        totalCost: result.totalCost
      };
    });

    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Calculate delivery time for packages with vehicles
router.post('/time', (req, res) => {
  try {
    const { baseDeliveryCost, packages, vehicles } = req.body;
    
    if (!baseDeliveryCost || !packages || !vehicles) {
      return res.status(400).json({ 
        error: 'Invalid input. baseDeliveryCost, packages, and vehicles are required.' 
      });
    }

    const results = calculateDeliveryTime(baseDeliveryCost, packages, vehicles);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Combined endpoint for both cost and time calculation
router.post('/estimate', (req, res) => {
  try {
    const { baseDeliveryCost, packages, vehicles } = req.body;
    
    if (!baseDeliveryCost || !packages) {
      return res.status(400).json({ 
        error: 'Invalid input. baseDeliveryCost and packages are required.' 
      });
    }

    // Calculate costs first
    const costResults = packages.map(pkg => {
      const result = calculateDeliveryCost(baseDeliveryCost, pkg);
      return {
        pkgId: pkg.pkgId,
        discount: result.discount,
        totalCost: result.totalCost
      };
    });

    // Calculate times if vehicles are provided
    let timeResults = null;
    if (vehicles) {
      timeResults = calculateDeliveryTime(baseDeliveryCost, packages, vehicles);
    }

    res.json({ 
      costResults,
      timeResults
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

