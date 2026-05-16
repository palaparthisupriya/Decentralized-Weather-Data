const hre = require("hardhat");

async function main() {
  const linkToken = "0x779877A7B0D9E8603169DdbD7836e478b4624789"; // Sepolia
  const oracle = "0x6090149791d654e0184A03859F127AC75f0a6713"; // Sepolia Any API
  const jobId = hre.ethers.utils.formatBytes32String("ca985c32227a4d5796773F0237ee208b");
  const fee = hre.ethers.utils.parseEther("0.1"); // 0.1 LINK

  console.log("Deploying WeatherOracle...");

  const WeatherOracle = await hre.ethers.getContractFactory("WeatherOracle");
  const weatherOracle = await WeatherOracle.deploy(linkToken, oracle, jobId, fee);

  await weatherOracle.deployed();

  console.log("WeatherOracle deployed to:", weatherOracle.address);
  console.log("LINK Token:", linkToken);
  console.log("Oracle:", oracle);
  console.log("Job ID:", "ca985c32227a4d5796773F0237ee208b");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
