// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.27;

// Uncomment this line to use console.log
// import "hardhat/console.sol";

import '@openzeppelin/contracts/token/ERC20/IERC20.sol';
import '@openzeppelin/contracts/token/ERC721/ERC721.sol';

import '@openzeppelin/contracts/access/Ownable.sol';

contract Formula1Driver is Ownable, ERC721 {
    address public immutable f1Token; // reference to the ERC20
    uint256 public totalSupply; // initialized in 0 (storage)
    uint256 public constant NFT_PRICE = 2 * 10 ** 18; // 2 tokens, must be in token decimals (18 in this case)

    mapping (address => bool) public whitelist; // default value is false

    // the modifier could receive the user as param, if needed
    modifier onlyWhitelisted() {
        require (whitelist[msg.sender], 'user not whitelisted');
        _; // execute the rest of the calling function
        // we could add some code here too, if needed
    }

    constructor(address _owner, address _f1Token) Ownable(_owner) ERC721('F1Driver', 'F1D') {
        f1Token = _f1Token;
    }

    function mint() external onlyWhitelisted {
        // require(isUserWhitelisted(msg.sender), 'user not whitelisted');
        // we implemented the `onlyWhitelisted` modifier instead of the above

        // Transfer 2 F1Tokens from the user to the owner
        IERC20(f1Token).transferFrom(msg.sender, owner(), NFT_PRICE);

        // Create the NFT for the user
        _mint(msg.sender, totalSupply);
        totalSupply++;
    }

    // Note: onlyOwner modifier requires `msg.sender == owner`
    function whitelistUser(address user) external onlyOwner {
        whitelist[user] = true;
    }

    function blacklistUser(address user) external onlyOwner {
        // This would have been really difficult/inefficient to implement using arrays
        whitelist[user] = false;
    }

    function isUserWhitelisted(address user) public view returns (bool) {
        return whitelist[user];
    } 
}
