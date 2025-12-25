import React, { useState, useRef, useEffect } from 'react';
import { User, Post, Peep, Role } from '../types';

const PEEP_DURATION = 5000; // 5 seconds per peep

const SocialFeed: React.FC<{ user: User; onOpenProfile: (u: User) => void }> = ({
  user,
  onOpenProfile,
}) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [peeps, setPeeps] = useState<Peep[]>(() => {
    const saved = localStorage.getItem('vern_peeps');
    if (saved) {
      // Filter out peeps older than 24 hours
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      return JSON.parse(saved).filter((p: Peep) => now - p.timestamp < twentyFourHours);
    }
    return [
      {
        id: 'p1',
        authorId: 'u1',
        authorName: 'Lombe',
        media: 'https://picsum.photos/seed/p1/1080/1920.jpg',
        mediaType: 'image',
        timestamp: Date.now() - 100000,
        viewed: false,
      },
      {
        id: 'p2',
        authorId: 'u2',
        authorName: 'Sarah',
        media: 'https://picsum.photos/seed/p2/1080/1920.jpg',
        mediaType: 'image',
        timestamp: Date.now() - 3600000,
        viewed: false,
      },
    ];
  });

  const [activePeepIndex, setActivePeepIndex] = useState<number | null>(null);
  const [peepProgress, setPeepProgress] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<{
    url: string;
    type: 'image' | 'video';
  } | null>(null);
  const [isUploadingPeep, setIsUploadingPeep] = useState(false);
  const [peepLogs, setPeepLogs] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const peepInputRef = useRef<HTMLInputElement>(null);
  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const savedPosts = localStorage.getItem('vern_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vern_peeps', JSON.stringify(peeps));
  }, [peeps]);

  const savePosts = (updated: Post[]) => {
    setPosts(updated);
    localStorage.setItem('vern_posts', JSON.stringify(updated));
  };

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>, isPeep: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const type = file.type.startsWith('video') ? 'video' : 'image';

      if (isPeep) {
        uploadPeep(url, type);
      } else {
        setSelectedMedia({ url, type });
      }
    }
  };

  const uploadPeep = async (url: string, type: 'image' | 'video') => {
    setIsUploadingPeep(true);
    setPeepLogs([
      'Initializing V-SEC Media Tunnel...',
      'Compressing Payload...',
      'Handshaking with CDN Node...',
    ]);

    // Simulate real network delay for high-res upload
    await new Promise((resolve) => setTimeout(resolve, 2500));
    setPeepLogs((prev) => [...prev, 'Synchronizing Peep Registry...']);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const newPeep: Peep = {
      id: 'peep-' + Date.now(),
      authorId: user.id,
      authorName: user.name,
      media: url,
      mediaType: type,
      timestamp: Date.now(),
      viewed: false,
    };

    setPeeps([newPeep, ...peeps]);
    setIsUploadingPeep(false);
    setPeepLogs([]);
    alert('V-SEC: Peep broadcasted successfully. Expires in 24h.');
  };

  const handlePostSubmit = () => {
    if (!newPostContent.trim() && !selectedMedia) return;
    const newPost: Post = {
      id: 'p-' + Date.now(),
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      content: newPostContent,
      image: selectedMedia?.type === 'image' ? selectedMedia.url : undefined,
      video: selectedMedia?.type === 'video' ? selectedMedia.url : undefined,
      likes: 0,
      date: 'Just now',
      status: 'active',
    };
    savePosts([newPost, ...posts]);
    setNewPostContent('');
    setSelectedMedia(null);
    setIsCreating(false);
  };

  const handleLike = (postId: string) => {
    const updated = posts.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p));
    savePosts(updated);
  };

  // Peep Viewer Logic
  useEffect(() => {
    if (activePeepIndex !== null) {
      setPeepProgress(0);
      const startTime = Date.now();

      progressTimerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = (elapsed / PEEP_DURATION) * 100;

        if (progress >= 100) {
          nextPeep();
        } else {
          setPeepProgress(progress);
        }
      }, 16); // ~60fps

      // Mark as viewed
      const updatedPeeps = [...peeps];
      updatedPeeps[activePeepIndex].viewed = true;
      setPeeps(updatedPeeps);

      return () => {
        if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      };
    }
  }, [activePeepIndex]);

  const nextPeep = () => {
    if (activePeepIndex !== null) {
      if (activePeepIndex < peeps.length - 1) {
        setActivePeepIndex(activePeepIndex + 1);
      } else {
        closePeepViewer();
      }
    }
  };

  const prevPeep = () => {
    if (activePeepIndex !== null) {
      if (activePeepIndex > 0) {
        setActivePeepIndex(activePeepIndex - 1);
      } else {
        setPeepProgress(0); // Restart first peep
      }
    }
  };

  const closePeepViewer = () => {
    setActivePeepIndex(null);
    setPeepProgress(0);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8 px-4 pb-32">
      {/* Peeps Row */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        <div className="flex flex-col items-center shrink-0">
          <input
            type="file"
            ref={peepInputRef}
            className="hidden"
            onChange={(e) => handleMediaSelect(e, true)}
            accept="image/*,video/*"
          />
          <button
            disabled={isUploadingPeep}
            onClick={() => peepInputRef.current?.click()}
            className="w-16 h-16 rounded-full border-2 border-dashed border-gray-600 p-0.5 flex items-center justify-center relative cursor-pointer hover:border-[#ff6b00] transition-colors disabled:opacity-50"
          >
            {isUploadingPeep ? (
              <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent animate-spin rounded-full" />
            ) : (
              <div className="w-full h-full rounded-full bg-white/5 flex items-center justify-center text-xl text-gray-400">
                +
              </div>
            )}
          </button>
          <span className="text-[10px] font-black mt-2 text-gray-500 uppercase tracking-widest">
            Your Peep
          </span>
        </div>
        {peeps.map((peep, idx) => (
          <div
            key={peep.id}
            className="flex flex-col items-center shrink-0 cursor-pointer group"
            onClick={() => setActivePeepIndex(idx)}
          >
            <div
              className={`w-16 h-16 rounded-full p-0.5 transition-transform group-hover:scale-110 ${peep.viewed ? 'bg-gray-800' : 'orange-gradient'}`}
            >
              <div className="w-full h-full rounded-full bg-black p-0.5">
                <img
                  src={peep.media}
                  className="w-full h-full rounded-full object-cover"
                  alt={peep.authorName}
                />
              </div>
            </div>
            <span
              className={`text-[10px] font-black mt-2 uppercase tracking-tight truncate max-w-[64px] transition-colors ${peep.viewed ? 'text-gray-600' : 'text-gray-300'}`}
            >
              {peep.authorName.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Uploading Overlay for Peeps */}
      {isUploadingPeep && (
        <div className="fixed inset-0 z-[1000] bg-black/80 backdrop-blur-md flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent animate-spin rounded-full shadow-[0_0_20px_rgba(255,107,0,0.4)]" />
          <div className="text-center space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">
              Broadcasting Peep...
            </p>
            {peepLogs.slice(-1).map((log, i) => (
              <p
                key={i}
                className="text-[8px] font-black text-orange-500 uppercase tracking-widest animate-pulse"
              >
                {log}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Peep Viewer Modal */}
      {activePeepIndex !== null && (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center overflow-hidden animate-in fade-in duration-300">
          {/* Progress Bars */}
          <div className="absolute top-0 left-0 w-full p-4 flex gap-1 z-50">
            {peeps.map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width:
                      i < activePeepIndex
                        ? '100%'
                        : i === activePeepIndex
                          ? `${peepProgress}%`
                          : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Peep Header */}
          <div className="absolute top-8 left-0 w-full p-4 flex items-center justify-between z-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full glass border border-white/20 p-0.5">
                <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center font-black overflow-hidden">
                  {peeps[activePeepIndex].authorName.charAt(0)}
                </div>
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-white italic tracking-tight">
                  {peeps[activePeepIndex].authorName}
                </p>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                  Synced Node • Active
                </p>
              </div>
            </div>
            <button
              onClick={closePeepViewer}
              className="w-10 h-10 rounded-full glass flex items-center justify-center text-xl hover:bg-white/10 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Media Content */}
          <div className="relative w-full h-full flex items-center justify-center bg-gray-950">
            {peeps[activePeepIndex].mediaType === 'video' ? (
              <video
                src={peeps[activePeepIndex].media}
                autoPlay
                playsInline
                className="max-h-full max-w-full object-contain"
                onEnded={nextPeep}
              />
            ) : (
              <img
                src={peeps[activePeepIndex].media}
                className="max-h-full max-w-full object-contain"
                alt="Peep content"
              />
            )}

            {/* Tap Navigation Areas */}
            <div className="absolute inset-0 flex">
              <div className="flex-1 h-full cursor-pointer" onClick={prevPeep} />
              <div className="flex-1 h-full cursor-pointer" onClick={nextPeep} />
            </div>
          </div>

          {/* Peep Footer (Optional interaction) */}
          <div className="absolute bottom-0 left-0 w-full p-8 pb-12 flex items-center gap-4 z-50 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex-1 glass border border-white/10 rounded-full px-6 py-3">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
                Reply to {peeps[activePeepIndex].authorName.split(' ')[0]}...
              </p>
            </div>
            <button className="text-2xl animate-pulse">🔥</button>
            <button className="text-2xl">💬</button>
          </div>
        </div>
      )}

      {/* Regular Feed Posting UI */}
      <div
        className={`glass p-6 rounded-[32px] border border-white/5 space-y-4 transition-all ${isCreating ? 'ring-1 ring-[#ff6b00]/50' : ''}`}
      >
        <div className="flex items-start gap-4">
          <div
            onClick={() => onOpenProfile(user)}
            className="w-12 h-12 rounded-full bg-gray-800 shrink-0 flex items-center justify-center text-xl overflow-hidden border border-white/10 cursor-pointer shadow-xl"
          >
            {user.avatar ? (
              <img src={user.avatar} className="w-full h-full object-cover" />
            ) : (
              user.name.charAt(0)
            )}
          </div>
          <div className="flex-1 space-y-4">
            <textarea
              onFocus={() => setIsCreating(true)}
              placeholder="Broadcast to the ecosystem..."
              className="w-full bg-transparent border-none focus:ring-0 text-base placeholder:text-gray-600 resize-none pt-3 font-medium outline-none"
              rows={isCreating ? 3 : 1}
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />
            {selectedMedia && (
              <div className="relative rounded-2xl overflow-hidden border border-white/10 animate-in zoom-in duration-300">
                {selectedMedia.type === 'video' ? (
                  <video
                    src={selectedMedia.url}
                    muted
                    loop
                    autoPlay
                    className="w-full max-h-96 object-cover"
                  />
                ) : (
                  <img src={selectedMedia.url} className="w-full max-h-96 object-cover" />
                )}
                <button
                  onClick={() => setSelectedMedia(null)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full glass flex items-center justify-center text-xs hover:bg-red-500 transition-colors"
                >
                  ✕
                </button>
              </div>
            )}
            {isCreating && (
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex gap-4">
                  <input
                    type="file"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => handleMediaSelect(e, false)}
                    accept="image/*,video/*"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors text-sm font-bold text-gray-400"
                  >
                    <span className="text-xl">📸</span>
                    <span className="hidden sm:inline">Media</span>
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setSelectedMedia(null);
                    }}
                    className="px-6 py-2 rounded-xl text-[10px] font-black uppercase text-gray-500 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePostSubmit}
                    disabled={!newPostContent.trim() && !selectedMedia}
                    className="px-8 py-3 rounded-2xl orange-gradient text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-orange-500/20 active:scale-95 disabled:opacity-20 transition-all"
                  >
                    Lock In
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {posts
          .filter((p) => p.status === 'active' || p.authorId === user.id)
          .map((post) => (
            <div
              key={post.id}
              className="glass rounded-[48px] border border-white/5 overflow-hidden animate-in slide-in-from-bottom duration-700 shadow-2xl"
            >
              <div className="p-8 flex items-center justify-between">
                <div
                  className="flex items-center gap-4 cursor-pointer group"
                  onClick={() =>
                    onOpenProfile({
                      id: post.authorId,
                      name: post.authorName,
                      aura: 85,
                      role: post.authorRole || Role.STUDENT,
                    })
                  }
                >
                  <div className="w-14 h-14 rounded-2xl bg-gray-800 border border-white/5 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform shadow-lg">
                    {post.authorName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="text-base font-black tracking-tight group-hover:text-[#ff6b00] transition-colors italic">
                        {post.authorName}
                      </p>
                      {post.authorRole === Role.OWNER && (
                        <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-green-500 uppercase tracking-tighter italic">
                            HOUSE OWNER
                          </span>
                          <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">
                      {post.date} • Verified Node
                    </p>
                  </div>
                </div>
                <button className="text-gray-600 hover:text-white transition-colors">•••</button>
              </div>
              {post.content && (
                <div className="px-8 pb-6">
                  <p className="text-[15px] text-gray-200 leading-relaxed font-medium">
                    {post.content}
                  </p>
                </div>
              )}
              {post.video ? (
                <video
                  src={post.video}
                  controls
                  playsInline
                  className="w-full aspect-video object-cover"
                />
              ) : (
                post.image && <img src={post.image} className="w-full aspect-square object-cover" />
              )}
              <div className="p-8 border-t border-white/5 flex items-center justify-between bg-white/[0.01]">
                <div className="flex items-center gap-8">
                  <button
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-2 group transition-all active:scale-90"
                  >
                    <span className="text-2xl group-hover:scale-125 transition-transform">🔥</span>
                    <span className="text-xs font-black text-gray-400 group-hover:text-white">
                      {post.likes}
                    </span>
                  </button>
                  <button className="flex items-center gap-2 group transition-all active:scale-90">
                    <span className="text-2xl group-hover:scale-125 transition-transform">💬</span>
                    <span className="text-xs font-black text-gray-400 group-hover:text-white">
                      12
                    </span>
                  </button>
                  <button className="flex items-center gap-2 group transition-all active:scale-90">
                    <span className="text-2xl group-hover:scale-125 transition-transform">🚀</span>
                    <span className="text-xs font-black text-gray-400 group-hover:text-white">
                      Share
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        {posts.length === 0 && (
          <div className="text-center py-20 opacity-20">
            <span className="text-6xl mb-6 block">📡</span>
            <p className="text-[10px] font-black uppercase tracking-[0.5em]">
              No transmissions found in this sector.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialFeed;
