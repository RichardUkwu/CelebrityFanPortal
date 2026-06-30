import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  Ticket, 
  Printer, 
  Copy, 
  Check, 
  Coins, 
  Wallet, 
  AlertTriangle, 
  Cpu 
} from 'lucide-react';
import { SubscriptionTier, SubscriptionStatus } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  tier: SubscriptionTier | null;
  onPaymentSuccess: (status: SubscriptionStatus) => void;
}

const COIN_DETAILS = {
  btc: {
    name: 'Bitcoin',
    symbol: 'BTC',
    address: 'bc1qpedropascalfanclubpaymentaddr6x82q',
    network: 'Bitcoin Native Network',
    iconColor: 'text-amber-500',
    estimateFactor: 0.000016
  },
  eth: {
    name: 'Ethereum',
    symbol: 'ETH',
    address: '0xPedroPascalFanClubHashAddress83b72c9',
    network: 'Ethereum Mainnet (ERC-20)',
    iconColor: 'text-purple-400',
    estimateFactor: 0.00032
  },
  usdt_erc20: {
    name: 'Tether (ERC-20)',
    symbol: 'USDT',
    address: '0xPedroPascalFanClubHashAddress83b72c9',
    network: 'Ethereum (ERC-20 Overlay)',
    iconColor: 'text-emerald-400',
    estimateFactor: 1.00
  },
  usdt_trc20: {
    name: 'Tether (TRC-20)',
    symbol: 'USDT',
    address: 'TPedroPascalFanClubTrxAddress91f1a5',
    network: 'Tron Network (TRC-20)',
    iconColor: 'text-teal-400',
    estimateFactor: 1.00
  }
};

type CoinKey = keyof typeof COIN_DETAILS;

