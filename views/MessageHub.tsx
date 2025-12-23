
import React, { useState, useRef, useEffect } from 'react';
import { User, Conversation, Message, Role, FileNode } from '../types';
import FileUploadZone from '../components/FileUploadZone';

interface MessageHubProps {
  user: User;
  onOpenProfile: (u: any) => void;
  initialTargetUser?: User | null;
}

const MessageHub: React.FC<MessageHubProps> = ({ user, onOpenProfile, initialTargetUser }) => {
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [activeCall, setActiveCall] = useState<{ type: 'voice' | 'video'; status: 'calling' | 'connected' } | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [showFileUploader, setShowFileUploader] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recordingInterval = useRef<any>(null);
  const callInterval = useRef<any>(null);

  const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN;

  const [conversations, setConversations] = useState<Conversation[]>([
    { id: 'c1', type: 'group', name: 'The Oasis Lounge 🏘️', unreadCount: 3, participants: ['u1', 'u2', 'u3'], lastMessage: 'Anyone for Hungry Lion later?' },
    { id: 'c2', type: 'private', name: 'Quick Agent Phiri 🤝', unreadCount: 0, participants: ['u1', 'agent1'], lastMessage: 'Gig confirmed for 2PM.' },
    { id: 'c3', type: 'private', name: 'Gift K. 👤', unreadCount: 1, participants: ['u1', 'u4'], lastMessage: 'Yo, did you lock in the room?' },
    ...(isAdmin ? [
      { id: 'inq1', type: 'private', name: 'Support Request #8821', unreadCount: 1, participants: ['u1', 'admin'], lastMessage: 'Payment pending for 2 hours.' }
    ] : [])
  ] as Conversation[]);

  const [messages, setMessages] = useState<Record<string, Message[]>>({
    'c1': [
      { id: 'm1', senderId: 'u2', text: 'Study room is open!', timestamp: '10:00 AM', status: 'read' },
      { id: 'm2', senderId: 'u1', text: 'Bet, see you there.', timestamp: '10:05 AM', status: 'read' },
    ],
    'c2': [
      { id: 'ma1', senderId: 'agent1', text: 'V-SEC: Secure sync established. How can I assist your residency today?', timestamp: '09:00 AM', status: 'read' }
    ],
    'inq1': [
      { id: 'mq1', senderId: 'u1', text: 'Hello, I sent K500 via EcoCash but it is still pending.', timestamp: '09:00 AM', status: 'read' }
    ]
  });

  useEffect(() => {
    if (initialTargetUser) {
      // Find if conversation already exists
      const existingConv = conversations.find(c => 
        c.type === 'private' && c.participants.includes(initialTargetUser.id)
      );

      if (existingConv) {
        setActiveChat(existingConv);
      } else {
        // Create a temporary conversation node
        const newConv: Conversation = {
          id: `temp-${initialTargetUser.id}`,
          type: 'private',
          name: initialTargetUser.name,
          unreadCount: 0,
          participants: [user.id, initialTargetUser.id],
          avatar: initialTargetUser.avatar
        };
        setConversations(prev => [newConv, ...prev]);
        setActiveChat(newConv);
        
        // Add welcome message from agent
        if (initialTargetUser.role === Role.AGENT) {
          setMessages(prev => ({
            ...prev,
            [newConv.id]: [{
              id: 'sys-1',
              senderId: initialTargetUser.id,
              text: `Greetings ${user.name.split(' ')[0]}. V-SEC Secure Session established for property inquiries.`,
              timestamp: 'Just now',
              status: 'delivered'
            }]
          }));
        }
      }
    }
  }, [initialTargetUser, user.id, user.name]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChat]);

  const addMessage = (chatId: string, msg: Message) => {
    setMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), msg]
    }));
  };

  const handleSendMessage = (attachment?: FileNode) => {
    if (!inputText.trim() && !attachment && !isRecording) return;
    
    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: user.id,
      text: inputText,
      timestamp: 'Just now',
      status: 'sent',
      attachment: attachment
    };
    
    if (activeChat) {
      addMessage(activeChat.id, newMsg);
      setInputText('');
      setShowFileUploader(false);
    }
  };

  const handleDownload = (file: FileNode) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    alert(`V-SEC: Securely retrieving node ${file.name} from encrypted storage...`);
  };

  const startRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
  };

  const stopRecording = (cancel = false) => {
    setIsRecording(false);
    clearInterval(recordingInterval.current);
    if (!cancel && activeChat) {
      const newMsg: Message = {
        id: Date.now().toString(),
        senderId: user.id,
        timestamp: 'Just now',
        status: 'sent',
        voiceUrl: 'mock_voice_url',
        duration: recordingTime
      };
      addMessage(activeChat.id, newMsg);
    }
    setRecordingTime(0);
  };

  const initiateCall = async (type: 'voice' | 'video') => {
    setActiveCall({ type, status: 'calling' });
    setCallDuration(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === 'video' });
      setTimeout(() => {
        setActiveCall({ type, status: 'connected' });
        if (videoRef.current && type === 'video') {
          videoRef.current.srcObject = stream;
        }
        callInterval.current = setInterval(() => setCallDuration(prev => prev + 1), 1000);
      }, 3000);
    } catch (e) {
      alert("V-SEC: Media access denied for secure sync.");
      setActiveCall(null);
    }
  };

  const endCall = () => {
    if (activeCall && activeChat) {
      const newMsg: Message = {
        id: Date.now().toString(),
        senderId: user.id,
        timestamp: 'Just now',
        status: 'sent',
        callLog: { type: activeCall.type, duration: callDuration, status: 'completed' }
      };
      addMessage(activeChat.id, newMsg);
    }
    setActiveCall(null);
    clearInterval(callInterval.current);
  };

  const shareLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (activeChat) {
          const newMsg: Message = {
            id: Date.now().toString(),
            senderId: user.id,
            timestamp: 'Just now',
            status: 'sent',
            location: { lat: pos.coords.latitude, lng: pos.coords.longitude, address: 'Near Lusaka Central' }
          };
          addMessage(activeChat.id, newMsg);
        }
      },
      () => alert("V-SEC: Geolocation node sync failed.")
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-[#050505] animate-in fade-in duration-500">
      <div className={`w-full md:w-80 border-r border-white/5 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-white/5">
          <h2 className="text-2xl font-black italic tracking-tighter uppercase">Inbound Sync</h2>
          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Vernah Secure Comms</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => setActiveChat(conv)}
              className={`w-full p-4 rounded-3xl flex items-center gap-4 transition-all border ${
                activeChat?.id === conv.id ? 'orange-gradient border-transparent text-white' : 'glass border-white/5 hover:bg-white/5'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-gray-800 shrink-0 flex items-center justify-center font-black border border-white/10 shadow-inner">
                {conv.type === 'group' ? '🏘️' : conv.id.startsWith('inq') ? '🎫' : conv.name.charAt(0)}
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-sm font-bold truncate tracking-tight">{conv.name}</span>
                  {conv.unreadCount > 0 && <span className="w-4 h-4 rounded-full bg-white text-black text-[8px] flex items-center justify-center font-black shadow-lg">{conv.unreadCount}</span>}
                </div>
                <p className={`text-[10px] truncate uppercase font-black tracking-widest opacity-60`}>{conv.lastMessage || 'Start new sync...'}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeChat ? (
        <div className="flex-1 flex flex-col relative h-full">
          <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between z-10 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <button onClick={() => setActiveChat(null)} className="md:hidden w-8 h-8 rounded-full glass flex items-center justify-center">←</button>
              <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onOpenProfile({ name: activeChat.name, role: activeChat.type === 'group' ? 'GROUP' : 'USER' })}>
                <div className="w-10 h-10 rounded-full orange-gradient flex items-center justify-center border border-white/10 shadow-lg">
                   {activeChat.type === 'group' ? '🏘️' : activeChat.id.startsWith('inq') ? '🎫' : '👤'}
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight italic group-hover:text-[#ff6b00] transition-colors">{activeChat.name}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <p className="text-[9px] text-green-500/80 font-black uppercase tracking-widest">Secure Tunnel Active</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => initiateCall('voice')} className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all">📞</button>
              <button onClick={() => initiateCall('video')} className="w-10 h-10 rounded-xl glass border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all">📹</button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col scrollbar-hide">
            {(messages[activeChat.id] || []).map((msg, i) => (
              <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2`}>
                <div className={`max-w-[80%] p-4 rounded-[28px] text-sm leading-relaxed shadow-xl ${
                  msg.senderId === user.id 
                    ? 'orange-gradient text-white rounded-tr-none shadow-orange-500/10' 
                    : 'glass text-gray-200 border border-white/10 rounded-tl-none'
                }`}>
                  {msg.text && <div>{msg.text}</div>}
                  
                  {msg.voiceUrl && (
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">▶️</button>
                      <div className="flex-1 h-1 bg-white/10 rounded-full relative"><div className="absolute inset-0 bg-white/40 w-1/3 rounded-full" /></div>
                      <span className="text-[10px] font-black">{formatTime(msg.duration || 0)}</span>
                    </div>
                  )}

                  {msg.attachment && (
                    <div className="mt-4 glass bg-black/40 p-5 rounded-2xl border border-white/10 flex flex-col gap-4 overflow-hidden">
                      {msg.attachment.type.startsWith('video/') ? (
                        <video src={msg.attachment.url} controls className="w-full rounded-xl bg-black aspect-video shadow-2xl" />
                      ) : (
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl orange-gradient flex items-center justify-center text-2xl shadow-lg">📄</div>
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[150px]">{msg.attachment.name}</span>
                            <span className="text-[8px] text-white/40 uppercase tracking-widest mt-0.5">V-SEC ENCRYPTED NODE</span>
                          </div>
                        </div>
                      )}
                      <button 
                        onClick={() => handleDownload(msg.attachment!)}
                        className="w-full py-3 rounded-xl glass border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                      >
                        <span>⬇️</span> Download Node
                      </button>
                    </div>
                  )}

                  {msg.location && (
                    <div className="space-y-3">
                       <div className="w-full h-32 rounded-2xl bg-gray-800 overflow-hidden relative border border-white/10">
                          <div className="absolute inset-0 flex items-center justify-center text-2xl opacity-50 grayscale">🗺️</div>
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-orange-500 rounded-full animate-ping" />
                       </div>
                       <div className="flex justify-between items-center gap-4">
                          <p className="text-[10px] font-black uppercase tracking-widest truncate">{msg.location.address}</p>
                          <button className="text-[10px] font-black text-[#ff6b00] underline uppercase tracking-widest shrink-0">Open Maps</button>
                       </div>
                    </div>
                  )}

                  {msg.callLog && (
                    <div className="flex items-center gap-4 py-1">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${msg.callLog.status === 'missed' ? 'bg-red-500/20' : 'bg-white/10'}`}>
                          {msg.callLog.type === 'video' ? '📹' : '📞'}
                       </div>
                       <div>
                          <p className="text-[10px] font-black uppercase tracking-widest">{msg.callLog.type} Call {msg.callLog.status}</p>
                          <p className="text-[8px] text-gray-500 font-black uppercase tracking-[0.2em]">{formatTime(msg.callLog.duration || 0)} Sync</p>
                       </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1.5 px-2">
                  <span className="text-[8px] text-gray-600 uppercase font-black tracking-widest">{msg.timestamp}</span>
                  {msg.senderId === user.id && <span className="text-[#ff6b00] text-[8px]">✓✓</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-black/40 backdrop-blur-xl border-t border-white/5 space-y-4">
            {isRecording ? (
              <div className="flex items-center justify-between bg-red-500/10 border border-red-500/30 p-4 rounded-3xl animate-pulse">
                <div className="flex items-center gap-4">
                   <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                   <span className="text-sm font-black text-red-500 uppercase tracking-widest">RECORDING {formatTime(recordingTime)}</span>
                </div>
                <div className="flex gap-4">
                   <button onClick={() => stopRecording(true)} className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Cancel</button>
                   <button onClick={() => stopRecording()} className="text-[10px] font-black text-red-500 uppercase tracking-widest">Stop & Send</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-4">
                <div className="relative">
                  <button onClick={() => setShowFileUploader(!showFileUploader)} className={`w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-xl hover:bg-white/5 transition-all ${showFileUploader ? 'orange-gradient' : ''}`}>📎</button>
                  {showFileUploader && (
                    <div className="absolute bottom-20 left-0 w-64 z-[100] animate-in slide-in-from-bottom-4">
                      <FileUploadZone 
                        label="Inject Video/File" 
                        accept="video/*,image/*,application/pdf"
                        onComplete={(file) => handleSendMessage(file)} 
                      />
                    </div>
                  )}
                </div>
                <button onClick={shareLocation} className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-xl hover:bg-white/5 transition-all">📍</button>
                <div className="flex-1 relative">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Broadcast to hub..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] text-sm font-bold shadow-inner"
                  />
                </div>
                <button onMouseDown={startRecording} className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-xl hover:bg-white/5 transition-all">🎙️</button>
                <button onClick={() => handleSendMessage()} className="w-14 h-14 rounded-2xl orange-gradient flex items-center justify-center text-xl shadow-xl shadow-orange-500/20 active:scale-90 transition-all">🚀</button>
              </div>
            )}
            <p className="text-[8px] text-gray-800 font-black uppercase tracking-[0.4em] text-center">V-SEC PEER-TO-PEER ENCRYPTION ACTIVE</p>
          </div>

          {activeCall && (
            <div className="fixed inset-0 z-[500] bg-black flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-500">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-600/10 via-black to-black opacity-50" />
               <div className="relative z-10 w-full max-w-lg aspect-video glass rounded-[48px] border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl">
                  {activeCall.type === 'video' && activeCall.status === 'connected' ? (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover scale-x-[-1]" />
                  ) : (
                    <div className="text-center space-y-6">
                       <div className="w-32 h-32 rounded-full orange-gradient mx-auto flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-white/10 animate-pulse">{activeChat.name.charAt(0)}</div>
                       <h2 className="text-3xl font-black italic tracking-tighter uppercase">{activeChat.name}</h2>
                       <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-[0.4em]">
                          {activeCall.status === 'calling' ? 'ESTABLISHING SYNC...' : `SECURE NODE CONNECTED • ${formatTime(callDuration)}`}
                       </p>
                    </div>
                  )}
               </div>
               <div className="mt-16 flex items-center gap-10 relative z-10">
                  <button className="w-20 h-20 rounded-full glass border border-white/10 flex items-center justify-center text-2xl hover:bg-white/5">🔇</button>
                  <button onClick={endCall} className="w-24 h-24 rounded-full bg-red-500 flex items-center justify-center text-3xl shadow-2xl shadow-red-500/30 hover:scale-110 active:scale-90 transition-all">📵</button>
                  <button className="w-20 h-20 rounded-full glass border border-white/10 flex items-center justify-center text-2xl hover:bg-white/5">🔉</button>
               </div>
               <div className="mt-12 space-y-4 text-center relative z-10">
                  <div className="inline-block px-6 py-2 rounded-full border border-green-500/20 bg-green-500/5"><span className="text-[10px] font-black text-green-500 uppercase tracking-widest">RSA-4096-AES PROTOCOL</span></div>
                  <p className="text-[8px] text-gray-600 font-black uppercase tracking-[0.5em]">STAY DIFFERENT.</p>
               </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6 opacity-40">
          <div className="w-24 h-24 rounded-full glass border border-white/10 flex items-center justify-center text-5xl">📡</div>
          <div><h3 className="text-2xl font-black italic uppercase tracking-tighter">Comms Offline</h3><p className="text-[10px] font-black uppercase tracking-[0.3em] mt-1 text-gray-500">Select a sync node to begin transmission</p></div>
        </div>
      )}
    </div>
  );
};

export default MessageHub;
