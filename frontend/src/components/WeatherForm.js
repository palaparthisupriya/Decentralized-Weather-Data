import React, { useState } from 'react';
import { ethers } from 'ethers';

function WeatherForm({ contract, account }) {
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city) return;

    try {
      setLoading(true);
      setTxHash('');
      
      // Call requestWeather on the smart contract
      // The function is payable in the original requirements,
      // but in our implementation, the contract holds LINK.
      // If we made it payable to cover LINK, we might need value: ethers.utils.parseEther("0.01")
      const tx = await contract.requestWeather(city);
      setTxHash(tx.hash);
      
      await tx.wait();
      alert(`Weather request for ${city} submitted successfully!`);
      setCity('');
    } catch (error) {
      console.error("Error requesting weather:", error);
      alert("Failed to request weather. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="weather-form">
      <h3>Request New Weather Report</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter City Name (e.g., London)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={loading}
          style={{ padding: '8px', marginRight: '10px' }}
        />
        <button type="submit" disabled={loading || !city} style={{ padding: '8px' }}>
          {loading ? 'Processing...' : 'Request Weather'}
        </button>
      </form>
      {txHash && (
        <p className="tx-status" style={{ marginTop: '10px', fontSize: '14px' }}>
          Transaction Sent: <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer">{txHash.substring(0, 15)}...</a>
        </p>
      )}
    </div>
  );
}

export default WeatherForm;
