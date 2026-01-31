
const hre = require("hardhat");

async function main() {
    console.log("Deploying PromptStore contract...");

    const PromptStore = await hre.ethers.getContractFactory("PromptStore");
    const promptStore = await PromptStore.deploy();

    await promptStore.waitForDeployment();

    console.log(
        `PromptStore deployed to ${await promptStore.getAddress()}`
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
