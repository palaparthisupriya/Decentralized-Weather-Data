const hre = require("hardhat");

async function main() {
  const weatherOracleAddress = "0x..."; // Replace with deployed address
  const city = "London";

  const WeatherOracle = await hre.ethers.getContractAt("WeatherOracle", weatherOracleAddress);

  console.log(`Requesting weather for ${city}...`);
  const tx = await WeatherOracle.requestWeather(city);
  await tx.wait();

  console.log("Weather request sent! Transaction hash:", tx.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
