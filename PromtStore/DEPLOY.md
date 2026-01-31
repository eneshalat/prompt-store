# Monad Testnet Smart Contract Deployment

## Prerequisites

1. Get Monad testnet tokens from faucet: https://faucet.monad.xyz/
2. Export your wallet private key (never share this!)

## Quick Deploy with Foundry

```bash
# Install Foundry if not installed
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Deploy contract
forge create --rpc-url https://testnet-rpc.monad.xyz \
  --private-key YOUR_PRIVATE_KEY \
  contracts/PromptStore.sol:PromptStore
```

## Quick Deploy with Remix IDE

1. Go to https://remix.ethereum.org/
2. Create new file `PromptStore.sol` and paste the contract code
3. Compile with Solidity 0.8.19+
4. In Deploy tab:
   - Environment: "Injected Provider - MetaMask"
   - Make sure MetaMask is connected to Monad Testnet
   - Click Deploy

## After Deployment

Copy the deployed contract address and update it in:
`src/services/web3.ts` → `CONTRACT_ADDRESS`

```typescript
const CONTRACT_ADDRESS = '0xYOUR_DEPLOYED_ADDRESS'
```

## Monad Testnet Details

- **Network Name**: Monad Testnet
- **RPC URL**: https://testnet-rpc.monad.xyz
- **Chain ID**: 10143
- **Currency**: MON
- **Block Explorer**: https://testnet.monadexplorer.com

## Add Monad to MetaMask

The app will automatically prompt to add Monad Testnet when you connect your wallet. Or manually add:

1. Open MetaMask
2. Add Network
3. Fill in the details above
