import { expect } from 'chai'
import { network } from 'hardhat'
import { Formula1Token } from '../types/ethers-contracts/Formula1Token.js'
import { HardhatEthersSigner } from '@nomicfoundation/hardhat-ethers/types'

const { ethers } = await network.connect()

describe('Formula1Token', function () {
  let owner: HardhatEthersSigner, user: HardhatEthersSigner, formula1Token: Formula1Token

  before('setup', async () => {
    // eslint-disable-next-line prettier/prettier
    [owner, user] = await ethers.getSigners()
    const Formula1Token = await ethers.getContractFactory('Formula1Token')
    formula1Token = await Formula1Token.deploy(owner)
  })

  describe('initialization', () => {
    it('sets the name properly', async () => {
      expect(await formula1Token.name()).to.equal('Formula1')
    })

    it('sets the symbol properly', async () => {
      expect(await formula1Token.symbol()).to.equal('F1')
    })

    it('sets the owner properly', async () => {
      expect(await formula1Token.owner()).to.equal(owner.address)
    })

    it('sets the mint amonunt properly', async () => {
      expect(await formula1Token.MINT_AMOUNT()).to.equal(1e19.toFixed()) // 10 * 10 ** tokenDecimals = 10 * 10 ** 18 = 10 ** 19
    })

    it('sets the price properly', async () => {
      expect(await formula1Token.PRICE()).to.equal(1e15.toFixed()) // 0.001 ether = 0.001 * 10 ** 18 = 10 ** 15
    })
  })

  describe('mint', () => {
    context('when the user sends the proper amount of ETH', () => {
      it('transfers the tokens to the user', async () => {
        const preUserBalance = await formula1Token.balanceOf(user.address)
        const preContractBalance = await ethers.provider.getBalance(await formula1Token.getAddress())

        await formula1Token.mint(user.address, { value: 1e15 })

        const amount = await formula1Token.MINT_AMOUNT() // 10 tokens
        const postUserBalance = await formula1Token.balanceOf(user.address)
        expect(postUserBalance).to.equal(preUserBalance + amount)
        
        const price = await formula1Token.PRICE() // 0.001 ether
        const postContractBalance = await ethers.provider.getBalance(await formula1Token.getAddress())
        expect(postContractBalance).to.equal(preContractBalance + price)
      })
    })

    context('when the user does not send the proper amount of ETH', () => {
      it('reverts', async () => {
        await expect(formula1Token.mint(user.address, { value: 1e14 })).to.be.revertedWith('invalid ether amount')
      })
    })
  })

  describe('withdraw', () => {
    beforeEach('send ETH to the contract', async () => {
      // it is already created with some balance though
      await formula1Token.mint(user.address, { value: 1e15 })
      await formula1Token.mint(user.address, { value: 1e15 })
      await formula1Token.mint(user.address, { value: 1e15 })
    })

    context('when the sender is the owner', () => {
      it('transfers the ETH to the recipient', async () => {
        const preUserBalance = await ethers.provider.getBalance(user.address)
        const preContractBalance = await ethers.provider.getBalance(await formula1Token.getAddress())

        await formula1Token.connect(owner).withdraw(user.address)

        const postUserBalance = await ethers.provider.getBalance(user.address)
        expect(postUserBalance).to.equal(preUserBalance + preContractBalance)
        
        const postContractBalance = await ethers.provider.getBalance(await formula1Token.getAddress())
        expect(postContractBalance).to.equal(0)
      })
    })

    context('when the sender is not the owner', () => {
      it('reverts', async () => {
        await expect(formula1Token.connect(user).withdraw(user.address)).to.be.revertedWith('unauthorized')
      })
    })
  })
})
