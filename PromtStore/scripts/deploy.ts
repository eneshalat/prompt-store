
import { ethers } from "hardhat";

async function main() {
    const currentTimestampInSeconds = Math.round(Date.now() / 1000);
    const unlockTime = currentTimestampInSeconds + 60;

    console.log("Deploying PromptStore contract...");

    const PromptStore = await ethers.getContractFactory("PromptStore");
    const promptStore = await PromptStore.deploy();

    await promptStore.waitForDeployment();

    console.log(
        `PromptStore deployed to ${await promptStore.getAddress()}`
    );
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
