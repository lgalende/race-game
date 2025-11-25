import * as hre from "hardhat";
import Formula1Driver from "../ignition/modules/Formula1Driver";
import Formula1Token from "../ignition/modules/Formula1Token";

async function main() {
  const { f1Token } = await hre.ignition.deploy(Formula1Token);
  const { f1Driver, f1Token: f1Token2 } = await hre.ignition.deploy(Formula1Driver);

  const Formula1Race = await hre.ethers.getContractFactory('Formula1Race')
  const formula1Race = await hre.upgrades.deployProxy(Formula1Race, [await f1Driver.getAddress()]);

  console.log("Formula1Token deployed to:", f1Token.target);
  console.log("Formula1Token deployed to:", f1Token2.target);
  console.log("Formula1Driver deployed to:", f1Driver.target);
  console.log("Formula1Race deployed to:", formula1Race.target);

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});