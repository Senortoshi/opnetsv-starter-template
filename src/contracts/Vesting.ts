import { SmartContract, method, prop, Sig, PubKey, assert } from 'scrypt-ts'

export class Vesting extends SmartContract {
  @prop() readonly recipient: PubKey
  @prop() readonly locktime: bigint

  constructor(recipient: PubKey, locktime: bigint) {
    super(...arguments)
    this.recipient = recipient
    this.locktime = locktime
  }

  @method()
  public unlock(sig: Sig) {
    assert(this.ctx.locktime >= this.locktime, 'too early')
    assert(this.checkSig(sig, this.recipient), 'bad sig')
  }
}
