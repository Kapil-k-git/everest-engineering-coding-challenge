import React, { useState } from 'react';
import './App.css';
import CostCalculator from './components/CostCalculator';
import TimeCalculator from './components/TimeCalculator';
import SampleTests from './components/SampleTests';

function App() {
  const [activeTab, setActiveTab] = useState('cost');

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚚 Kiki's Courier Service</h1>
        <p>Delivery Cost & Time Estimation System</p>
      </header>
      
      <nav className="tab-navigation">
        <button 
          className={activeTab === 'cost' ? 'active' : ''}
          onClick={() => setActiveTab('cost')}
        >
          Cost Calculator
        </button>
        <button 
          className={activeTab === 'time' ? 'active' : ''}
          onClick={() => setActiveTab('time')}
        >
          Time Calculator
        </button>
        <button 
          className={activeTab === 'samples' ? 'active' : ''}
          onClick={() => setActiveTab('samples')}
        >
          Sample Tests
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'cost' && <CostCalculator />}
        {activeTab === 'time' && <TimeCalculator />}
        {activeTab === 'samples' && <SampleTests />}
      </main>

      <footer className="App-footer">
        <p>Built with ❤️ for Kiki, Tombo & Joji</p>
      </footer>
    </div>
  );
}

export default App;