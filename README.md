# Decentralized Weather Oracle dApp

A decentralized application that combines Chainlink Oracles to fetch real-world weather data and The Graph Protocol to index and query historical weather reports.

## Architecture

This project is composed of three main components:

1. **Smart Contracts (Solidity)**
   - `WeatherOracle.sol`: A Chainlink-enabled contract that requests weather data from an external API via Chainlink Any API and stores the reported data, emitting standard events.
   - Hosted in the `contracts/` directory using Hardhat.

2. **The Graph Subgraph (AssemblyScript/GraphQL)**
   - Listens to the `WeatherRequested` and `WeatherReported` events from the Smart Contract.
   - Indexes this data into a queryable GraphQL schema (`WeatherReport` entity).
   - Located in the `subgraph/` directory.

3. **React Frontend**
   - Built with React, Ethers.js, and Apollo Client.
   - Allows users to connect their wallet, request weather via the Smart Contract, and view real-time historical data from the Subgraph.
   - Located in the `frontend/` directory.

## Prerequisites

- Node.js (v18+)
- MetaMask extension installed in your browser.
- A free API key from [OpenWeatherMap](https://openweathermap.org/api) (or the specific API expected by the Chainlink Node you use).
- Testnet LINK tokens (obtainable from Chainlink Faucets).
- Alchemy/Infura API keys for testnet deployment (e.g., Sepolia).

## Setup & Local Development

### 1. Environment Variables

Create `.env` inside the root directory and configure it based on `.env.example`:

```bash
cp .env.example .env
```
Fill in the `PRIVATE_KEY` and `SEPOLIA_RPC_URL` for contract deployments.
Fill in the `REACT_APP_CONTRACT_ADDRESS` and `REACT_APP_SUBGRAPH_URI` for the frontend.

### 2. Smart Contracts

Install dependencies and compile:

```bash
npm install
npx hardhat compile
```

To run unit tests:

```bash
npx hardhat test
```

To run a local Hardhat node using Docker:

```bash
docker-compose up -d
```

To deploy to Sepolia testnet:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**Important:** After deployment, you MUST send testnet LINK tokens to the deployed contract address so it can pay for Oracle requests.

### 3. Subgraph Deployment

1. Go to [The Graph Subgraph Studio](https://thegraph.com/studio/).
2. Create a new subgraph (e.g., `weather-oracle`).
3. Install the Graph CLI globally: `npm install -g @graphprotocol/graph-cli`.
4. Authenticate: `graph auth --studio <DEPLOY_KEY>`.
5. CD into `subgraph/` and generate code/build:
   ```bash
   cd subgraph
   graph codegen
   graph build
   ```
6. Deploy the subgraph pointing to your deployed contract address and block number.

### 4. Frontend

Update `.env` in the root folder with the contract address and the subgraph query URL.
Then run:

```bash
cd frontend
npm install
npm start
```
This will start the local development server at `http://localhost:3000`.

## Testing the Flow

1. Disconnect/Connect MetaMask in the frontend app.
2. Enter a city name (e.g., "Paris") and click "Request Weather".
3. MetaMask will prompt you to sign the transaction.
4. Once the transaction completes, the Smart Contract emits a request. After a minute, the Chainlink Oracle fulfills it and emits a `WeatherReported` event.
5. The Subgraph indexes this event.
6. The UI automatically polls the Subgraph and updates the table with the new weather data.
