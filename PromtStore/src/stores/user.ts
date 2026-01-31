import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import web3Service, { MONAD_TESTNET } from '@/services/web3'

export interface User {
  address: string
  shortAddress: string
  username: string
  avatar: string
  balance: string
  isConnected: boolean
  isOnMonad: boolean
  walletType: 'metamask' | 'walletconnect' | 'monad' | null
}

export const useUserStore = defineStore('user', () => {
  const userMode = ref<'buyer' | 'seller'>('buyer')

  const user = ref<User>({
    address: '',
    shortAddress: '',
    username: '',
    avatar: '',
    balance: '0',
    isConnected: false,
    isOnMonad: false,
    walletType: null
  })

  const isConnected = computed(() => user.value.isConnected)
  const isOnMonad = computed(() => user.value.isOnMonad)
  const walletAddress = computed(() => user.value.address)
  const shortAddress = computed(() => user.value.shortAddress)

  function setUserMode(mode: 'buyer' | 'seller') {
    userMode.value = mode
  }

  function formatAddress(address: string): string {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  // Helper: Parse chainId safely
  function parseChainId(chainIdInput: string | number): number {
    try {
      if (typeof chainIdInput === 'number') return chainIdInput

      if (typeof chainIdInput === 'string') {
        // Handle hex strings (0x...)
        if (chainIdInput.startsWith('0x')) {
          return parseInt(chainIdInput, 16)
        }
        // Handle decimal strings ("10143")
        return parseInt(chainIdInput, 10)
      }
      return 0
    } catch (e) {
      console.error('Error parsing chainId:', e)
      return 0
    }
  }

  async function connectMetaMask(): Promise<boolean> {
    try {
      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        alert('MetaMask yüklü değil! Lütfen MetaMask uzantısını yükleyin.')
        window.open('https://metamask.io/download/', '_blank')
        return false
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      if (accounts.length > 0) {
        const address = accounts[0]

        // Get balance
        const balance = await window.ethereum.request({
          method: 'eth_getBalance',
          params: [address, 'latest']
        })

        // Convert balance from wei to ETH
        const balanceInEth = parseInt(balance, 16) / 1e18

        // Check if on Monad network
        const chainIdRaw = await window.ethereum.request({ method: 'eth_chainId' })
        const chainId = parseChainId(chainIdRaw)

        // Monad Testnet ID
        const isOnMonad = chainId === MONAD_TESTNET.chainId

        console.log('Connect - Raw ChainId:', chainIdRaw, 'Parsed:', chainId, 'IsOnMonad:', isOnMonad)

        user.value = {
          address: address,
          shortAddress: formatAddress(address),
          username: `User_${address.slice(-6)}`,
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`,
          balance: balanceInEth.toFixed(4),
          isConnected: true,
          isOnMonad: isOnMonad,
          walletType: 'metamask'
        }

        // If not on Monad, prompt to switch
        if (!isOnMonad) {
          await switchToMonad()
        }

        // Save to localStorage
        localStorage.setItem('connectedWallet', JSON.stringify(user.value))

        // Listen for account changes
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)

        return true
      }
      return false
    } catch (error: any) {
      console.error('MetaMask connection error:', error)
      if (error.code === 4001) {
        alert('Bağlantı isteği reddedildi.')
      } else {
        alert('Cüzdan bağlanırken bir hata oluştu.')
      }
      return false
    }
  }

  async function connectWalletConnect(): Promise<boolean> {
    // WalletConnect implementation would go here
    // For now, simulate connection
    alert('WalletConnect yakında eklenecek!')
    return false
  }

  async function connectMonadWallet(): Promise<boolean> {
    // Monad wallet implementation would go here
    // For now, simulate connection
    alert('Monad Cüzdan yakında eklenecek!')
    return false
  }

  async function switchToMonad(): Promise<boolean> {
    try {
      await web3Service.switchToMonad()

      // Chain değişikliğini bekle ve doğrula
      await new Promise(resolve => setTimeout(resolve, 1000)) // Wait a bit longer (1s)

      // Mevcut chain'i kontrol et
      if (window.ethereum) {
        const chainIdRaw = await window.ethereum.request({ method: 'eth_chainId' })
        const chainId = parseChainId(chainIdRaw)

        user.value.isOnMonad = chainId === MONAD_TESTNET.chainId
        console.log('Switch - Raw ChainId:', chainIdRaw, 'Parsed:', chainId, 'IsOnMonad:', user.value.isOnMonad)

        // Update balance after switch
        if (user.value.address) {
          const balance = await window.ethereum.request({
            method: 'eth_getBalance',
            params: [user.value.address, 'latest']
          })
          user.value.balance = (parseInt(balance, 16) / 1e18).toFixed(4)
        }

        localStorage.setItem('connectedWallet', JSON.stringify(user.value))
      }

      return user.value.isOnMonad
    } catch (err) {
      console.error('Failed to switch to Monad:', err)
      return false
    }
  }

  function handleAccountsChanged(accounts: string[]) {
    if (accounts.length === 0) {
      disconnect()
    } else {
      user.value.address = accounts[0]
      user.value.shortAddress = formatAddress(accounts[0])
      user.value.avatar = `https://api.dicebear.com/7.x/identicon/svg?seed=${accounts[0]}`
      localStorage.setItem('connectedWallet', JSON.stringify(user.value))
    }
  }

  async function handleChainChanged(chainIdInput: any) {
    console.log('Chain changed event raw:', chainIdInput)

    const chainId = parseChainId(chainIdInput)
    console.log('Chain changed parsed:', chainId)

    // Monad Testnet chainId
    user.value.isOnMonad = chainId === MONAD_TESTNET.chainId
    console.log('isOnMonad updated to:', user.value.isOnMonad)

    // Update balance
    if (user.value.address && window.ethereum) {
      try {
        const balance = await window.ethereum.request({
          method: 'eth_getBalance',
          params: [user.value.address, 'latest']
        })
        user.value.balance = (parseInt(balance, 16) / 1e18).toFixed(4)
      } catch (e) {
        console.error('Failed to get balance:', e)
      }
    }

    localStorage.setItem('connectedWallet', JSON.stringify(user.value))

    // Refresh page is recommended by MetaMask docs on chain change, but we'll try reactive update first
    // window.location.reload()
  }

  function disconnect() {
    user.value = {
      address: '',
      shortAddress: '',
      username: '',
      avatar: '',
      balance: '0',
      isConnected: false,
      isOnMonad: false,
      walletType: null
    }
    localStorage.removeItem('connectedWallet')

    // Remove listeners
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }

  // Check for existing connection on load
  async function checkExistingConnection() {
    const saved = localStorage.getItem('connectedWallet')
    if (saved) {
      const savedUser = JSON.parse(saved)
      user.value = savedUser

      // Verify connection is still valid
      if (window.ethereum && savedUser.walletType === 'metamask') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' })

          if (accounts.length === 0 || accounts[0].toLowerCase() !== savedUser.address.toLowerCase()) {
            disconnect()
            return
          }

          // Check current chain
          const chainIdRaw = await window.ethereum.request({ method: 'eth_chainId' })
          const chainId = parseChainId(chainIdRaw)
          user.value.isOnMonad = chainId === MONAD_TESTNET.chainId
          console.log('CheckConnection - Raw ChainId:', chainIdRaw, 'Parsed:', chainId, 'IsOnMonad:', user.value.isOnMonad)

          // Update balance
          const balance = await window.ethereum.request({
            method: 'eth_getBalance',
            params: [savedUser.address, 'latest']
          })
          user.value.balance = (parseInt(balance, 16) / 1e18).toFixed(4)

          // Save updated state
          localStorage.setItem('connectedWallet', JSON.stringify(user.value))

          // Re-attach listeners
          window.ethereum.on('accountsChanged', handleAccountsChanged)
          window.ethereum.on('chainChanged', handleChainChanged)

          // IMPORTANT: Re-initialize Web3Service to ensure contract is ready
          await web3Service.connectWallet()

        } catch (err) {
          console.error('Error checking connection:', err)
          disconnect()
        }
      }
    }
  }

  return {
    userMode,
    setUserMode,
    user,
    isConnected,
    isOnMonad,
    walletAddress,
    shortAddress,
    connectMetaMask,
    connectWalletConnect,
    connectMonadWallet,
    switchToMonad,
    disconnect,
    checkExistingConnection
  }
})

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any
  }
}
