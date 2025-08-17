import 'mocha'
import { expect } from 'chai'
import { bsv, MethodCallOptions, PubKey, TestWallet, DefaultProvider } from 'scrypt-ts'
import { Vesting } from '../../src/contracts/Vesting'

describe('Vesting (unit)', () => {
  const network = bsv.Networks.testnet
  const privKey = bsv.PrivateKey.fromRandom(network)
  const pubKey = privKey.publicKey

  it('compiles', async () => {
    await Vesting.compile()
    const locktime = BigInt(Math.floor(Date.now() / 1000) + 3600)
    const inst = new Vesting(PubKey(pubKey.toString()), locktime)
    expect(inst).to.be.instanceOf(Vesting)
  })

  it('rejects early spend', async () => {
    await Vesting.compile()
    const future = BigInt(Math.floor(Date.now() / 1000) + 3600)
    const inst = new Vesting(PubKey(pubKey.toString()), future)
    const signer = new TestWallet(privKey, new DefaultProvider(network))
    await inst.connect(signer)
    const call = () => inst.methods.unlock((sigResp) => sigResp, {
      lockTime: Number(future - 10n),
      verify: true,
    } as MethodCallOptions<Vesting>)
    await expect(call()).to.be.rejected
  })
})
