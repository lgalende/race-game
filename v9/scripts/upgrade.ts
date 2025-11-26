import * as hre from "hardhat";
import Formula1Randomness from "../ignition/modules/Formula1Randomness";
import Formula1Driver from "../ignition/modules/Formula1Driver";


const PROXY_ADDRESS = "0xafF78A9d42431cCEBC4128A9687cDcb31208DCc6";

async function main() {
  const { f1Driver } = await hre.ignition.deploy(Formula1Driver);
  const { f1Randomness } = await hre.ignition.deploy(Formula1Randomness);
  
  const Formula1RaceV3 = await hre.ethers.getContractFactory("Formula1RaceV3");
  const upgraded = await hre.upgrades.upgradeProxy(PROXY_ADDRESS, Formula1RaceV3, {
    call: { fn: "initialize", args: [f1Driver.target, f1Randomness.target] },
  });

  console.log("Formula1Driver deployed to:", f1Driver.target);
  console.log("Formula1Randomness deployed to:", f1Randomness.target);
  console.log("Formula1Race upgraded at:", upgraded.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
