import React, { useState, useRef, useEffect } from 'react';
import { User, Role, FileNode, Post } from '../types';
import FileUploadZone from '../components/FileUploadZone';

interface ProfileViewProps {
  user: User;
  currentUser: User;
  onBack: () => void;
  onUpdateUser?: (updatedFields: Partial<User>) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, currentUser, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState('grid');
  const [isSynced, setIsSynced] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultVault: FileNode[] = [
    {
      id: 'f1',
      name: 'Identity_Verification_NRC.pdf',
      size: 1204000,
      type: 'application/pdf',
      url: '#',
      timestamp: '2024-03-01',
      status: 'verified',
    },
    {
      id: 'f2',
      name: 'UNZA_Admission_Letter.pdf',
      size: 850000,
      type: 'application/pdf',
      url: '#',
      timestamp: '2024-03-01',
      status: 'verified',
    },
    {
      id: 'f4',
      name: 'Property_Audit_Walkthrough.mp4',
      size: 45000000,
      type: 'video/mp4',
      url: '#',
      timestamp: '2024-03-12',
      status: 'verified',
    },
    {
      id: 'f3',
      name: 'Marshlands_Lease_Draft.docx',
      size: 45000,
      type: 'application/msword',
      url: '#',
      timestamp: '2024-03-10',
      status: 'verified',
    },
  ];

  const [vaultFiles, setVaultFiles] = useState<FileNode[]>(() =>
    user.vault && user.vault.length ? user.vault : defaultVault,
  );

  useEffect(() => {
    setVaultFiles(user.vault && user.vault.length ? user.vault : defaultVault);
  }, [user.vault]);

  const handleFileUpload = (file: FileNode) => {
    const next = [file, ...vaultFiles];
    setVaultFiles(next);
    if (onUpdateUser) onUpdateUser({ vault: next });
    alert('V-SEC: File synced to your personal Vault.');
  };

  const handleRemoveFile = (id: string) => {
    const next = vaultFiles.filter((f) => f.id !== id);
    setVaultFiles(next);
    if (onUpdateUser) onUpdateUser({ vault: next });
  };

  const stats = [
    { label: 'Aura Syncs', value: user.syncs || '1.2K' },
    { label: 'Drops', value: '42' },
    { label: 'Aura Score', value: user.aura },
  ];

  const handleDownload = (fileId: string) => {
    // eslint-disable-line @typescript-eslint/no-unused-vars
    alert(`V-SEC: Securely decrypting ${fileId}... Syncing with local file registry.`);
  };

  const isOwnProfile = user.id === currentUser.id;
  const isStudent = user.role === Role.STUDENT;

