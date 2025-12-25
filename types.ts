export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  ECOCASH_MANAGER = 'ECOCASH_MANAGER',
  OWNER = 'OWNER',
  AGENT = 'AGENT',
  STUDENT = 'STUDENT',
  HOUSE_CHAT_ADMIN = 'HOUSE_CHAT_ADMIN',
}

export interface User {
  id: string;
  email: string;
  password?: string; // For simulation
  studentId?: string; // For Student ID login
  phone?: string;
  role: Role;
  name: string;
  aura: number;
  bio?: string;
  school?: string;
  avatar?: string;
  vault?: FileNode[];
  /** Whether the account has completed verification (email/ID) */
  verified?: boolean;
  walletBalance: number;
  syncs?: number;
}

export interface FileNode {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  timestamp: string;
  status: 'syncing' | 'verified' | 'failed';
  progress?: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName?: string;
  text?: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  attachment?: FileNode;
  voiceUrl?: string;
  duration?: number;
  location?: { lat: number; lng: number; address?: string };
  callLog?: {
    type: 'voice' | 'video';
    duration?: number;
    status: 'missed' | 'completed' | 'declined';
  };
}

export interface IssueReport {
  id: string;
  studentId: string;
  studentName: string;
  houseId: string;
  type: 'Maintenance' | 'Security' | 'Payment' | 'Emergency';
  description: string;
  status: 'pending' | 'resolved' | 'ignored';
  timestamp: string;
}

export interface Conversation {
  id: string;
  type: 'private' | 'group';
  name: string;
  lastMessage?: string;
  unreadCount: number;
  participants: string[];
  avatar?: string;
  houseId?: string; // For group chats
}

export interface RepresentationRequest {
  id: string;
  agentId: string;
  agentName: string;
  houseId: string;
  houseName: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

export interface BoardingHouse {
  id: string;
  name: string;
  ownerId: string;
  price: number;
  location: string;
  schoolProximity: string;
  amenities: string[];
  rules: string[];
  occupancy: number;
  maxOccupancy: number;
  aura: number;
  views: number;
  images: string[];
  status: 'pending' | 'active' | 'rejected' | 'flagged';
  approvedAgents?: string[];
  residents?: string[];
}

export interface MarketplaceItem {
  id: string;
  name: string;
  price: number;
  vendor: string;
  sellerId: string;
  image: string;
  category: 'food' | 'gadget' | 'books' | 'other';
  auraRating: number;
  specs?: Record<string, string>;
  availableColors?: string[];
  availableSizes?: string[];
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'debit' | 'credit';
  amount: number;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  date: string;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole?: Role;
  content: string;
  timestamp: string;
  likes: number;
  replies?: Comment[];
  parentId?: string;
  entityType: 'post' | 'marketplace' | 'housing';
  entityId: string;
}

export interface Share {
  id: string;
  userId: string;
  entityType: 'post' | 'marketplace' | 'housing';
  entityId: string;
  platform: 'whatsapp' | 'facebook' | 'twitter' | 'copy' | 'email';
  timestamp: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorRole?: Role;
  content: string;
  image?: string;
  video?: string;
  likes: number;
  date: string;
  status?: 'pending' | 'active' | 'flagged' | 'rejected';
}

export interface Peep {
  id: string;
  authorId: string;
  authorName: string;
  media: string;
  mediaType: 'image' | 'video';
  timestamp: number;
  viewed: boolean;
}

export interface SchoolApplication {
  id: string;
  applicantName: string;
  schoolName: string;
  major: string;
  document?: FileNode;
  status: 'pending' | 'reviewing' | 'completed';
  timestamp: string;
}
