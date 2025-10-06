import React, { useState } from 'react';

const CostCalculator = () => {
  const [baseDeliveryCost, setBaseDeliveryCost] = useState(100);
  const [packages, setPackages] = useState([
    { pkgId: 'PKG1', weight: 5, distance: 5, offerCode: 'OFR001' }
  ]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addPackage = () => {
    const newPackage = {
      pkgId: `PKG${packages.length + 1}`,
      weight: 0,
      distance: 0,
      offerCode: 'NA'
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index) => {
    if (packages.length > 1) {
      const newPackages = packages.filter((_, i) => i !== index);
      setPackages(newPackages);
    }
  };

  const updatePackage = (index, field, value) => {
    const newPackages = [...packages];
    newPackages[index][field] = field === 'weight' || field === 'distance' ? 
      parseInt(value) || 0 : value;
    setPackages(newPackages);
  };

  const calculateCost = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/delivery/cost', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          baseDeliveryCost,
          packages
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to calculate delivery cost');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults(null);
    setError(null);
  };

  return (
    <div className="calculator-container">
      <h2>💰 Delivery Cost Calculator</h2>
      <p>Calculate delivery costs with offer codes and discounts</p>

      <div className="offer-info">
        <h4>Available Offers:</h4>
        <ul>
          <li><strong>OFR001:</strong> 10% discount - Distance &lt; 200km, Weight 70-200kg</li>
          <li><strong>OFR002:</strong> 7% discount - Distance 50-150km, Weight 100-250kg</li>
          <li><strong>OFR003:</strong> 5% discount - Distance 50-250km, Weight 10-150kg</li>
        </ul>
      </div>

      <div className="form-group">
        <label htmlFor="baseCost">Base Delivery Cost:</label>
        <input
          type="number"
          id="baseCost"
          value={baseDeliveryCost}
          onChange={(e) => setBaseDeliveryCost(parseInt(e.target.value) || 0)}
          placeholder="Enter base delivery cost"
        />
      </div>

      <div className="form-group">
        <label>Packages:</label>
        {packages.map((pkg, index) => (
          <div key={index} className="package-item">
            <div className="package-header">
              <h3>Package {index + 1}</h3>
              {packages.length > 1 && (
                <button
                  className="remove-btn"
                  onClick={() => removePackage(index)}
                  title="Remove package"
                >
                  ×
                </button>
              )}
            </div>
            <div className="package-inputs">
              <div className="form-group">
                <label>Package ID:</label>
                <input
                  type="text"
                  value={pkg.pkgId}
                  onChange={(e) => updatePackage(index, 'pkgId', e.target.value)}
                  placeholder="e.g., PKG1"
                />
              </div>
              <div className="form-group">
                <label>Weight (kg):</label>
                <input
                  type="number"
                  value={pkg.weight}
                  onChange={(e) => updatePackage(index, 'weight', e.target.value)}
                  placeholder="Weight in kg"
                />
              </div>
              <div className="form-group">
                <label>Distance (km):</label>
                <input
                  type="number"
                  value={pkg.distance}
                  onChange={(e) => updatePackage(index, 'distance', e.target.value)}
                  placeholder="Distance in km"
                />
              </div>
              <div className="form-group">
                <label>Offer Code:</label>
                <select
                  value={pkg.offerCode}
                  onChange={(e) => updatePackage(index, 'offerCode', e.target.value)}
                >
                  <option value="NA">No Offer</option>
                  <option value="OFR001">OFR001 (10% off)</option>
                  <option value="OFR002">OFR002 (7% off)</option>
                  <option value="OFR003">OFR003 (5% off)</option>
                </select>
              </div>
            </div>
          </div>
        ))}
        <button className="btn btn-secondary" onClick={addPackage}>
          + Add Package
        </button>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button className="btn btn-primary" onClick={calculateCost} disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate Cost'}
        </button>
        {results && (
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

      {results && (
        <div className="results-container">
          <h3>📊 Results</h3>
          <table className="results-table">
            <thead>
              <tr>
                <th>Package ID</th>
                <th>Discount</th>
                <th>Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={index}>
                  <td>{result.pkgId}</td>
                  <td>₹{result.discount}</td>
                  <td>₹{result.totalCost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CostCalculator;

