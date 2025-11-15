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
    uint256 public constant NFTS_PER_USER = 5;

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

    function mint(uint256 quantity) external onlyWhitelisted {
        require (balanceOf(msg.sender) + quantity <= NFTS_PER_USER, 'a user cannot have more than 5 NFTs');

        for (uint256 i = 0; i < quantity; i++) {
            IERC20(f1Token).transferFrom(msg.sender, owner(), NFT_PRICE);
            _mint(msg.sender, totalSupply); // reading totalSupply from storage => expensive
            totalSupply++; // totalSupply = totalSupply + 1 // writing totalSupply in storage, and also reading totalSupply from storage
        }
        // TODO: the above is inefficient
        // `totalSupply` and `f1Token` are storage variables
        // reading/writing from storage is expensive
        // the loop above is accessing storage multiple times
        // when performing the erc20 transfer we're writing to storage too
        // try to read from and write to storage as little as possible by saving storage variables in memory variables and using the latter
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
