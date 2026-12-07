import { describe, expect, it } from 'bun:test'
import { type Coin, findCoin, normalizeName } from './coinstats.ts'

const coin = (id: string, symbol: string, name: string, rank?: number): Coin => {
  return { id, symbol, name, rank }
}

const coins: Array<Coin> = [
  coin('bitcoin', 'BTC', 'Bitcoin', 1),
  coin('staked-trx', 'STRX', 'Staked TRX', 42),
  coin('strikecoin', 'STRX', 'Strike', 1116),
  coin('storex', 'STRX', 'Storex', 17149),
  coin('real-smurf-cat', 'SMURFCAT', 'Real Smurf Cat', 4249),
  coin('smurfcat-solana', 'SMURFCAT', 'Smurf Cat', 21201),
  coin('hajimi-token', 'HJM', '哈基米', 1522),
  coin('binance-life-token', 'BNL', '币安人生', 1600),
]

describe('normalizeName', () => {
  it('should lowercase and strip punctuation and spaces', () => {
    expect(normalizeName('Real Smurf Cat')).toBe('realsmurfcat')
    expect(normalizeName('Broccoli (firstbroccoli.com)')).toBe('broccolifirstbroccolicom')
  })

  it('should preserve non-latin characters', () => {
    expect(normalizeName('哈基米')).toBe('哈基米')
    expect(normalizeName('币安人生')).toBe('币安人生')
  })

  it('should not collapse distinct non-latin names to the same value', () => {
    expect(normalizeName('哈基米')).not.toBe(normalizeName('币安人生'))
  })

  it('should return empty string for nullish input', () => {
    expect(normalizeName(null)).toBe('')
    expect(normalizeName(undefined)).toBe('')
  })
})

describe('findCoin', () => {
  it('should return the only coin matching a unique symbol', () => {
    const match = findCoin(coins, 'BTC')
    const expected = 'bitcoin'

    expect(match?.id).toBe(expected)
  })

  it('should match symbols case-insensitively', () => {
    const match = findCoin(coins, 'btc')
    const expected = 'bitcoin'

    expect(match?.id).toBe(expected)
  })

  it('should resolve a colliding symbol by highest market cap', () => {
    const match = findCoin(coins, 'STRX')
    const expected = 'staked-trx'

    expect(match?.id).toBe(expected)
  })

  it('should prefer a name match over market cap when the symbol collides', () => {
    const match = findCoin(coins, 'STRX', 'Storex')
    const expected = 'storex'

    expect(match?.id).toBe(expected)
  })

  it('should find a coin by name when the symbol does not match', () => {
    const match = findCoin(coins, 'SMURFCATETH', 'Real Smurf Cat')
    const expected = 'real-smurf-cat'

    expect(match?.id).toBe(expected)
  })

  it('should not cross-match distinct non-latin names', () => {
    const hajimiMatch = findCoin(coins, 'UNKNOWN', '哈基米')
    const binanceLifeMatch = findCoin(coins, 'UNKNOWN', '币安人生')

    expect(hajimiMatch?.id).toBe('hajimi-token')
    expect(binanceLifeMatch?.id).toBe('binance-life-token')
  })

  it('should ignore names too short to be meaningful', () => {
    expect(findCoin(coins, 'UNKNOWN', 'X')).toBeUndefined()
  })

  it('should return undefined when nothing matches', () => {
    expect(findCoin(coins, 'NOPE')).toBeUndefined()
    expect(findCoin([], 'BTC')).toBeUndefined()
  })

  it('should rank coins without a rank last', () => {
    const value = [coin('a', 'DUP', 'A'), coin('b', 'DUP', 'B', 500)]
    const expected = 'b'
    const match = findCoin(value, 'DUP')

    expect(match?.id).toBe(expected)
  })
})
