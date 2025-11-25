import * as hre from "hardhat";

async function main() {
  // Proxy address of the deployed Formula1Race (upgradeable proxy)
  const proxyAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  const race = await hre.ethers.getContractAt("Formula1RaceV2", proxyAddress);
  const randomNumber = await race.getRandomNumber();

  console.log("Formula1RaceV2 randomNumber:", randomNumber.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
