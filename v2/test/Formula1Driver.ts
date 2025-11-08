import { expect } from 'chai'
import { network } from 'hardhat'
import { HardhatEthersSigner } from '@nomicfoundation/hardhat-ethers/types'
import { Formula1Token } from '../types/ethers-contracts/Formula1Token.js'
import { Formula1Driver } from '../types/ethers-contracts/Formula1Driver.js'

const { ethers } = await network.connect()

describe('Formula1Driver', function () {
  let owner: HardhatEthersSigner, user: HardhatEthersSigner, formula1Token: Formula1Token, formula1Driver: Formula1Driver

  before('setup', async () => {
    // eslint-disable-next-line prettier/prettier
    [owner, user] = await ethers.getSigners()
  })

  beforeEach('deploy ERC20 token', async () => {
    const Formula1Token = await ethers.getContractFactory('Formula1Token')
    formula1Token = await Formula1Token.deploy(owner.address)
  })

  beforeEach('deploy ERC721 token', async () => {
    const Formula1Driver = await ethers.getContractFactory('Formula1Driver')
    formula1Driver = await Formula1Driver.deploy(owner.address, await formula1Token.getAddress())
  })

  describe('initialization', () => {
    it('sets the name properly', async () => {
      expect(await formula1Driver.name()).to.equal('F1Driver')
    })

    it('sets the symbol properly', async () => {
      expect(await formula1Driver.symbol()).to.equal('F1D')
    })

    it('sets the f1 token properly', async () => {
      expect(await formula1Driver.f1Token()).to.equal(await formula1Token.getAddress())
    })

    it('sets the price properly', async () => {
      expect(await formula1Driver.NFT_PRICE()).to.equal((2e18).toFixed()) // 2 F1Tokens = 2 * 10 ** 18
    })
  })

  describe('mint', () => {
    beforeEach('mint 10 F1 token to the user', async () => {
        await formula1Token.mint(user.address, { value: 1e15 })
    })

    context('when the user is whitelisted', () => {
      beforeEach('whitelist user', async () => {
        await formula1Driver.connect(owner).whitelistUser(user.address)
      })

      beforeEach('allow contract', async () => {
        await formula1Token.connect(user).approve(await formula1Driver.getAddress(), 10e18.toFixed())
      })

      it('mints the NFT to the user', async () => {
        await formula1Driver.connect(user).mint()

        const userNfts = await formula1Driver.balanceOf(user.address)
        expect(userNfts).to.equal(1)
      })

      it('transfers the tokens from the user to the owner', async () => {
        const preUserBalance = await formula1Token.balanceOf(user.address)
        const preOwnerBalance = await formula1Token.balanceOf(owner)

        await formula1Driver.connect(user).mint()

        const price = await formula1Driver.NFT_PRICE() // 2 ERC20 tokens

        const postUserBalance = await formula1Token.balanceOf(user.address)
        expect(postUserBalance).to.equal(preUserBalance - price)

        const postOwnerBalance = await formula1Token.balanceOf(owner)
        expect(postOwnerBalance).to.equal(preOwnerBalance + price)
      })

      it('increments the total supply', async () => {
        const preTotalSupply = await formula1Driver.totalSupply()

        await formula1Driver.connect(user).mint()

        const postTotalSupply = await formula1Driver.totalSupply()
        expect(postTotalSupply).to.equal(preTotalSupply + 1n)
      })
    })

    context('when the user is not whitelisted', () => {
      it('reverts', async () => {
        await expect(formula1Driver.connect(user).mint()).to.be.revertedWith('user not whitelisted')
      })
    })
  })
})
