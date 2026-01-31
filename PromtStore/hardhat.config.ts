
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000";

const config: HardhatUserConfig = {
    solidity: "0.8.19",
    networks: {
        monad_testnet: {
            url: "https://testnet-rpc.monad.xyz",
            chainId: 10143,
            accounts: [PRIVATE_KEY]
        }
    }
};

export default config;