  const handleAvatarClick = () => {
    if (isOwnProfile && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUpdateUser) {
      setIsUploadingAvatar(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpdateUser({ avatar: base64String });
        setIsUploadingAvatar(false);
        alert('V-SEC: Profile node updated with new visual identification.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = (media?: string, text?: string) => {
    const newPost: Post = {
      id: Date.now().toString(),
      authorId: user.id,
      authorName: user.name,
      content: text || '',
      image: media && media.includes('video') ? undefined : media,
      video: media && media.includes('video') ? media : undefined,
      likes: 0,
      date: new Date().toISOString(),
    };

    setPosts((prev) => [newPost, ...prev]);
    setShowPostCreator(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 pb-32 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
        <div className="relative group">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div
            onClick={handleAvatarClick}
            className={`w-32 h-32 md:w-40 md:h-40 rounded-full p-1 orange-gradient ring-4 ring-orange-500/20 group-hover:scale-105 transition-transform duration-500 shadow-2xl overflow-hidden relative ${isOwnProfile ? 'cursor-pointer' : ''}`}
          >
            <div className="w-full h-full rounded-full bg-black border-4 border-black overflow-hidden flex items-center justify-center text-4xl font-black">
              {user.avatar ? (
                <img src={user.avatar} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0)
              )}
            </div>

            {isOwnProfile && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                <span className="text-white text-xs font-black uppercase tracking-widest">
                  {isUploadingAvatar ? 'Syncing...' : 'Change Node'}
                </span>
              </div>
            )}

            {isUploadingAvatar && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[#ff6b00] border-t-transparent animate-spin rounded-full" />
              </div>
            )}
          </div>
          <div className="absolute -bottom-2 right-4 glass px-3 py-1 rounded-full border border-white/10 text-[8px] font-black text-[#ff6b00] uppercase tracking-widest shadow-xl">
            ✓ VERIFIED
          </div>
        </div>
        <div className="flex-1 space-y-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">
              {user.name}
            </h2>
            <div className="flex gap-2 justify-center">
              {isOwnProfile ? (
                <>
                  <button
                    onClick={() => setShowPostCreator(true)}
                    className="orange-gradient px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:brightness-110 active:scale-95 transition-all"
                  >
                    + Post
                  </button>
                  <button className="glass px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all">
                    Edit Bio
                  </button>
                  <button
                    onClick={handleAvatarClick}
                    className="orange-gradient px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:brightness-110 active:scale-95 transition-all"
                  >
                    Change Pic
                  </button>
                  {!user.verified && (
                    <button
                      onClick={() => {
                        if (onUpdateUser) {
                          onUpdateUser({ verified: true });
                          alert('Account marked verified.');
                        } else {
                          alert('Account verification cannot be updated here.');
                        }
                      }}
                      className="glass px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all"
                    >
                      Verify Account
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsSynced(!isSynced)}
                    className={`px-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isSynced ? 'glass border border-white/10' : 'orange-gradient shadow-lg shadow-orange-500/20'}`}
                  >
                    {isSynced ? 'Synced' : 'Sync Aura'}
                  </button>
                  <button className="glass px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all">
                    DM
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="flex justify-center md:justify-start gap-10">
            {stats.map((s) => (
              <div key={s.label} className="text-center md:text-left">
                <p className="text-2xl font-black italic tracking-tighter">{s.value}</p>
                <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mt-1">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold tracking-tight">
              {user.school || 'Platform Architect'}
            </p>
            <p className="text-xs text-gray-400 max-w-md leading-relaxed">
              {user.bio ||
                'Staying different in the Zambian student ecosystem. Catch me at the Oasis Lounge or grinding for high aura. 🇿🇲🔥'}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 pt-4">
        <div className="flex justify-center gap-8 md:gap-12 mb-8 overflow-x-auto scrollbar-hide">
          {[
            { id: 'grid', label: 'Drops', icon: '📱' },
            { id: 'vault', label: 'Vault', icon: '🛡️', visible: isOwnProfile },
            {
              id: 'assets',
              label: user.role === Role.OWNER ? 'Cribs' : 'Assets',
              icon: '🏠',
              visible: !isStudent,
            },
            { id: 'payments', label: 'Payments', icon: '💳', visible: isOwnProfile },
          ]
            .filter((t) => t.visible !== false)
            .map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-4 text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${activeTab === tab.id ? 'text-[#ff6b00]' : 'text-gray-500 hover:text-white'}`}
              >
                <span>{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 orange-gradient rounded-full" />
                )}
              </button>
            ))}
        </div>

        <div className="animate-in fade-in duration-300">
          {activeTab === 'vault' ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center px-4 mb-2">
                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  Synced Verification Nodes
                </h3>
                <span className="text-[8px] font-mono text-gray-700">AES-256 E2E PROTECTED</span>
              </div>

              <div className="mb-4">
                <FileUploadZone
                  onComplete={handleFileUpload}
                  label="Upload to Vault"
                  accept="*/*"
                />
              </div>

              {vaultFiles.map((file) => (
                <div
                  key={file.id}
                  className="glass p-6 rounded-[32px] border border-white/5 flex items-center justify-between hover:bg-white/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl orange-gradient flex items-center justify-center text-xl shadow-lg shadow-orange-500/20">
                      {file.type && file.type.startsWith && file.type.startsWith('video/')
                        ? '🎬'
                        : '📄'}
                    </div>
                    <div>
                      <p className="font-bold text-sm tracking-tight">{file.name}</p>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
                        {file.size && file.size > 0
                          ? (file.size / 1024 / 1024).toFixed(2) + ' MB'
                          : ''}{' '}
                        • {file.timestamp}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="px-3 py-1 rounded-lg bg-green-500/10 text-green-500 text-[8px] font-black uppercase flex items-center gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                      Verified
                    </div>
                    <a
                      href={file.url}
                      download={file.name}
                      className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center text-xs hover:bg-white/10"
                    >
                      ⬇️
                    </a>
                    <button
                      onClick={() => handleRemoveFile(file.id)}
                      className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center text-xs hover:bg-white/10"
                    >
                      ✖
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'payments' ? (
            <div className="space-y-4">
              {/* Transaction history will be loaded from API */}
              <p className="text-gray-500 text-center py-8">No transactions to display</p>
            </div>
          ) : (
            <div className="space-y-4">
              {isOwnProfile && (
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => setShowPostCreator(true)}
                    className="orange-gradient px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:brightness-110 active:scale-95 transition-all"
                  >
                    + New Post
                  </button>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2 md:gap-4">
                {posts.length > 0
                  ? posts.map((post) => (
                      <div
                        key={post.id}
                        className="aspect-square bg-white/5 rounded-2xl md:rounded-[32px] overflow-hidden group relative cursor-pointer shadow-xl"
                      >
                        {post.image || post.video ? (
                          <img
                            src={post.image || post.video}
                            className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-orange-500/20 to-purple-500/20 flex items-center justify-center">
                            <span className="text-white/60 text-xs font-black uppercase tracking-widest">
                              {post.content ? 'Text Post' : 'No Media'}
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                  : [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                      <div
                        key={i}
                        className="aspect-square bg-white/5 rounded-2xl md:rounded-[32px] overflow-hidden group relative cursor-pointer shadow-xl"
                      >
                        <img
                          src={`https://picsum.photos/seed/profile${user.id}${i}/500/500`}
                          className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                        />
                      </div>
                    ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Post Creator Modal */}
      {showPostCreator && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/90 border border-white/10 rounded-[32px] p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white">Create Post</h3>
              <button
                onClick={() => setShowPostCreator(false)}
                className="text-white/60 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-white text-sm font-black uppercase tracking-widest mb-2">
                  Caption
                </label>
                <textarea
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-white/40 focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="What's happening?"
                  rows={3}
                  id="postCaption"
                />
              </div>

              <div>
                <label className="block text-white text-sm font-black uppercase tracking-widest mb-2">
                  Media (Optional)
                </label>
                <FileUploadZone
                  onComplete={(file) => {
                    const caption =
                      (document.getElementById('postCaption') as HTMLTextAreaElement)?.value || '';
                    handleCreatePost(file.url, caption);
                  }}
                  label="Upload Image or Video"
                  accept="image/*,video/*"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    const caption =
                      (document.getElementById('postCaption') as HTMLTextAreaElement)?.value || '';
                    if (caption.trim()) {
                      handleCreatePost('', caption);
                    } else {
                      alert('Please add a caption or upload media');
                    }
                  }}
                  className="flex-1 orange-gradient px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:brightness-110 active:scale-95 transition-all"
                >
                  Post
                </button>
                <button
                  onClick={() => setShowPostCreator(false)}
                  className="flex-1 glass px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileView;
