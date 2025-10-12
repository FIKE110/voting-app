export interface WalletConnection {
  address: string
  isConnected: boolean
  chainId: number
}

export class MockWalletService {
  static generateFakeAddress(): string {
    return "0x" + Math.random().toString(16).substr(2, 40)
  }

  static generateFakeTransactionHash(): string {
    return "0x" + Math.random().toString(16).substr(2, 64)
  }
}
