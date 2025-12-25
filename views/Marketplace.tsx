import React, { useState } from 'react';
import { User, MarketplaceItem, Role, Comment, Share } from '../types';
import FileUploadZone from '../components/FileUploadZone';

interface MarketplaceProps {
  user: User;
  setView?: (view: string) => void;
}

const Marketplace: React.FC<MarketplaceProps> = ({ user, setView }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<
    'airtel' | 'mtn' | 'wallet' | 'ecocash' | null
  >(null);
  const [deliveryMode, setDeliveryMode] = useState<'runner' | 'yango' | 'collect'>('collect');
  const [isProcessing, setIsProcessing] = useState(false);

  // Marketplace Lists
  const [items, setItems] = useState<MarketplaceItem[]>([]);

  // Shopping Cart State
  const [cart, setCart] = useState<MarketplaceItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [distance, setDistance] = useState(2);

  // Selection Modal
  const [configureItem, setConfigureItem] = useState<MarketplaceItem | null>(null);
  const [itemQty, setItemQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');

  // Listing Modal
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    name: '',
    price: '',
    category: 'other' as 'food' | 'gadget' | 'books' | 'other',
    specs: [] as { key: string; val: string }[],
    colors: [] as string[],
    sizes: [] as string[],
  });

  // Comment and Share State
  const [comments, setComments] = useState<Comment[]>([]);
  const [shares, setShares] = useState<Share[]>([]);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedItemForComments, setSelectedItemForComments] = useState<MarketplaceItem | null>(
    null,
  );
  const [newComment, setNewComment] = useState('');
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [selectedItemForShare, setSelectedItemForShare] = useState<MarketplaceItem | null>(null);

  const filteredItems = items.filter(
    (i) =>
      (selectedCategory === 'all' || i.category === selectedCategory) &&
      (i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.vendor.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const handleAddToCart = () => {
    if (!configureItem) return;
    setCart([
      ...cart,
      {
        ...configureItem,
        cartId: Date.now(),
        selectedQty: itemQty,
        selectedColor,
        selectedSize,
      },
    ]);
    setConfigureItem(null);
    setItemQty(1);
    setSelectedColor('');
    setSelectedSize('');
    setIsCartOpen(true);
  };

  const removeFromCart = (cartId: number) => {
    setCart(cart.filter((i) => i.cartId !== cartId));
  };

  // Comment and Share Functions
  const handleOpenComments = (item: MarketplaceItem) => {
    setSelectedItemForComments(item);
    setIsCommentModalOpen(true);
    // Comments will be loaded from localStorage in the modal
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedItemForComments) return;

    const comment: Comment = {
      id: Date.now().toString(),
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      content: newComment,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
      entityType: 'marketplace',
      entityId: selectedItemForComments.id,
    };

    setComments([...comments, comment]);
    setNewComment('');

    // Save to localStorage
    const savedComments = JSON.parse(localStorage.getItem('vern_comments') || '[]');
    savedComments.push(comment);
    localStorage.setItem('vern_comments', JSON.stringify(savedComments));
  };

  const handleShare = (item: MarketplaceItem, platform: Share['platform']) => {
    const share: Share = {
      id: Date.now().toString(),
      userId: user.id,
      entityType: 'marketplace',
      entityId: item.id,
      platform,
      timestamp: new Date().toISOString(),
    };

    setShares([...shares, share]);

    // Handle actual sharing
    const shareText = `Check out this item on VERNAT: ${item.name} - K${item.price}`;
    const shareUrl = window.location.href;

    switch (platform) {
      case 'whatsapp':
        window.open(
          `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
          '_blank',
        );
        break;
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
          '_blank',
        );
        break;
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
          '_blank',
        );
        break;
      case 'copy':
        navigator.clipboard.writeText(shareText + ' ' + shareUrl);
        alert('Link copied to clipboard!');
        break;
      case 'email':
        window.open(
          `mailto:?subject=${encodeURIComponent('Check out this item')}&body=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
          '_blank',
        );
        break;
    }

    // Save to localStorage
    const savedShares = JSON.parse(localStorage.getItem('vern_shares') || '[]');
    savedShares.push(share);
    localStorage.setItem('vern_shares', JSON.stringify(savedShares));
  };

  const cartTotal = cart.reduce((acc, curr) => acc + curr.price * curr.selectedQty, 0);

  // Runner Fee: K15 Base + K5 per KM.
  const baseRunnerFee = 15;
  const perKmRate = 5;
  const runnerFee = deliveryMode === 'runner' ? baseRunnerFee + distance * perKmRate : 0;

  const platformFee = cartTotal * 0.05;
  const payableNowTotal = cartTotal + platformFee;

  const handleCheckout = () => {
    if (!selectedMethod) return;
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsCartOpen(false);

      const orderSummary = cart
        .map((i) => `${i.selectedQty}x ${i.name} (K${i.price * i.selectedQty})`)
        .join('\n');
      const deliveryDetails =
        deliveryMode === 'runner'
          ? `\n\n[RUNNER SYNC]: Runner assigned. Pay K${runnerFee} CASH on delivery.`
          : deliveryMode === 'yango'
            ? `\n\n[YANGO SYNC]: Rider node dispatched via Yango API.`
            : `\n\n[SHOP COLLECTION]: Pick up authorized at ${cart[0].vendor} node.`;

      alert(
        `V-SEC: TRANSACTION PROTOCOL COMPLETE\n\nRECEIPT FOR BUYER:\n${orderSummary}\nPlatform Fee: K${platformFee}\nTotal Charged: K${payableNowTotal}${deliveryDetails}\n\nTRANSACTION INVOICE SENT TO SELLERS: K${cartTotal} settlement initiated for your nodes.`,
      );

      setCart([]);
      setSelectedMethod(null);
      setDeliveryMode('collect');
      setDistance(2);
    }, 3000);
  };

  const handleOpenChat = (seller: string) => {
    if (setView) {
      alert(`V-SEC: Establishing secure session with ${seller}...`);
      setView('dms');
    }
  };

  const handleListItem = () => {
    const formattedItem: MarketplaceItem = {
      id: 'm-' + Date.now(),
      name: newItemForm.name,
      price: parseFloat(newItemForm.price),
      vendor: user.name,
      sellerId: user.id,
      image: 'https://picsum.photos/seed/' + Date.now() + '/400/300',
      category: newItemForm.category,
      auraRating: 5.0,
      specs: newItemForm.specs.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.val }), {}),
      availableColors: newItemForm.colors.length > 0 ? newItemForm.colors : undefined,
      availableSizes: newItemForm.sizes.length > 0 ? newItemForm.sizes : undefined,
    };

    setItems([formattedItem, ...items]);
    setIsListingModalOpen(false);
    setNewItemForm({ name: '', price: '', category: 'other', specs: [], colors: [], sizes: [] });
    alert('V-SEC: Item synced to The Plug registry.');
  };

  const isAuthorizedToList = [
    Role.STUDENT,
    Role.OWNER,
    Role.AGENT,
    Role.ADMIN,
    Role.SUPER_ADMIN,
  ].includes(user.role);

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto pb-32 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic leading-none">
            The Plug
          </h1>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2">
            Verified Student Marketplace
          </p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30">🔍</span>
            <input
              type="text"
              placeholder="Search drops or sellers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-[#ff6b00] text-sm font-bold transition-all"
            />
          </div>
          {isAuthorizedToList && (
            <button
              onClick={() => setIsListingModalOpen(true)}
              className="w-full md:w-auto orange-gradient px-8 py-4 rounded-3xl font-black text-[10px] uppercase tracking-widest text-white shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
            >
              List New Item
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-8 mb-8 scrollbar-hide">
        {['all', 'food', 'gadget', 'books', 'other'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-10 py-4 rounded-[20px] font-black uppercase tracking-[0.2em] text-[10px] transition-all whitespace-nowrap ${
              selectedCategory === cat
                ? 'orange-gradient scale-105 shadow-lg shadow-orange-500/20'
                : 'glass hover:bg-white/5 border border-white/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="glass rounded-[40px] border border-white/5 overflow-hidden group hover:border-[#ff6b00]/50 transition-all flex flex-col relative"
          >
            <div className="relative aspect-square overflow-hidden bg-gray-950">
              <img
                src={item.image}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute top-5 left-5 glass px-4 py-2 rounded-full text-[9px] font-black tracking-widest uppercase border border-white/10">
                {item.category}
              </div>
            </div>
            <div className="p-8 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-black text-xl leading-tight tracking-tight uppercase italic truncate pr-2">
                    {item.name}
                  </h3>
                  <span className="text-xl font-black italic">K{item.price}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">
                    {item.vendor}
                  </p>
                </div>
                {item.specs && (
                  <div className="flex flex-wrap gap-1 mt-2 mb-4">
                    {Object.entries(item.specs)
                      .slice(0, 2)
                      .map(([k, v]) => (
                        <span
                          key={k}
                          className="text-[8px] bg-white/5 px-2 py-1 rounded-md text-gray-400 font-bold uppercase"
                        >
                          {k}: {v}
                        </span>
                      ))}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-[#ff6b00] text-[10px] font-black uppercase tracking-widest">
                  <span>★</span> <span>{item.auraRating} Rating</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handleOpenComments(item)}
                  className="w-full glass py-3 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/5 transition-all"
                >
                  <span>💬</span> Comments
                </button>
                <button
                  onClick={() => {
                    setSelectedItemForShare(item);
                    setIsShareMenuOpen(true);
                  }}
                  className="w-full glass py-3 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/5 transition-all"
                >
                  <span>🔗</span> Share
                </button>
                <button
                  onClick={() => handleOpenChat(item.vendor)}
                  className="w-full glass py-3 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/5 transition-all"
                >
                  <span>💬</span> Chat with Owner
                </button>
                <button
                  onClick={() => setConfigureItem(item)}
                  className="w-full orange-gradient text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-[0.3em] hover:brightness-110 active:scale-95 transition-all shadow-lg"
                >
                  Order Item
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Cart Button */}
      <div className="fixed bottom-28 right-8 md:right-16 z-[100]">
        <button
          onClick={() => setIsCartOpen(true)}
          className="w-20 h-20 rounded-[30px] orange-gradient shadow-[0_20px_40px_-10px_rgba(255,107,0,0.5)] flex items-center justify-center text-3xl hover:scale-110 active:scale-90 transition-all border border-white/20 relative"
        >
          🛍️
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-white text-black text-xs font-black w-7 h-7 rounded-full flex items-center justify-center animate-bounce shadow-xl">
              {cart.length}
            </span>
          )}
        </button>
      </div>

      {/* Checkout Modal / Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-end bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-md h-full bg-[#0a0a0a] border-l border-white/10 p-10 flex flex-col shadow-2xl animate-in slide-in-from-right duration-500 relative">
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none overflow-hidden">
              <span className="text-[12vw] font-black italic uppercase tracking-tighter whitespace-nowrap rotate-90">
                STAY DIFFERENT.
              </span>
            </div>

            <div className="flex justify-between items-center mb-12 z-10">
              <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">
                Your Cart
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-xl hover:bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide z-10">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                  <span className="text-6xl">🛒</span>
                  <p className="text-[10px] font-black uppercase tracking-widest">
                    Cart Node Empty
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="glass p-5 rounded-3xl flex flex-col gap-4 border border-white/5 relative group animate-in slide-in-from-right-4"
                  >
                    <div className="flex items-center gap-4">
                      <img src={item.image} className="w-16 h-16 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <p className="font-bold text-sm tracking-tight leading-none mb-1">
                            {item.name}
                          </p>
                          <button
                            onClick={() => removeFromCart(item.cartId)}
                            className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-2">
                          <span className="text-[8px] font-black uppercase bg-white/5 px-2 py-0.5 rounded">
                            Qty: {item.selectedQty}
                          </span>
                          {item.selectedColor && (
                            <div className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded">
                              <span className="text-[8px] font-black uppercase">Color</span>
                              <div
                                style={{ backgroundColor: item.selectedColor }}
                                className="w-2 h-2 rounded-full border border-white/20"
                              />
                            </div>
                          )}
                          {item.selectedSize && (
                            <span className="text-[8px] font-black uppercase bg-white/5 px-2 py-0.5 rounded">
                              Size: {item.selectedSize}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#ff6b00] font-black italic">
                          K{(item.price * item.selectedQty).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-8 border-t border-white/5 space-y-6 z-10">
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">
                    Fulfillment Node
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'runner', label: 'Runner', icon: '🛵' },
                      { id: 'yango', label: 'Yango', icon: '🚖' },
                      { id: 'collect', label: 'Shop', icon: '🏪' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setDeliveryMode(m.id as 'runner' | 'yango' | 'collect')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${deliveryMode === m.id ? 'border-[#ff6b00] bg-[#ff6b00]/10' : 'glass border-white/5 opacity-60'}`}
                      >
                        <span className="text-xl">{m.icon}</span>
                        <span className="text-[8px] font-black uppercase">{m.label}</span>
                      </button>
                    ))}
                  </div>

                  {deliveryMode === 'runner' && (
                    <div className="space-y-3 animate-in slide-in-from-top-4 duration-300">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                          Radius
                        </label>
                        <span className="text-xs font-black text-[#ff6b00] italic">
                          {distance} KM
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="1"
                        value={distance}
                        onChange={(e) => setDistance(parseInt(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-full appearance-none accent-[#ff6b00]"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3 px-2">
                  <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    <span>Subtotal</span>
                    <span>K{cartTotal.toFixed(2)}</span>
                  </div>
                  {deliveryMode === 'runner' && (
                    <div className="flex justify-between text-[10px] font-black text-[#ff6b00] uppercase tracking-widest italic">
                      <span>Runner Fee (CASH)</span>
                      <span>K{runnerFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    <span>V-SEC Fee (5%)</span>
                    <span>K{platformFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-end pt-2 border-t border-white/5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">
                      Total Charged Now
                    </span>
                    <span className="text-4xl font-black italic text-[#ff6b00]">
                      K{payableNowTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {['airtel', 'mtn', 'ecocash'].map((m) => (
                    <button
                      key={m}
                      onClick={() =>
                        setSelectedMethod(m as 'airtel' | 'mtn' | 'wallet' | 'ecocash')
                      }
                      className={`flex-1 py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all ${selectedMethod === m ? 'border-[#ff6b00] bg-[#ff6b00]/10' : 'border-white/5 bg-white/5'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={!selectedMethod || isProcessing}
                  className="w-full orange-gradient py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-sm shadow-xl shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
                      SYNCHRONIZING...
                    </>
                  ) : (
                    'Plug Out & Pay'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Config Modal */}
      {configureItem && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass max-w-2xl w-full rounded-[48px] border border-white/10 overflow-hidden flex flex-col md:flex-row animate-in zoom-in duration-300">
            <div className="w-full md:w-1/2 aspect-square">
              <img src={configureItem.image} className="w-full h-full object-cover" />
            </div>
            <div className="p-10 flex-1 space-y-8 flex flex-col">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter">
                    {configureItem.name}
                  </h2>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
                    Vendor: {configureItem.vendor}
                  </p>
                </div>
                <button onClick={() => setConfigureItem(null)} className="text-xl">
                  ✕
                </button>
              </div>

              <div className="space-y-6 flex-1 overflow-y-auto pr-2 scrollbar-hide">
                {configureItem.availableColors && (
                  <div className="space-y-3">
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                      Choose Color
                    </p>
                    <div className="flex gap-2">
                      {configureItem.availableColors.map((c) => (
                        <button
                          key={c}
                          onClick={() => setSelectedColor(c)}
                          style={{ backgroundColor: c }}
                          className={`w-10 h-10 rounded-full border-4 transition-all ${selectedColor === c ? 'border-white scale-110 shadow-xl' : 'border-black/50 hover:scale-105'}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {configureItem.availableSizes && (
                  <div className="space-y-3">
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                      Choose Size
                    </p>
                    <div className="flex gap-2">
                      {configureItem.availableSizes.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSelectedSize(s)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border transition-all ${selectedSize === s ? 'orange-gradient border-transparent text-white' : 'glass border-white/5 text-gray-500 hover:text-white'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                    Quantity
                  </p>
                  <div className="flex items-center gap-4 glass w-fit px-4 py-2 rounded-2xl border border-white/10">
                    <button
                      onClick={() => setItemQty(Math.max(1, itemQty - 1))}
                      className="text-lg font-black w-6 text-gray-500 hover:text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="text-sm font-black italic min-w-[20px] text-center">
                      {itemQty}
                    </span>
                    <button
                      onClick={() => setItemQty(itemQty + 1)}
                      className="text-lg font-black w-6 text-gray-500 hover:text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                    Subtotal
                  </span>
                  <span className="text-2xl font-black italic">
                    K{(configureItem.price * itemQty).toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={handleAddToCart}
                  className="orange-gradient px-8 py-4 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] text-white shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Listing Modal */}
      {isListingModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass max-w-3xl w-full rounded-[48px] border border-white/10 p-10 space-y-8 animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto scrollbar-hide">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">
                  New Registry Entry
                </h2>
                <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-widest mt-1">
                  Audit Protocol V-SEC Active
                </p>
              </div>
              <button
                onClick={() => setIsListingModalOpen(false)}
                className="w-12 h-12 rounded-full glass flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    placeholder="e.g. Beats Studio Buds"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Price (K)
                    </label>
                    <input
                      type="number"
                      value={newItemForm.price}
                      onChange={(e) => setNewItemForm({ ...newItemForm, price: e.target.value })}
                      placeholder="850"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Category
                    </label>
                    <select
                      value={newItemForm.category}
                      onChange={(e) =>
                        setNewItemForm({
                          ...newItemForm,
                          category: e.target.value as 'food' | 'gadget' | 'books' | 'other',
                        })
                      }
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-black text-[10px] uppercase tracking-widest outline-none focus:border-[#ff6b00]"
                    >
                      <option value="food">Food</option>
                      <option value="gadget">Gadget</option>
                      <option value="books">Books</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Visual Drop
                  </label>
                  <FileUploadZone label="Attach Item Media" onComplete={() => {}} />
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                      Specifications
                    </label>
                    <button
                      onClick={() =>
                        setNewItemForm({
                          ...newItemForm,
                          specs: [...newItemForm.specs, { key: '', val: '' }],
                        })
                      }
                      className="text-[10px] text-[#ff6b00] font-black uppercase tracking-widest"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-3">
                    {newItemForm.specs.map((spec, i) => (
                      <div key={i} className="flex gap-2">
                        <input
                          placeholder="Key (e.g. Condition)"
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-white/20"
                          value={spec.key}
                          onChange={(e) => {
                            const ns = [...newItemForm.specs];
                            ns[i].key = e.target.value;
                            setNewItemForm({ ...newItemForm, specs: ns });
                          }}
                        />
                        <input
                          placeholder="Value (e.g. Mint)"
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-white/20"
                          value={spec.val}
                          onChange={(e) => {
                            const ns = [...newItemForm.specs];
                            ns[i].val = e.target.value;
                            setNewItemForm({ ...newItemForm, specs: ns });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Variants (Comma Separated)
                  </p>
                  <div className="grid grid-cols-1 gap-4">
                    <input
                      placeholder="Colors (e.g. Red, Blue, Black)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-xs font-bold outline-none focus:border-white/20"
                      onChange={(e) =>
                        setNewItemForm({
                          ...newItemForm,
                          colors: e.target.value.split(',').map((s) => s.trim()),
                        })
                      }
                    />
                    <input
                      placeholder="Sizes (e.g. XL, 15-inch, 64GB)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-xs font-bold outline-none focus:border-white/20"
                      onChange={(e) =>
                        setNewItemForm({
                          ...newItemForm,
                          sizes: e.target.value.split(',').map((s) => s.trim()),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleListItem}
              disabled={!newItemForm.name || !newItemForm.price}
              className="w-full orange-gradient py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-xs shadow-xl shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-20"
            >
              COMMIT ITEM TO REGISTRY
            </button>
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {isCommentModalOpen && selectedItemForComments && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md glass rounded-[40px] border border-white/10 p-8 space-y-6 animate-in zoom-in">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black italic uppercase tracking-tight">Comments</h3>
              <button
                onClick={() => setIsCommentModalOpen(false)}
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-xl hover:bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="text-sm text-gray-400 mb-4">
              <p className="font-black uppercase">{selectedItemForComments.name}</p>
              <p className="text-[10px]">K{selectedItemForComments.price}</p>
            </div>

            <div className="space-y-4 max-h-60 overflow-y-auto">
              {comments
                .filter(
                  (c) =>
                    c.entityId === selectedItemForComments.id && c.entityType === 'marketplace',
                )
                .map((comment) => (
                  <div
                    key={comment.id}
                    className="glass p-4 rounded-2xl border border-white/5 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-black text-sm uppercase tracking-tight">
                          {comment.authorName}
                        </p>
                        <p className="text-[8px] text-gray-500">{comment.timestamp}</p>
                      </div>
                      {comment.authorRole && (
                        <span className="text-[8px] bg-white/5 px-2 py-1 rounded text-gray-400 uppercase">
                          {comment.authorRole.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-300">{comment.content}</p>
                  </div>
                ))}
            </div>

            <div className="space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-[#ff6b00] resize-none"
                rows={3}
              />
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="w-full orange-gradient py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest disabled:opacity-20"
              >
                Post Comment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Menu */}
      {isShareMenuOpen && selectedItemForShare && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm glass rounded-[40px] border border-white/10 p-8 space-y-6 animate-in zoom-in">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black italic uppercase tracking-tight">Share Item</h3>
              <button
                onClick={() => setIsShareMenuOpen(false)}
                className="w-10 h-10 rounded-full glass flex items-center justify-center text-xl hover:bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="text-sm text-gray-400 mb-6">
              <p className="font-black uppercase">{selectedItemForShare.name}</p>
              <p className="text-[10px]">K{selectedItemForShare.price}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  handleShare(selectedItemForShare, 'whatsapp');
                  setIsShareMenuOpen(false);
                }}
                className="glass p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all flex flex-col items-center gap-2"
              >
                <span className="text-2xl">📱</span>
                <span className="text-[8px] font-black uppercase">WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  handleShare(selectedItemForShare, 'facebook');
                  setIsShareMenuOpen(false);
                }}
                className="glass p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all flex flex-col items-center gap-2"
              >
                <span className="text-2xl">📘</span>
                <span className="text-[8px] font-black uppercase">Facebook</span>
              </button>

              <button
                onClick={() => {
                  handleShare(selectedItemForShare, 'twitter');
                  setIsShareMenuOpen(false);
                }}
                className="glass p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all flex flex-col items-center gap-2"
              >
                <span className="text-2xl">🐦</span>
                <span className="text-[8px] font-black uppercase">Twitter</span>
              </button>

              <button
                onClick={() => {
                  handleShare(selectedItemForShare, 'copy');
                  setIsShareMenuOpen(false);
                }}
                className="glass p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all flex flex-col items-center gap-2"
              >
                <span className="text-2xl">📋</span>
                <span className="text-[8px] font-black uppercase">Copy Link</span>
              </button>

              <button
                onClick={() => {
                  handleShare(selectedItemForShare, 'email');
                  setIsShareMenuOpen(false);
                }}
                className="glass p-4 rounded-2xl border border-white/5 hover:bg-white/5 transition-all flex flex-col items-center gap-2"
              >
                <span className="text-2xl">📧</span>
                <span className="text-[8px] font-black uppercase">Email</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
