import { HardhatUserConfig } from "hardhat/config"
import "@nomicfoundation/hardhat-toolbox"
import "@openzeppelin/hardhat-upgrades"
import 'hardhat-gas-reporter'

const config: HardhatUserConfig = {
  solidity: "0.8.27",
  gasReporter: {
    enabled: false,
  },
};

export default config;