export default function CheckoutModal({ isOpen, onClose, tier, onPaymentSuccess }: CheckoutModalProps) {
  const [selectedCoin, setSelectedCoin] = useState<CoinKey>('btc');
  const [formData, setFormData] = useState({
    senderWallet: '',
    txHash: '',
    billingEmail: ''
  });

  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [processingStatus, setProcessingStatus] = useState('');
  const [generatedInvoice, setGeneratedInvoice] = useState<SubscriptionStatus | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('details');
      setErrors({});
      setCopied(false);
      setSelectedCoin('btc');
      setFormData({
        senderWallet: '',
        txHash: '',
        billingEmail: ''
      });
    }
  }, [isOpen]);

  if (!isOpen || !tier) return null;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(COIN_DETAILS[selectedCoin].address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.senderWallet.trim()) {
      newErrors.senderWallet = 'Sender wallet address is required';
    } else if (formData.senderWallet.length < 24) {
      newErrors.senderWallet = 'Enter a valid wallet address pattern';
    }
    
    if (!formData.txHash.trim()) {
      newErrors.txHash = 'Blockchain TxID / Transaction Hash is required';
    } else if (formData.txHash.length < 20) {
      newErrors.txHash = 'Transaction hash must be at least 20 symbols';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.billingEmail)) {
      newErrors.billingEmail = 'Provide a valid contact/billing email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Trigger simulated ledger sync sequence
    setStep('processing');
    
    const messages = [
      'Connecting to high-speed RPC blockchain endpoint...',
      'Locating transaction payload inside decentralized mempools...',
      'Verifying digital signatures & consensus signatures...',
      'Awaiting confirmation signatures (1/3 block validations)...',
      'Validating payment amount matching registered tier requirements...',
      'Syncing smart contract node & generating exclusive access keys...'
    ];

    for (let i = 0; i < messages.length; i++) {
      setProcessingStatus(messages[i]);
      await new Promise(resolve => setTimeout(resolve, 950));
    }

    // Success transaction generation matching interface structure of SubscriptionStatus
    const last4Str = formData.senderWallet.slice(-4) || 'ABCD';
    const invoiceNumber = `INV-${Math.floor(100000 + Math.random() * 900000)}`;
    const newStatus: SubscriptionStatus = {
      tierId: tier.id,
      price: tier.price,
      subscribedAt: new Date().toLocaleDateString(undefined, { dateStyle: 'long' }),
      invoiceNumber,
      active: true,
      cardLast4: `${COIN_DETAILS[selectedCoin].symbol} •••• ${last4Str}`
    };

    setGeneratedInvoice(newStatus);
    setStep('success');
    onPaymentSuccess(newStatus);
  };

  // Compute equivalent cryptocurrency rate
  const currentCoin = COIN_DETAILS[selectedCoin];
  const cryptoPriceValue = (tier.price * currentCoin.estimateFactor).toFixed(selectedCoin === 'btc' ? 5 : 3);

  return (
    <AnimatePresence>
      <div 
        id="payment-modal-backdrop" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-xl my-8 overflow-hidden rounded-none border-2 border-white bg-black shadow-[8px_8px_0px_rgba(255,255,255,1)]"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-white/20 bg-zinc-950 px-6 py-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-500" />
              <span className="font-display font-black uppercase text-xs tracking-wider text-white">Secure Ledger Payment Portal</span>
            </div>
            <button 
              id="close-checkout-modal"
              onClick={onClose} 
              className="rounded-none p-1 text-zinc-400 hover:bg-zinc-900 hover:text-white transition border border-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6">
            {step === 'details' && (
              <form onSubmit={handleSubSubmit} className="space-y-5">
                {/* Visual Order Summary */}
                <div className="rounded-none bg-zinc-900/50 border border-white/15 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-3xs font-mono text-amber-500 font-bold uppercase tracking-widest leading-none">Selected Premium Access</p>
                      <h4 className="text-base font-display font-black text-white uppercase tracking-wider mt-1">{tier.name}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-mono font-black text-white">${tier.price.toLocaleString()} USD</p>
                      <p className="text-4xs font-mono text-amber-500 uppercase tracking-widest leading-none mt-1">
                        ≈ {cryptoPriceValue} {currentCoin.symbol}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 font-mono leading-relaxed italic border-t border-white/10 pt-2 mt-2">
                    "{tier.description}"
                  </p>
                </div>

                {/* Cryptocurrency Network Selector */}
                <div className="space-y-2">
                  <label className="block text-3xs font-mono text-zinc-300 uppercase tracking-widest font-bold">
                    Select Payment Cryptocurrency Asset:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(Object.keys(COIN_DETAILS) as CoinKey[]).map((key) => {
                      const coin = COIN_DETAILS[key];
                      const isSelected = selectedCoin === key;
                      return (
                        <button
                          type="button"
                          key={key}
                          onClick={() => {
                            setSelectedCoin(key);
                            setErrors(prev => ({ ...prev, senderWallet: '', txHash: '' }));
                          }}
                          className={`py-2 px-2 text-center rounded-none font-mono text-2xs uppercase tracking-wide border transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            isSelected 
                              ? 'bg-amber-500 text-black border-amber-500 font-black' 
                              : 'bg-zinc-950 text-zinc-400 border-white/10 hover:border-white/35 hover:text-white'
                          }`}
                        >
                          <Coins className={`h-4 w-4 ${isSelected ? 'text-black' : coin.iconColor}`} />
                          <span className="block font-sans whitespace-nowrap">{coin.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Deposit Area info */}
                <div className="rounded-none border-2 border-dashed border-white/20 p-4 bg-zinc-950/40 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* Simulated Custom QR Code Grid */}
                    <div className="shrink-0 bg-white p-2.5 border-2 border-black">
                      <div className="grid grid-cols-6 gap-0.5 w-[76px] h-[76px]">
                        {Array.from({ length: 36 }).map((_, i) => {
                          const isBlack = (i * 7 + 13) % 4 === 0 || i % 6 === 0 || i < 6 || i > 30 || i % 6 === 5;
                          return (
                            <div 
                              key={i} 
                              className={`rounded-none ${isBlack ? 'bg-black' : 'bg-white'}`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5 flex-1 w-full text-center sm:text-left">
                      <p className="text-3xs font-mono text-zinc-500 uppercase tracking-widest leading-none">
                        Send precisely this amount on the <strong className="text-white font-black">{currentCoin.network}</strong>:
                      </p>
                      <p className="text-lg font-mono font-black text-amber-500">{cryptoPriceValue} {currentCoin.symbol}</p>
                      
                      <div className="flex items-center gap-1 bg-black border border-white/10 p-1.5 rounded-none max-w-full overflow-hidden">
                        <span className="text-4xs font-mono text-zinc-300 select-all truncate block flex-1 font-bold">
                          {currentCoin.address}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAddress}
                          className="p-1 hover:bg-zinc-900 border border-white/10 hover:text-white text-zinc-400 rounded-none shrink-0 transition"
                          title="Copy address"
                        >
                          {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">
                        {copied ? '✓ ADDRESS COPIED TO CLIPBOARD' : 'Click the clipboard icon to copy deposit wallet address'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Warn block */}
                <div className="rounded-none bg-amber-500/5 border border-amber-500/20 p-3 flex items-start gap-2.5 text-[9px] font-mono text-amber-200/95 leading-relaxed">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  <div>
                    <strong className="text-white font-bold block uppercase mb-0.5">Blockchain Deposit Instruction Rules</strong>
                    Verify selected network settings correspond with sender address. Only submit actual finalized hashes. Unapproved assets on alternative layers will result in total loss coordinates.
                  </div>
                </div>

                {/* Forms information inputs */}
                <div className="space-y-4 font-mono">
                  <div>
                    <label className="block text-3xs font-mono text-zinc-300 uppercase tracking-widest mb-1.5 font-bold flex items-center gap-1">
                      <Wallet className="h-3 w-3 text-amber-500" /> Your Sending Wallet Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. bc1q... or 0x..."
                      value={formData.senderWallet}
                      onChange={e => {
                        setFormData(prev => ({ ...prev, senderWallet: e.target.value }));
                        if (errors.senderWallet) setErrors(prev => ({ ...prev, senderWallet: '' }));
                      }}
                      className={`w-full py-2.5 px-3.5 bg-black border ${errors.senderWallet ? 'border-rose-500' : 'border-white/20'} rounded-none text-xs text-white placeholder-zinc-750 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                      id="sender-wallet-input"
                    />
                    {errors.senderWallet && <p className="text-3xs text-rose-500 font-mono mt-1 font-bold uppercase">{errors.senderWallet}</p>}
                  </div>

                  <div>
                    <label className="block text-3xs font-mono text-zinc-300 uppercase tracking-widest mb-1.5 font-bold flex items-center gap-1">
                      <Cpu className="h-3 w-3 text-amber-500" /> Transaction Hash ID (TxHash / TxID)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. d68a35b1285bc03f169cd2e35b7190f7723af8e3da8f..."
                      value={formData.txHash}
                      onChange={e => {
                        setFormData(prev => ({ ...prev, txHash: e.target.value }));
                        if (errors.txHash) setErrors(prev => ({ ...prev, txHash: '' }));
                      }}
                      className={`w-full py-2.5 px-3.5 bg-black border ${errors.txHash ? 'border-rose-500' : 'border-white/20'} rounded-none text-xs text-white placeholder-zinc-750 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                      id="tx-hash-input"
                    />
                    {errors.txHash && <p className="text-3xs text-rose-500 font-mono mt-1 font-bold uppercase">{errors.txHash}</p>}
                  </div>

                  <div>
                    <label className="block text-3xs font-mono text-zinc-300 uppercase tracking-widest mb-1.5 font-bold">
                      Contact / Notification Email
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={formData.billingEmail}
                      onChange={e => {
                        setFormData(prev => ({ ...prev, billingEmail: e.target.value }));
                        if (errors.billingEmail) setErrors(prev => ({ ...prev, billingEmail: '' }));
                      }}
                      className={`w-full py-2.5 px-3.5 bg-black border ${errors.billingEmail ? 'border-rose-500' : 'border-white/20'} rounded-none text-xs text-white placeholder-zinc-750 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                      id="billing-email-input"
                    />
                    {errors.billingEmail && <p className="text-3xs text-rose-500 font-mono mt-1 font-bold uppercase">{errors.billingEmail}</p>}
                  </div>
                </div>

                {/* Submitting Actions */}
                <button
                  type="submit"
                  className="w-full bg-white hover:bg-amber-500 hover:text-black text-black font-mono font-black py-3 rounded-none text-xs transition tracking-widest uppercase cursor-pointer border border-white focus:outline-none active:scale-[0.99]"
                  id="checkout-submit-btn"
                >
                  Confirm Cryptocurrency Transaction Proof
                </button>
              </form>
            )}

            {step === 'processing' && (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center space-y-6">
                {/* Stark Ring Loader */}
                <div className="relative flex items-center justify-center">
                  <div className="h-16 w-16 rounded-none border-4 border-t-amber-500 border-white/10 animate-spin"></div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-black text-white uppercase tracking-widest">Scanning Decentralized Blockchains...</h4>
                  <p className="text-xs font-mono text-amber-500 animate-pulse uppercase tracking-wider">{processingStatus}</p>
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider text-center max-w-sm leading-relaxed">
                  Please do not refresh nor interrupt the validation algorithm. Blockchain validations complete in roughly 5-10 ledger synchronization cycles.
                </div>
              </div>
            )}

            {step === 'success' && generatedInvoice && (
              <div className="space-y-6">
                {/* Header Badge */}
                <div className="flex flex-col items-center text-center space-y-2 pb-2">
                  <div className="h-12 w-12 rounded-none bg-amber-500/10 flex items-center justify-center border border-amber-500">
                    <CheckCircle2 className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-base font-display font-black text-white uppercase tracking-wider">Blockchain Ledger Cleared!</h3>
                  <p className="text-xs text-zinc-300 font-mono">Your transaction has been written to the fan block contracts. Access limits are unlocked.</p>
                </div>

                {/* Printable Invoice / Receipt Graphic */}
                <div className="rounded-none border border-white/20 bg-zinc-950 p-5 font-mono text-[11px] text-zinc-300 space-y-4">
                  <div className="flex justify-between border-b border-white/15 pb-3">
                    <span className="font-black text-white">DECENTRALIZED RECEIPT</span>
                    <span className="text-zinc-500">#{generatedInvoice.invoiceNumber}</span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase tracking-wider">Registered Tier</span>
                      <span className="text-white font-black uppercase">{tier.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase tracking-wider">Registry Status</span>
                      <span className="text-amber-500 uppercase font-black">LEDGER SETTLED / ACTIVE</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase tracking-wider">Block Timestamp</span>
                      <span className="text-white">{generatedInvoice.subscribedAt}</span>
                    </div>
                    <div className="flex justify-between col-span-2">
                      <span className="text-zinc-500 uppercase tracking-wider">Payment Account</span>
                      <span className="text-white uppercase font-bold truncate max-w-[240px]">
                        {generatedInvoice.cardLast4}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase tracking-wider">TxHash Submitted</span>
                      <span className="text-amber-500 text-right truncate max-w-[200px]" title={formData.txHash}>
                        {formData.txHash.slice(0, 10)}...{formData.txHash.slice(-10)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/15 pt-3 mt-3 font-sans">
                      <span className="text-zinc-400 font-black uppercase tracking-wider font-mono text-2xs">Asset Price Cleared</span>
                      <span className="text-amber-500 font-black text-sm">${tier.price.toLocaleString()} USD ({cryptoPriceValue} {currentCoin.symbol})</span>
                    </div>
                  </div>

                  <div className="rounded-none bg-zinc-900 p-3 text-[10px] text-zinc-350 leading-relaxed border border-white/10 flex items-start gap-2 font-mono">
                    <Ticket className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>
                      <strong className="text-white uppercase font-black">BYPASS PIN CODE:</strong> Your luxury Q&A digital pass has been linked to your wallet credentials structure. Enter the Q&A panel area and click apply.
                    </span>
                  </div>
                </div>

                {/* Action Controls */}
                <div className="flex gap-3">
                  <button
                    onClick={() => window.print()}
                    className="flex-1 border border-white/20 bg-black hover:bg-zinc-900 text-white font-mono font-bold py-2.5 rounded-none text-xs tracking-widest uppercase flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
                    id="print-invoice-btn"
                  >
                    <Printer className="h-3.5 w-3.5 text-amber-500" />
                    Print Receipt
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 bg-white hover:bg-amber-500 text-black font-mono font-black py-2.5 rounded-none text-xs tracking-widest uppercase flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
                    id="receipt-done-btn"
                  >
                    Enter Portal Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
