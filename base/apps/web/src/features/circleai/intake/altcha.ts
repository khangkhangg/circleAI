/** The ALTCHA proof of work: find the number behind the challenge's hash. Runs here, nothing is sent to a third party. */
export interface Challenge { algorithm: string; challenge: string; salt: string; maxnumber: number; signature: string }

const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')

export async function solve(found: Challenge): Promise<string> {
  const encoder = new TextEncoder()
  for (let number = 0; number <= found.maxnumber; number++) {
    if (hex(await crypto.subtle.digest('SHA-256', encoder.encode(`${found.salt}${number}`))) === found.challenge) {
      return btoa(JSON.stringify({ algorithm: found.algorithm, challenge: found.challenge, number, salt: found.salt, signature: found.signature }))
    }
  }
  throw new Error('No answer found')
}
