// Offer configurations
const OFFERS = {
  'OFR001': {
    discount: 10,
    criteria: {
      distance: { min: 0, max: 200 },
      weight: { min: 70, max: 200 }
    }
  },
  'OFR002': {
    discount: 7,
    criteria: {
      distance: { min: 50, max: 150 },
      weight: { min: 100, max: 250 }
    }
  },
  'OFR003': {
    discount: 5,
    criteria: {
      distance: { min: 50, max: 250 },
      weight: { min: 10, max: 150 }
    }
  }
};

/**
 * Check if a package meets the offer criteria
 * @param {Object} pkg - Package object with weight, distance, and offerCode
 * @returns {Object} - Object with isValid flag and discount percentage
 */
function validateOffer(pkg) {
  const { offerCode, weight, distance } = pkg;
  
  if (!offerCode || !OFFERS[offerCode]) {
    return { isValid: false, discount: 0 };
  }

  const offer = OFFERS[offerCode];
  const { criteria } = offer;
  
  const distanceValid = distance >= criteria.distance.min && distance < criteria.distance.max;
  const weightValid = weight >= criteria.weight.min && weight <= criteria.weight.max;
  
  return {
    isValid: distanceValid && weightValid,
    discount: (distanceValid && weightValid) ? offer.discount : 0
  };
}

/**
 * Calculate delivery cost for a single package
 * @param {number} baseDeliveryCost - Base delivery cost
 * @param {Object} pkg - Package object
 * @returns {Object} - Object with discount and totalCost
 */
function calculateDeliveryCost(baseDeliveryCost, pkg) {
  const { weight, distance, offerCode } = pkg;
  
  // Calculate delivery cost: Base + (Weight * 10) + (Distance * 5)
  const deliveryCost = baseDeliveryCost + (weight * 10) + (distance * 5);
  
  // Validate offer and calculate discount
  const offerValidation = validateOffer({ weight, distance, offerCode });
  const discount = offerValidation.isValid ? 
    (deliveryCost * offerValidation.discount / 100) : 0;
  
  const totalCost = deliveryCost - discount;
  
  return {
    discount: Math.round(discount * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100
  };
}

/**
 * Calculate delivery time for packages using vehicle optimization
 * @param {number} baseDeliveryCost - Base delivery cost
 * @param {Array} packages - Array of package objects
 * @param {Object} vehicles - Vehicle configuration
 * @returns {Array} - Array of packages with estimated delivery times
 */
function calculateDeliveryTime(baseDeliveryCost, packages, vehicles) {
  const { noOfVehicles, maxSpeed, maxCarriableWeight } = vehicles;
  
  // Create vehicle fleet
  const vehicleFleet = Array.from({ length: noOfVehicles }, (_, index) => ({
    id: index + 1,
    availableAt: 0,
    currentLoad: 0
  }));
  
  // Calculate cost for each package first
  const packagesWithCost = packages.map(pkg => {
    const costResult = calculateDeliveryCost(baseDeliveryCost, pkg);
    return {
      ...pkg,
      ...costResult,
      estimatedDeliveryTime: 0
    };
  });
  
  // Sort packages by weight (heavier first) for optimization
  packagesWithCost.sort((a, b) => b.weight - a.weight);
  
  // Process packages in batches
  const processedPackages = [];
  const remainingPackages = [...packagesWithCost];
  
  while (remainingPackages.length > 0) {
    // Find the next available vehicle
    const nextVehicle = vehicleFleet.reduce((earliest, vehicle) => 
      vehicle.availableAt < earliest.availableAt ? vehicle : earliest
    );
    
    // Create shipment for this vehicle
    const shipment = [];
    let totalWeight = 0;
    
    // Select packages that fit in the vehicle
    for (let i = remainingPackages.length - 1; i >= 0; i--) {
      const pkg = remainingPackages[i];
      if (totalWeight + pkg.weight <= maxCarriableWeight) {
        shipment.push(pkg);
        totalWeight += pkg.weight;
        remainingPackages.splice(i, 1);
      }
    }
    
    if (shipment.length === 0) break;
    
    // Calculate delivery time for this shipment
    const maxDistance = Math.max(...shipment.map(pkg => pkg.distance));
    const deliveryTime = maxDistance / maxSpeed;
    const returnTime = maxDistance / maxSpeed;
    const totalTripTime = deliveryTime + returnTime;
    
    // Update package delivery times
    shipment.forEach(pkg => {
      pkg.estimatedDeliveryTime = Math.round((nextVehicle.availableAt + deliveryTime) * 100) / 100;
      processedPackages.push(pkg);
    });
    
    // Update vehicle availability
    nextVehicle.availableAt += totalTripTime;
  }
  
  // Sort results by package ID for consistent output
  return processedPackages.sort((a, b) => a.pkgId.localeCompare(b.pkgId));
}

/**
 * Parse command line input for cost calculation
 * @param {string} input - Raw input string
 * @returns {Object} - Parsed input object
 */
function parseCostInput(input) {
  const lines = input.trim().split('\n');
  const [baseDeliveryCost, noOfPackages] = lines[0].split(' ').map(Number);
  
  const packages = [];
  for (let i = 1; i <= noOfPackages; i++) {
    const [pkgId, weight, distance, offerCode] = lines[i].split(' ');
    packages.push({
      pkgId,
      weight: parseInt(weight),
      distance: parseInt(distance),
      offerCode: offerCode || 'NA'
    });
  }
  
  return { baseDeliveryCost, packages };
}

/**
 * Parse command line input for time calculation
 * @param {string} input - Raw input string
 * @returns {Object} - Parsed input object
 */
function parseTimeInput(input) {
  const lines = input.trim().split('\n');
  const [baseDeliveryCost, noOfPackages] = lines[0].split(' ').map(Number);
  const [noOfVehicles, maxSpeed, maxCarriableWeight] = lines[1].split(' ').map(Number);
  
  const packages = [];
  for (let i = 2; i < lines.length; i++) {
    const [pkgId, weight, distance, offerCode] = lines[i].split(' ');
    packages.push({
      pkgId,
      weight: parseInt(weight),
      distance: parseInt(distance),
      offerCode: offerCode || 'NA'
    });
  }
  
  return { 
    baseDeliveryCost, 
    packages, 
    vehicles: { noOfVehicles, maxSpeed, maxCarriableWeight }
  };
}

module.exports = {
  calculateDeliveryCost,
  calculateDeliveryTime,
  parseCostInput,
  parseTimeInput,
  validateOffer,
  OFFERS
};

