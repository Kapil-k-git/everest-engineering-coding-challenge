import React, { useState } from 'react';

const SampleTests = () => {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runSampleTests = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Test Case 1: Cost Calculation Only
      const costTestData = {
        baseDeliveryCost: 100,
        packages: [
          { pkgId: 'PKG1', weight: 5, distance: 5, offerCode: 'OFR001' },
          { pkgId: 'PKG2', weight: 15, distance: 5, offerCode: 'OFR002' },
          { pkgId: 'PKG3', weight: 10, distance: 100, offerCode: 'OFR003' }
        ]
      };

      // Test Case 2: Cost & Time Calculation
      const timeTestData = {
        baseDeliveryCost: 100,
        packages: [
          { pkgId: 'PKG1', weight: 50, distance: 30, offerCode: 'OFR001' },
          { pkgId: 'PKG2', weight: 75, distance: 125, offerCode: 'OFR002' },
          { pkgId: 'PKG3', weight: 175, distance: 100, offerCode: 'OFR003' },
          { pkgId: 'PKG4', weight: 110, distance: 60, offerCode: 'OFR002' },
          { pkgId: 'PKG5', weight: 155, distance: 95, offerCode: 'NA' }
        ],
        vehicles: {
          noOfVehicles: 2,
          maxSpeed: 70,
          maxCarriableWeight: 200
        }
      };

      // Run cost calculation test
      const costResponse = await fetch('/api/delivery/cost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(costTestData)
      });

      if (!costResponse.ok) {
        throw new Error('Cost calculation test failed');
      }

      const costData = await costResponse.json();

      // Run time calculation test
      const timeResponse = await fetch('/api/delivery/time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(timeTestData)
      });

      if (!timeResponse.ok) {
        throw new Error('Time calculation test failed');
      }

      const timeData = await timeResponse.json();

      setTestResults({
        costTest: {
          input: costTestData,
          expected: [
            { pkgId: 'PKG1', discount: 0, totalCost: 175 },
            { pkgId: 'PKG2', discount: 0, totalCost: 275 },
            { pkgId: 'PKG3', discount: 35, totalCost: 665 }
          ],
          actual: costData.results
        },
        timeTest: {
          input: timeTestData,
          expected: [
            { pkgId: 'PKG1', discount: 0, totalCost: 750, estimatedDeliveryTime: 3.98 },
            { pkgId: 'PKG4', discount: 105, totalCost: 1395, estimatedDeliveryTime: 0.85 },
            { pkgId: 'PKG2', discount: 0, totalCost: 1475, estimatedDeliveryTime: 1.78 },
            { pkgId: 'PKG5', discount: 0, totalCost: 2125, estimatedDeliveryTime: 4.19 },
            { pkgId: 'PKG3', discount: 0, totalCost: 2350, estimatedDeliveryTime: 1.42 }
          ],
          actual: timeData.results
        }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults(null);
    setError(null);
  };

  const isTestPassed = (expected, actual, testType) => {
    if (testType === 'cost') {
      return expected.every((exp, index) => {
        const act = actual[index];
        return exp.pkgId === act.pkgId && 
               exp.discount === act.discount && 
               exp.totalCost === act.totalCost;
      });
    } else {
      return expected.every((exp, index) => {
        const act = actual[index];
        return exp.pkgId === act.pkgId && 
               exp.discount === act.discount && 
               exp.totalCost === act.totalCost &&
               Math.abs(exp.estimatedDeliveryTime - act.estimatedDeliveryTime) < 0.1;
      });
    }
  };

  return (
    <div className="calculator-container">
      <h2>🧪 Sample Test Cases</h2>
      <p>Run predefined test cases to validate the system functionality</p>

      <div className="offer-info">
        <h4>Test Cases Include:</h4>
        <ul>
          <li><strong>Test Case 1:</strong> Cost calculation with offer validation</li>
          <li><strong>Test Case 2:</strong> Combined cost and time calculation with vehicle optimization</li>
        </ul>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button className="btn btn-primary" onClick={runSampleTests} disabled={loading}>
          {loading ? 'Running Tests...' : 'Run Sample Tests'}
        </button>
        {testResults && (
          <button className="btn btn-secondary" onClick={clearResults}>
            Clear Results
          </button>
        )}
      </div>

      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      )}

      {testResults && (
        <div className="results-container">
          <h3>📊 Test Results</h3>
          
          {/* Cost Test Results */}
          <div style={{ marginBottom: '2rem' }}>
            <h4>Test Case 1: Cost Calculation</h4>
            <div className={`${isTestPassed(testResults.costTest.expected, testResults.costTest.actual, 'cost') ? 'success' : 'error'}`}>
              <strong>Status:</strong> {isTestPassed(testResults.costTest.expected, testResults.costTest.actual, 'cost') ? '✅ PASSED' : '❌ FAILED'}
            </div>
            
            <h5>Expected vs Actual Results:</h5>
            <table className="results-table">
              <thead>
                <tr>
                  <th>Package ID</th>
                  <th>Expected Discount</th>
                  <th>Actual Discount</th>
                  <th>Expected Cost</th>
                  <th>Actual Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {testResults.costTest.expected.map((exp, index) => {
                  const act = testResults.costTest.actual[index];
                  const discountMatch = exp.discount === act.discount;
                  const costMatch = exp.totalCost === act.totalCost;
                  return (
                    <tr key={index}>
                      <td>{exp.pkgId}</td>
                      <td>{exp.discount}</td>
                      <td>{act.discount}</td>
                      <td>{exp.totalCost}</td>
                      <td>{act.totalCost}</td>
                      <td>{discountMatch && costMatch ? '✅' : '❌'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Time Test Results */}
          <div>
            <h4>Test Case 2: Cost & Time Calculation</h4>
            <div className={`${isTestPassed(testResults.timeTest.expected, testResults.timeTest.actual, 'time') ? 'success' : 'error'}`}>
              <strong>Status:</strong> {isTestPassed(testResults.timeTest.expected, testResults.timeTest.actual, 'time') ? '✅ PASSED' : '❌ FAILED'}
            </div>
            
            <h5>Expected vs Actual Results:</h5>
            <table className="results-table">
              <thead>
                <tr>
                  <th>Package ID</th>
                  <th>Expected Discount</th>
                  <th>Actual Discount</th>
                  <th>Expected Cost</th>
                  <th>Actual Cost</th>
                  <th>Expected Time</th>
                  <th>Actual Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {testResults.timeTest.expected.map((exp, index) => {
                  const act = testResults.timeTest.actual[index];
                  const discountMatch = exp.discount === act.discount;
                  const costMatch = exp.totalCost === act.totalCost;
                  const timeMatch = Math.abs(exp.estimatedDeliveryTime - act.estimatedDeliveryTime) < 0.1;
                  return (
                    <tr key={index}>
                      <td>{exp.pkgId}</td>
                      <td>{exp.discount}</td>
                      <td>{act.discount}</td>
                      <td>{exp.totalCost}</td>
                      <td>{act.totalCost}</td>
                      <td>{exp.estimatedDeliveryTime}</td>
                      <td>{act.estimatedDeliveryTime}</td>
                      <td>{discountMatch && costMatch && timeMatch ? '✅' : '❌'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SampleTests;

