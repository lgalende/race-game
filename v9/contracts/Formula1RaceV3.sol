// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.27;

// Uncomment this line to use console.log
import "hardhat/console.sol";

import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import {VRFConsumerBaseV2Plus} from "@chainlink/contracts/src/v0.8/vrf/dev/VRFConsumerBaseV2Plus.sol";
import {VRFV2PlusClient} from "@chainlink/contracts/src/v0.8/vrf/dev/libraries/VRFV2PlusClient.sol";

import "./Formula1Driver.sol";

interface IFormula1Randomness {
    function getRandomNumber() external returns (uint256);
}

contract Formula1RaceV3 is Initializable, ReentrancyGuardUpgradeable {
    uint256 public constant PRIZE = 0.001 ether; // 0.001 ETH

    address public f1Driver;
    address public winner;
    address public randomness;

    function initialize(
        address _f1Driver,
        address _randomness
    ) public reinitializer(5) {
        __ReentrancyGuard_init();
        f1Driver = _f1Driver;
        randomness = _randomness;
    }

    function race() external {
        require(winner == address(0), "previous race has not finished yet");

        uint256 numberOfDrivers = Formula1Driver(f1Driver).totalSupply();
        uint256 randomDriverId = IFormula1Randomness(randomness)
            .getRandomNumber() % numberOfDrivers;

        console.log("numberOfDrivers: %d", numberOfDrivers);
        console.log("randomDriverId: %d", randomDriverId);

        winner = Formula1Driver(f1Driver).ownerOf(randomDriverId);
        console.log("winner: %s", winner);
    }

    // Security consideration 1: use OZ's ReentrancyGuard to be safe against reentrancy attacks
    function claimPrize() external nonReentrant {
        // Security consideration 2: always follow the Checks-Effects-Interactions pattern

        address _winner = winner;

        // Checks
        require(_winner != address(0), "winner not set");

        // Effects
        winner = address(0);

        // Interactions
        // send ETH to the winner
        (bool success, ) = payable(_winner).call{value: PRIZE}("");
        require(success, "send failed");
        // If we comment the line above and the call fails, the tx does not revert
        // So, the winner is reseted but does not get the prize
    }

    // the contract can receive ETH, which will be used to pay the prizes
    receive() external payable {}
}
