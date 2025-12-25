import React, { useState, useRef, useEffect } from 'react';
import { User, Conversation, Message, Role, FileNode } from '../types';
import FileUploadZone from '../components/FileUploadZone';

interface MessageHubProps {
  user: User;
  initialTargetUser?: User | null;
}

const MessageHub: React.FC<MessageHubProps> = ({ user, initialTargetUser }) => {
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showFileUploader, setShowFileUploader] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN;

  // Message Channels/Tannels Data Structure
  const [channels, setChannels] = useState([
    {
      id: 'general',
      name: 'General Channel',
      type: 'public',
      memberCount: 156,
      lastActivity: '2 min ago',
      unreadCount: 0,
    },
    {
      id: 'campus-life',
      name: 'Campus Life',
      type: 'public',
      memberCount: 89,
      lastActivity: '5 min ago',
      unreadCount: 3,
    },
    {
      id: 'housing',
      name: 'Housing & Accommodation',
      type: 'public',
      memberCount: 234,
      lastActivity: '1 min ago',
      unreadCount: 1,
    },
    {
      id: 'study-groups',
      name: 'Study Groups',
      type: 'public',
      memberCount: 67,
      lastActivity: '10 min ago',
      unreadCount: 0,
    },
    ...(isAdmin
      ? [
          {
            id: 'admin-only',
            name: 'Admin Channel',
            type: 'private',
            memberCount: 5,
            lastActivity: '30 min ago',
            unreadCount: 2,
          },
        ]
      : []),
  ]);

  const [channelMessages, setChannelMessages] = useState<Record<string, Message[]>>({
    general: [
      {
        id: 'ch1',
        senderId: 'u2',
        text: 'Hey everyone! Welcome to the general channel!',
        timestamp: '10:00 AM',
        status: 'read',
      },
    ],
    'campus-life': [
      {
        id: 'ch2',
        senderId: 'u3',
        text: 'Anyone going to the campus event tonight?',
        timestamp: '9:45 AM',
        status: 'read',
      },
    ],
    housing: [
      {
        id: 'ch3',
        senderId: 'u1',
        text: 'Looking for roommates near UNZA',
        timestamp: '9:30 AM',
        status: 'read',
      },
    ],
    'study-groups': [
      {
        id: 'ch4',
        senderId: 'u4',
        text: 'Study group for CS 201 at 3PM today',
        timestamp: '9:15 AM',
        status: 'read',
      },
    ],
    'admin-only': [
      {
        id: 'ch5',
        senderId: 'admin',
        text: 'System maintenance scheduled for tonight',
        timestamp: '8:00 AM',
        status: 'read',
      },
    ],
  });

  const [activeChannel, setActiveChannel] = useState<string | null>(null);

  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'c1',
      type: 'group',
      name: 'The Oasis Lounge 🏘️',
      unreadCount: 3,
      participants: ['u1', 'u2', 'u3'],
      lastMessage: 'Anyone for Hungry Lion later?',
    },
    {
      id: 'c2',
      type: 'private',
      name: 'Quick Agent Phiri 🤝',
      unreadCount: 0,
      participants: ['u1', 'agent1'],
      lastMessage: 'Gig confirmed for 2PM.',
    },
    {
      id: 'c3',
      type: 'private',
      name: 'Gift K. 👤',
      unreadCount: 1,
      participants: ['u1', 'u4'],
      lastMessage: 'Yo, did you lock in the room?',
    },
    ...(isAdmin
      ? [
          {
            id: 'inq1',
            type: 'private',
            name: 'Support Request #8821',
            unreadCount: 1,
            participants: ['u1', 'admin'],
            lastMessage: 'Payment pending for 2 hours.',
          },
        ]
      : []),
  ] as Conversation[]);

  const [messages, setMessages] = useState<Record<string, Message[]>>({
    c1: [
      {
        id: 'm1',
        senderId: 'u2',
        text: 'Study room is open!',
        timestamp: '10:00 AM',
        status: 'read',
      },
      {
        id: 'm2',
        senderId: 'u1',
        text: 'Bet, see you there.',
        timestamp: '10:05 AM',
        status: 'read',
      },
    ],
    c2: [
      {
        id: 'ma1',
        senderId: 'agent1',
        text: 'V-SEC: Secure sync established. How can I assist your residency today?',
        timestamp: '09:00 AM',
        status: 'read',
      },
    ],
    inq1: [
      {
        id: 'mq1',
        senderId: 'u1',
        text: 'Hello, I sent K500 via EcoCash but it is still pending.',
        timestamp: '09:00 AM',
        status: 'read',
      },
    ],
  });

  useEffect(() => {
    if (initialTargetUser) {
      // Find if conversation already exists
      const existingConv = conversations.find(
        (c) => c.type === 'private' && c.participants.includes(initialTargetUser.id),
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
          avatar: initialTargetUser.avatar,
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveChat(newConv);

        // Add welcome message from agent
        if (initialTargetUser.role === Role.AGENT) {
          setMessages((prev) => ({
            ...prev,
            [newConv.id]: [
              {
                id: 'sys-1',
                senderId: initialTargetUser.id,
                text: `Greetings ${user.name.split(' ')[0]}. V-SEC Secure Session established for property inquiries.`,
                timestamp: 'Just now',
                status: 'delivered',
              },
            ],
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
    setMessages((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), msg],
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
      attachment: attachment,
    };

    if (activeChat) {
      addMessage(activeChat.id, newMsg);
    } else if (activeChannel) {
      setChannelMessages((prev) => ({
        ...prev,
        [activeChannel]: [...(prev[activeChannel] || []), newMsg],
      }));

      // Update channel's last activity
      setChannels((prev) =>
        prev.map((channel) =>
          channel.id === activeChannel ? { ...channel, lastActivity: 'Just now' } : channel,
        ),
      );
    }
    setInputText('');
    setShowFileUploader(false);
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
    recordingInterval.current = setInterval(() => setRecordingTime((prev) => prev + 1), 1000);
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
        duration: recordingTime,
      };
      addMessage(activeChat.id, newMsg);
    }
    setRecordingTime(0);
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
            location: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              address: 'Near Lusaka Central',
            },
          };
          addMessage(activeChat.id, newMsg);
        }
      },
      () => alert('V-SEC: Geolocation node sync failed.'),
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex bg-[#0a0a0a] animate-in fade-in duration-500">
      {/* Instagram-style Sidebar with Channels */}
      <div
        className={`w-full md:w-80 border-r border-[#2a2a2a] flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}
      >
        <div className="p-6 border-b border-[#2a2a2a]">
          <h2 className="text-xl font-bold text-white mb-2">Messages</h2>
          <p className="text-[#8e8e8e] text-sm">Vernah Secure Comms</p>
        </div>

        {/* Channels Section */}
        <div className="border-b border-[#2a2a2a]">
          <div className="px-4 py-3">
            <h3 className="text-sm font-semibold text-[#8e8e8e] uppercase tracking-wider">
              Channels
            </h3>
          </div>
          <div className="px-4 pb-3 space-y-1">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setActiveChannel(channel.id)}
                className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all ${
                  activeChannel === channel.id
                    ? 'bg-gradient-to-r from-[#ff6b00] to-[#ff8c00] text-white'
                    : 'hover:bg-[#1a1a1a] text-white'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                    channel.type === 'private'
                      ? 'bg-purple-500/20 text-purple-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  #
                </div>
                <div className="flex-1 text-left">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm truncate">{channel.name}</span>
                    {channel.unreadCount > 0 && (
                      <span className="w-2 h-2 bg-[#ff6b00] rounded-full" />
                    )}
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-gray-400">{channel.memberCount} members</span>
                    <span className="text-xs text-gray-500">{channel.lastActivity}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Conversations Section */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-[#8e8e8e] uppercase tracking-wider">
              Direct Messages
            </h3>
          </div>
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveChat(conv)}
              className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
                activeChat?.id === conv.id
                  ? 'bg-gradient-to-r from-[#ff6b00] to-[#ff8c00] text-white'
                  : 'hover:bg-[#1a1a1a] text-white'
              }`}
            >
              <div className="relative">
                <img
                  src={
                    conv.avatar ||
                    `https://ui-avatars.com/api/?name=${conv.name}&background=random&rounded=true`
                  }
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#ff6b00]"
                />
                {conv.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#ff6b00] rounded-full text-white text-xs flex items-center justify-center font-bold">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-white truncate">{conv.name}</span>
                  <span className="text-[#8e8e8e] text-xs">
                    {conv.lastMessage
                      ? new Date().toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>
                <p className="text-[#8e8e8e] text-sm truncate">
                  {conv.lastMessage || 'Start new sync...'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* WhatsApp-style Chat Area */}
      {activeChat || activeChannel ? (
        <div className="flex-1 flex flex-col bg-[#0b141a]">
          {/* Chat Header */}
          <div className="p-4 bg-[#1f2c3a] border-b border-[#2a2a2a] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActiveChat(null);
                  setActiveChannel(null);
                }}
                className="md:hidden text-white text-xl"
              >
                ←
              </button>
              <div className="flex items-center gap-3">
                {activeChannel ? (
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold ${
                      channels.find((c) => c.id === activeChannel)?.type === 'private'
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-blue-500/20 text-blue-400'
                    }`}
                  >
                    #
                  </div>
                ) : (
                  <img
                    src={
                      activeChat.avatar ||
                      `https://ui-avatars.com/api/?name=${activeChat.name}&background=random&rounded=true`
                    }
                    className="w-10 h-10 rounded-full object-cover border-2 border-[#ff6b00]"
                  />
                )}
                <div>
                  <h3 className="font-semibold text-white">
                    {activeChannel
                      ? channels.find((c) => c.id === activeChannel)?.name
                      : activeChat.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-500 text-xs">
                      {activeChannel
                        ? `${channels.find((c) => c.id === activeChannel)?.memberCount} members`
                        : 'Online'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-white hover:bg-[#2a2a2a] p-2 rounded-lg transition-colors">
                📞
              </button>
              <button className="text-white hover:bg-[#2a2a2a] p-2 rounded-lg transition-colors">
                📹
              </button>
              <button className="text-white hover:bg-[#2a2a2a] p-2 rounded-lg transition-colors">
                ℹ️
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col bg-[#e5ddd5]"
          >
            {(activeChannel
              ? channelMessages[activeChannel] || []
              : messages[activeChat.id] || []
            ).map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'} mb-4 animate-in slide-in-from-bottom-2`}
              >
                <div
                  className={`max-w-[70%] p-4 rounded-[20px] text-sm leading-relaxed shadow-lg ${
                    msg.senderId === user.id
                      ? 'bg-gradient-to-r from-[#0084ff] to-[#0056b3] text-white rounded-br-none'
                      : 'bg-white text-gray-800 rounded-bl-none'
                  }`}
                >
                  {msg.text && <div className="font-medium">{msg.text}</div>}

                  {msg.voiceUrl && (
                    <div className="flex items-center gap-2 mt-2">
                      <button className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
                        ▶️
                      </button>
                      <div className="flex-1 bg-gray-300 h-1 rounded-full relative">
                        <div className="absolute inset-0 bg-blue-500 w-1/3 rounded-full" />
                      </div>
                      <span className="text-xs text-gray-600 ml-2">
                        {formatTime(msg.duration || 0)}
                      </span>
                    </div>
                  )}

                  {msg.attachment && (
                    <div className="mt-3 bg-gray-100 p-4 rounded-2xl flex flex-col gap-3">
                      {msg.attachment.type.startsWith('video/') ? (
                        <video
                          src={msg.attachment.url}
                          controls
                          className="w-full rounded-xl bg-black aspect-video"
                        />
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl">
                            📄
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold text-gray-800 truncate">
                              {msg.attachment.name}
                            </span>
                            <span className="text-xs text-gray-500 mt-1">V-SEC ENCRYPTED</span>
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => handleDownload(msg.attachment!)}
                        className="mt-3 bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors"
                      >
                        Download
                      </button>
                    </div>
                  )}

                  {msg.location && (
                    <div className="mt-3 bg-gray-100 p-4 rounded-2xl">
                      <div className="w-full h-32 rounded-xl bg-gray-200 overflow-hidden relative border border-gray-300">
                        <div className="absolute inset-0 flex items-center justify-center text-2xl opacity-50">
                          🗺️
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-green-500 rounded-full animate-ping" />
                      </div>
                      <div className="flex justify-between items-center gap-4 mt-3">
                        <p className="font-medium text-gray-800 truncate">{msg.location.address}</p>
                        <button className="text-blue-500 text-sm font-medium hover:text-blue-600">
                          Open in Maps
                        </button>
                      </div>
                    </div>
                  )}

                  {msg.callLog && (
                    <div className="flex items-center gap-3 mt-2 py-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${msg.callLog.status === 'missed' ? 'bg-red-100 text-red-500' : 'bg-green-100 text-green-500'}`}
                      >
                        {msg.callLog.type === 'video' ? '📹' : '📞'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {msg.callLog.type} Call {msg.callLog.status}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatTime(msg.callLog.duration || 0)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">{msg.timestamp}</span>
                  {msg.senderId === user.id && <span className="text-xs text-blue-500">✓✓</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-[#f0f2f5] border-t border-[#2a2a2a] space-y-4">
            {isRecording ? (
              <div className="flex items-center justify-between bg-red-500/10 border border-red-500/30 p-4 rounded-2xl animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-sm font-medium text-red-500">
                    Recording {formatTime(recordingTime)}
                  </span>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => stopRecording(true)}
                    className="text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => stopRecording()}
                    className="bg-red-500 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Stop
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex gap-3">
                  <div className="relative">
                    <button
                      onClick={() => setShowFileUploader(!showFileUploader)}
                      className={`w-14 h-14 rounded-2xl bg-[#25d366] flex items-center justify-center text-white text-xl hover:bg-[#128c7e] transition-all ${showFileUploader ? 'bg-[#128c7e]' : ''}`}
                    >
                      📎
                    </button>
                    {showFileUploader && (
                      <div className="absolute bottom-20 left-0 w-64 z-[100] animate-in slide-in-from-bottom-4">
                        <FileUploadZone
                          label="Attach Media"
                          accept="video/*,image/*,application/pdf"
                          onComplete={(file) => handleSendMessage(file)}
                        />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={shareLocation}
                    className="w-14 h-14 rounded-2xl bg-[#25d366] flex items-center justify-center text-white text-xl hover:bg-[#128c7e] transition-all"
                  >
                    📍
                  </button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type a message..."
                      className="w-full bg-white rounded-full px-6 py-4 outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium shadow-sm"
                    />
                  </div>
                  <button
                    onMouseDown={startRecording}
                    className="w-14 h-14 rounded-2xl bg-[#25d366] flex items-center justify-center text-white text-xl hover:bg-[#128c7e] transition-all"
                  >
                    🎙️
                  </button>
                  <button
                    onClick={() => handleSendMessage()}
                    className="w-14 h-14 rounded-2xl bg-[#25d366] flex items-center justify-center text-white text-xl hover:bg-[#128c7e] transition-all transform active:scale-95"
                  >
                    🚀
                  </button>
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">End-to-end encrypted</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-center p-8">
          <div className="text-gray-400">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Select a conversation or channel</h3>
            <p className="text-sm">Choose a chat or channel to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageHub;
