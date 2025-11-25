import * as hre from "hardhat";

async function main() {
  const proxyAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  
  const Formula1RaceV2 = await hre.ethers.getContractFactory('Formula1RaceV2');
  const upgraded = await hre.upgrades.upgradeProxy(proxyAddress, Formula1RaceV2);

  console.log("Formula1Race upgraded at:", upgraded.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
