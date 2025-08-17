import * as dotenv from 'dotenv'
import { bsv, TestWallet, DefaultProvider, PubKey } from 'scrypt-ts'
import { Vesting } from '../src/contracts/Vesting'
dotenv.config()

async function main() {
  const wif = process.env.BSV_WIF
  if (!wif) throw new Error('Set BSV_WIF in .env')
  const network = bsv.Networks.testnet
  const signer = new TestWallet(bsv.PrivateKey.fromWIF(wif), new DefaultProvider(network))
  await Vesting.compile()
  const locktime = BigInt(Math.floor(Date.now() / 1000) + 3600)
  const recipient = PubKey(bsv.PrivateKey.fromWIF(wif).publicKey.toString())
  const inst = new Vesting(recipient, locktime)
  await inst.connect(signer)
  const tx = await inst.deploy(1000)
  console.log('Deployed txid:', tx.id)
  console.log('LOCKTIME:', locktime.toString())
}
main().catch((e) => { console.error(e); process.exit(1) })
