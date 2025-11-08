# MDD project

DO NOT USE THE CODE IN THIS REPOSITORY IN PRODUCTION

## Requirements
- node version >=18
- yarn
- hardhat

## Set up
```shell
mkdir race-game
git init .
yarn add --dev hardhat
yarn hardhat init
yarn hardhat compile
yarn hardhat test
yarn add @openzeppelin/contracts
```

## Usage
```shell
yarn
cd v0
yarn hardhat compile
yarn hardhat test
```

## Tests
You can add `.only` and `.skip` after `describe`, `context` or `it`.