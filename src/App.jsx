import React, { useState, useMemo } from 'react';
import { 
  ChevronDown, 
  Search, 
  Check,
  Zap,
  Info,
  ChevronRight,
  TrendingDown
} from 'lucide-react';

/**
 * UNIFIED SWAP V2.1 ARCHITECTURE (Viewport Optimized)
 * 1. Screen-Fit Drawer: Uses max-height constraints to prevent off-screen overflow.
 * 2. Dual-Selection Dropdown: Tabs inside the drawer for "Sell" and "Buy" context.
 * 3. Intelligence Summary: The "Receive" box includes gas and routing state.
 */

// --- MOCK DATA ---
const TOKENS = [
  { id: 'sol', symbol: 'SOL', name: 'Solana', icon: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/solana/info/logo.png', price: 147.27, balance: '124.5' },
  { id: 'eth', symbol: 'ETH', name: 'Ethereum', icon: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png', price: 2450.12, balance: '2.1' },
  { id: 'usdc', symbol: 'USDC', name: 'USD Coin', icon: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48/logo.png', price: 1.00, balance: '5,000' },
  { id: 'btc', symbol: 'BTC', name: 'Bitcoin', icon: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/bitcoin/info/logo.png', price: 65200.00, balance: '0.04' },
  { id: 'jup', symbol: 'JUP', name: 'Jupiter', icon: 'https://github.com/trustwallet/assets/blob/master/dapps/aave.com.png', price: 1.12, balance: '0' },
];

const EXCHANGE_RATE = 0.0515038;

// --- COMPONENTS ---

const Header = () => (
  <header className="flex items-center justify-between p-6">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-black italic text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]">P</div>
      <span className="text-xl font-bold tracking-tight">PRISM</span>
    </div>
    <div className="flex items-center gap-3">
      <div className="hidden sm:flex bg-zinc-900 border border-white/5 rounded-full px-4 py-1.5 items-center gap-2 text-sm text-zinc-400">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        Solana Mainnet
      </div>
      <button className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-full font-semibold text-sm hover:brightness-110 transition-all active:scale-95 shadow-lg shadow-purple-900/20">
        Connect
      </button>
    </div>
  </header>
);

const TokenSelectorDrawer = ({ isOpen, onClose, sellToken, buyToken, onSelectSell, onSelectBuy }) => {
  const [activeTab, setActiveTab] = useState('sell'); 
  const [search, setSearch] = useState('');
  
  const filteredTokens = TOKENS.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.symbol.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="bg-[#121214] w-full max-w-md max-h-[90vh] sm:max-h-[600px] rounded-t-[32px] sm:rounded-[32px] border border-white/10 shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300 relative z-10 flex flex-col">
        
        {/* Handle for mobile */}
        <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Dual Tab Header */}
        <div className="p-4 border-b border-white/5 shrink-0">
          <div className="flex bg-black/40 rounded-2xl p-1 mb-4">
            <button 
              onClick={() => setActiveTab('sell')}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'sell' ? 'bg-[#1c1c1f] text-white shadow-sm' : 'text-zinc-500'}`}
            >
              Sell {sellToken.symbol}
            </button>
            <button 
              onClick={() => setActiveTab('buy')}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${activeTab === 'buy' ? 'bg-[#1c1c1f] text-white shadow-sm' : 'text-zinc-500'}`}
            >
              Buy {buyToken.symbol}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input 
              type="text" 
              placeholder={`Search for a token...`}
              className="w-full bg-black/40 border border-white/5 rounded-2xl py-3 pl-11 pr-4 focus:outline-none focus:border-purple-500/50 transition-all text-sm font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {/* Token List - Scrollable area */}
        <div className="flex-1 overflow-y-auto px-2 py-2 scrollbar-hide">
          {filteredTokens.map((token) => {
            const isSelected = activeTab === 'sell' ? sellToken.id === token.id : buyToken.id === token.id;
            const isDisabled = activeTab === 'sell' ? buyToken.id === token.id : sellToken.id === token.id;

            return (
              <button
                key={token.id}
                disabled={isDisabled}
                onClick={() => { 
                  if (activeTab === 'sell') onSelectSell(token); 
                  else onSelectBuy(token);
                }}
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group mb-1 ${
                  isSelected ? 'bg-purple-500/10' : 'hover:bg-white/5'
                } ${isDisabled ? 'opacity-20 cursor-not-allowed grayscale' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img src={token.icon} alt={token.symbol} className="w-10 h-10 rounded-full bg-black shrink-0" />
                    {isSelected && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-purple-500 rounded-full border-2 border-[#121214] flex items-center justify-center">
                        <Check size={10} strokeWidth={4} />
                      </div>
                    )}
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-white text-sm">{token.symbol}</div>
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-tight">{token.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white tracking-tight">{token.balance}</div>
                  <div className="text-[10px] text-zinc-600 font-mono">${token.price.toLocaleString()}</div>
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="p-4 bg-black/40 border-t border-white/5 shrink-0 flex gap-3">
            <button onClick={onClose} className="flex-1 text-sm font-bold text-zinc-400 hover:text-white transition-colors py-3 bg-white/5 rounded-2xl">
              Done
            </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [sellAmount, setSellAmount] = useState('50');
  const [sellToken, setSellToken] = useState(TOKENS[0]); 
  const [buyToken, setBuyToken] = useState(TOKENS[1]); 
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Calculations
  const receiveAmount = useMemo(() => {
    const val = parseFloat(sellAmount) || 0;
    const rate = (sellToken.price / buyToken.price);
    return (val * rate).toFixed(4);
  }, [sellAmount, sellToken, buyToken]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white font-sans overflow-x-hidden pb-10">
      <Header />

      <main className="max-w-md mx-auto px-4 mt-4 sm:mt-10">
        
        {/* Unified Selector Button */}
        <div className="flex justify-center mb-8">
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center gap-1.5 bg-[#1c1c1f] hover:bg-[#252529] border border-white/5 pl-2 pr-4 py-2 rounded-full transition-all group shadow-xl active:scale-95"
          >
            <div className="flex -space-x-2 mr-1">
              <img src={sellToken.icon} className="w-7 h-7 rounded-full border-2 border-[#1c1c1f] relative z-10" alt="sell" />
              <img src={buyToken.icon} className="w-7 h-7 rounded-full border-2 border-[#1c1c1f] opacity-60" alt="buy" />
            </div>
            <div className="flex flex-col items-start leading-none mr-2">
              <span className="font-black text-sm uppercase">{sellToken.symbol} / {buyToken.symbol}</span>
            </div>
            <ChevronDown size={18} className="text-zinc-500 group-hover:text-purple-400 transition-colors" />
          </button>
        </div>

        {/* SWAP ENGINE */}
        <div className="space-y-3 relative">
          
          {/* Sell Input Card */}
          <div className="bg-[#121214] border border-white/5 rounded-[32px] p-6 sm:p-7 transition-all shadow-lg relative z-20">
            <div className="flex justify-between items-end mb-4">
              <div className="flex-1">
                <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em] block mb-1">Selling Amount</span>
                <input 
                  type="number" 
                  value={sellAmount}
                  onChange={(e) => setSellAmount(e.target.value)}
                  className="bg-transparent text-4xl sm:text-5xl font-black focus:outline-none placeholder:text-zinc-800 w-full tabular-nums"
                  placeholder="0"
                />
              </div>
              <div className="text-right pb-1 shrink-0">
                <button 
                  onClick={() => setSellAmount(sellToken.balance)}
                  className="text-purple-400 text-[10px] font-black mb-1 uppercase tracking-tighter hover:text-purple-300"
                >
                  MAX: {sellToken.balance}
                </button>
                <div className="text-zinc-600 text-xs font-bold font-mono">≈ ${(parseFloat(sellAmount || 0) * sellToken.price).toFixed(2)}</div>
              </div>
            </div>
          </div>

          {/* Outcome / Summary Hub */}
          <div className="bg-[#0e0e10] border border-white/5 rounded-[32px] p-6 sm:p-7 transition-all relative overflow-hidden group">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em] block mb-1">Expected Outcome</span>
                <div className="text-3xl sm:text-4xl font-black text-zinc-300 tabular-nums">
                  {receiveAmount} <span className="text-lg text-zinc-600 font-bold uppercase">{buyToken.symbol}</span>
                </div>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/20 p-2.5 rounded-2xl text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                <Zap size={20} fill="currentColor" />
              </div>
            </div>

            {/* THE SUMMARY STATE */}
            <div className="space-y-4 border-t border-white/5 pt-5">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                <div className="flex items-center gap-2 text-zinc-500">
                  <TrendingDown size={14} className="text-orange-500/80" />
                  Price Impact
                </div>
                <span className="text-green-500 font-black tracking-tight">&lt; 0.01%</span>
              </div>

              <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Zap size={14} className="text-purple-400/80" />
                  Network Fee
                </div>
                <span className="text-zinc-400 font-mono">$0.00021</span>
              </div>

              <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Info size={14} />
                  Best Route
                </div>
                <div className="flex items-center gap-1.5 text-zinc-400">
                  PRISM <ChevronRight size={10} className="text-zinc-700" /> V3
                </div>
              </div>
            </div>

            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 blur-[60px] pointer-events-none" />
          </div>

          {/* Action Button */}
          <button className="w-full mt-4 py-5 rounded-[28px] bg-gradient-to-r from-purple-600 to-indigo-700 text-white text-lg font-black hover:shadow-[0_0_40px_rgba(147,51,234,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
            Swap {sellToken.symbol}
          </button>
        </div>

        {/* Status Indicators */}
        <div className="mt-8 px-5 py-4 bg-zinc-900/20 rounded-[24px] border border-white/5 flex items-center justify-between text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em]">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                Network Optimal
            </div>
            <div className="flex items-center gap-2">
                Slippage 0.5%
            </div>
        </div>
      </main>

      <TokenSelectorDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)}
        sellToken={sellToken}
        buyToken={buyToken}
        onSelectSell={setSellToken}
        onSelectBuy={setBuyToken}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        input::-webkit-outer-spin-button,
        input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-in {
          animation: fadeIn 0.2s ease-out;
        }
      `}} />
    </div>
  );
}