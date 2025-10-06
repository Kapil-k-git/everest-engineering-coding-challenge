#!/usr/bin/env node

const readline = require('readline');
const { calculateDeliveryCost, calculateDeliveryTime, parseCostInput, parseTimeInput } = require('./services/deliveryService');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function displayMenu() {
  console.log('\n=== Kiki\'s Courier Service ===');
  console.log('1. Calculate Delivery Cost Only');
  console.log('2. Calculate Delivery Cost & Time');
  console.log('3. Run Sample Test Cases');
  console.log('4. Exit');
  console.log('Choose an option (1-4):');
}

function runCostCalculation() {
  console.log('\n=== Delivery Cost Calculation ===');
  console.log('Enter input in the following format:');
  console.log('Line 1: base_delivery_cost no_of_packages');
  console.log('Next lines: pkg_id weight distance offer_code');
  console.log('Example:');
  console.log('100 3');
  console.log('PKG1 5 5 OFR001');
  console.log('PKG2 15 5 OFR002');
  console.log('PKG3 10 100 OFR003');
  console.log('\nEnter your input (press Enter twice when done):');
  
  let input = '';
  let emptyLineCount = 0;
  
  rl.on('line', (line) => {
    if (line.trim() === '') {
      emptyLineCount++;
      if (emptyLineCount === 2) {
        rl.removeAllListeners('line');
        processCostInput(input);
      }
    } else {
      emptyLineCount = 0;
      input += line + '\n';
    }
  });
}

function runTimeCalculation() {
  console.log('\n=== Delivery Cost & Time Calculation ===');
  console.log('Enter input in the following format:');
  console.log('Line 1: base_delivery_cost no_of_packages');
  console.log('Line 2: no_of_vehicles max_speed max_carriable_weight');
  console.log('Next lines: pkg_id weight distance offer_code');
  console.log('Example:');
  console.log('100 5');
  console.log('2 70 200');
  console.log('PKG1 50 30 OFR001');
  console.log('PKG2 75 125 OFR002');
  console.log('PKG3 175 100 OFR003');
  console.log('PKG4 110 60 OFR002');
  console.log('PKG5 155 95 NA');
  console.log('\nEnter your input (press Enter twice when done):');
  
  let input = '';
  let emptyLineCount = 0;
  
  rl.on('line', (line) => {
    if (line.trim() === '') {
      emptyLineCount++;
      if (emptyLineCount === 2) {
        rl.removeAllListeners('line');
        processTimeInput(input);
      }
    } else {
      emptyLineCount = 0;
      input += line + '\n';
    }
  });
}

function processCostInput(input) {
  try {
    const { baseDeliveryCost, packages } = parseCostInput(input);
    
    console.log('\n=== Results ===');
    console.log('pkg_id discount total_cost');
    
    packages.forEach(pkg => {
      const result = calculateDeliveryCost(baseDeliveryCost, pkg);
      console.log(`${pkg.pkgId} ${result.discount} ${result.totalCost}`);
    });
    
    displayMenu();
    rl.question('', handleMenuChoice);
  } catch (error) {
    console.error('Error processing input:', error.message);
    displayMenu();
    rl.question('', handleMenuChoice);
  }
}

function processTimeInput(input) {
  try {
    const { baseDeliveryCost, packages, vehicles } = parseTimeInput(input);
    
    console.log('\n=== Results ===');
    console.log('pkg_id discount total_cost estimated_delivery_time');
    
    const results = calculateDeliveryTime(baseDeliveryCost, packages, vehicles);
    results.forEach(pkg => {
      console.log(`${pkg.pkgId} ${pkg.discount} ${pkg.totalCost} ${pkg.estimatedDeliveryTime}`);
    });
    
    displayMenu();
    rl.question('', handleMenuChoice);
  } catch (error) {
    console.error('Error processing input:', error.message);
    displayMenu();
    rl.question('', handleMenuChoice);
  }
}

function runSampleTests() {
  console.log('\n=== Running Sample Test Cases ===');
  
  // Test Case 1: Cost Calculation Only
  console.log('\n--- Test Case 1: Cost Calculation ---');
  const costInput = `100 3
PKG1 5 5 OFR001
PKG2 15 5 OFR002
PKG3 10 100 OFR003`;
  
  try {
    const { baseDeliveryCost, packages } = parseCostInput(costInput);
    console.log('Input:');
    console.log(costInput);
    console.log('\nExpected Output:');
    console.log('PKG1 0 175');
    console.log('PKG2 0 275');
    console.log('PKG3 35 665');
    console.log('\nActual Output:');
    packages.forEach(pkg => {
      const result = calculateDeliveryCost(baseDeliveryCost, pkg);
      console.log(`${pkg.pkgId} ${result.discount} ${result.totalCost}`);
    });
  } catch (error) {
    console.error('Error in test case 1:', error.message);
  }
  
  // Test Case 2: Cost & Time Calculation
  console.log('\n--- Test Case 2: Cost & Time Calculation ---');
  const timeInput = `100 5
2 70 200
PKG1 50 30 OFR001
PKG2 75 125 OFR002
PKG3 175 100 OFR003
PKG4 110 60 OFR002
PKG5 155 95 NA`;
  
  try {
    const { baseDeliveryCost, packages, vehicles } = parseTimeInput(timeInput);
    console.log('Input:');
    console.log(timeInput);
    console.log('\nExpected Output:');
    console.log('PKG1 0 750 3.98');
    console.log('PKG4 105 1395 0.85');
    console.log('PKG2 0 1475 1.78');
    console.log('PKG5 0 2125 4.19');
    console.log('PKG3 0 2350 1.42');
    console.log('\nActual Output:');
    const results = calculateDeliveryTime(baseDeliveryCost, packages, vehicles);
    results.forEach(pkg => {
      console.log(`${pkg.pkgId} ${pkg.discount} ${pkg.totalCost} ${pkg.estimatedDeliveryTime}`);
    });
  } catch (error) {
    console.error('Error in test case 2:', error.message);
  }
  
  displayMenu();
  rl.question('', handleMenuChoice);
}

function handleMenuChoice(choice) {
  switch (choice.trim()) {
    case '1':
      runCostCalculation();
      break;
    case '2':
      runTimeCalculation();
      break;
    case '3':
      runSampleTests();
      break;
    case '4':
      console.log('Thank you for using Kiki\'s Courier Service!');
      rl.close();
      break;
    default:
      console.log('Invalid choice. Please select 1-4.');
      displayMenu();
      rl.question('', handleMenuChoice);
  }
}

// Start the application
console.log('Welcome to Kiki\'s Courier Service!');
console.log('Delivery Cost & Time Estimation System');
displayMenu();
rl.question('', handleMenuChoice);

