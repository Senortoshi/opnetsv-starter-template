import * as dotenv from 'dotenv'
import { bsv, TestWallet, DefaultProvider, PubKey, MethodCallOptions } from 'scrypt-ts'
import { Vesting } from '../src/contracts/Vesting'
dotenv.config()

async function main() {
  const wif = process.env.BSV_WIF
  const locktimeStr = process.env.LOCKTIME
  if (!wif || !locktimeStr) throw new Error('Set BSV_WIF and LOCKTIME in .env')
  const locktime = BigInt(locktimeStr)
  const network = bsv.Networks.testnet
  const signer = new TestWallet(bsv.PrivateKey.fromWIF(wif), new DefaultProvider(network))
  const recipient = PubKey(bsv.PrivateKey.fromWIF(wif).publicKey.toString())
  await Vesting.compile()
  const inst = new Vesting(recipient, locktime)
  await inst.connect(signer)
  const res = await inst.methods.unlock((sigResp) => sigResp, {
    pubKeyOrAddrToSign: recipient.toString(),
    lockTime: Number(locktime),
    verify: true,
  } as MethodCallOptions<Vesting>)
  console.log('Unlocked txid:', res.tx.id)
}
main().catch((e) => { console.error(e); process.exit(1) })
