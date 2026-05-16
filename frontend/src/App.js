import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { ApolloClient, InMemoryCache, ApolloProvider } from '@apollo/client';
import WeatherForm from './components/WeatherForm';
import WeatherReportsList from './components/WeatherReportsList';

// Read from environment variables in a real app
const weatherOracleAddress = process.env.REACT_APP_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';
const subgraphUri = process.env.REACT_APP_SUBGRAPH_URI || 'https://api.thegraph.com/subgraphs/name/your-username/weather-oracle';

const client = new ApolloClient({
  uri: subgraphUri,
  cache: new InMemoryCache(),
});

// Minimal ABI for the functions we need
const WeatherOracleABI = [
  "function requestWeather(string memory _city) public returns (bytes32)",
  "event WeatherRequested(bytes32 indexed requestId, string city, address indexed requester)",
  "event WeatherReported(bytes32 indexed requestId, string city, int256 temperature, string description, uint256 timestamp)"
];

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if browser is running MetaMask
    if (window.ethereum) {
      const p = new ethers.providers.Web3Provider(window.ethereum);
      setProvider(p);
      
      // Don't auto-request accounts, just check if already connected
      p.listAccounts().then(accounts => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const s = p.getSigner();
          setSigner(s);
          setContract(new ethers.Contract(weatherOracleAddress, WeatherOracleABI, s));
        }
      });

      // Handle account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          const s = p.getSigner();
          setSigner(s);
          setContract(new ethers.Contract(weatherOracleAddress, WeatherOracleABI, s));
        } else {
          setAccount(null);
          setSigner(null);
          setContract(null);
        }
      });
    }
  }, []);

  const connectWallet = async () => {
    if (provider) {
      try {
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
        const s = provider.getSigner();
        setSigner(s);
        setContract(new ethers.Contract(weatherOracleAddress, WeatherOracleABI, s));
        setError('');
      } catch (err) {
        setError("User rejected connection request.");
      }
    } else {
      setError("Please install MetaMask!");
    }
  };

  return (
    <ApolloProvider client={client}>
      <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <h1 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Decentralized Weather Oracle</h1>
        
        <div style={{ marginBottom: '30px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
          {!account ? (
            <div>
              <p>Connect your wallet to request new weather data.</p>
              <button 
                onClick={connectWallet}
                style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Connect Wallet
              </button>
            </div>
          ) : (
            <div>
              <p>Connected Wallet: <strong>{account}</strong></p>
            </div>
          )}
          {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        </div>

        {contract && account ? (
          <div style={{ marginBottom: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '5px' }}>
            <WeatherForm contract={contract} account={account} />
          </div>
        ) : (
          <p style={{ color: '#666', fontStyle: 'italic', marginBottom: '40px' }}>
            Connect your wallet to interact with the oracle contract. You can still view historical reports below.
          </p>
        )}

        <div style={{ backgroundColor: '#fff', padding: '20px', border: '1px solid #ddd', borderRadius: '5px' }}>
          <WeatherReportsList />
        </div>
      </div>
    </ApolloProvider>
  );
}

export default App;
