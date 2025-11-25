import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("Formula1Randomness", (m) => {
    const f1Randomness = m.contract("Formula1Randomness", ["0xd5D517aBE5cF79B7e95eC98dB0f0277788aFF634"]);
    return { f1Randomness };
});
