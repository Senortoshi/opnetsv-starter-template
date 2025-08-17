import 'mocha'
import { expect } from 'chai'
import * as dotenv from 'dotenv'
import { bsv, TestWallet, DefaultProvider, PubKey, MethodCallOptions } from 'scrypt-ts'
import { Vesting } from '../../src/contracts/Vesting'

dotenv.config()

describe('Vesting (integration)', function () {
  this.timeout(120000)
  const network = bsv.Networks.testnet
  const wif = process.env.BSV_WIF!
  if (!wif) throw new Error('Missing BSV_WIF in .env')

  it('deploys and later unlocks', async () => {
    await Vesting.compile()
    const signer = new TestWallet(bsv.PrivateKey.fromWIF(wif), new DefaultProvider(network))
    const recipientPub = PubKey(bsv.PrivateKey.fromWIF(wif).publicKey.toString())
    const locktime = BigInt(Math.floor(Date.now() / 1000) + 90)
    const inst = new Vesting(recipientPub, locktime)
    await inst.connect(signer)
    const deployTx = await inst.deploy(1000)
    expect(deployTx.id).to.be.a('string')
    await new Promise((r) => setTimeout(r, 95 * 1000))
    const call = await inst.methods.unlock((sigResp) => sigResp, {
      pubKeyOrAddrToSign: recipientPub.toString(),
      lockTime: Number(locktime),
      verify: true,
    } as MethodCallOptions<Vesting>)
    expect(call.tx.id).to.be.a('string')
  })
})
