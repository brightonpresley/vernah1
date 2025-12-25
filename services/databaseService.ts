import { User, Post, Conversation, Message } from '../types';

const API_BASE = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:4000/api';

// Database service for interacting with Neon database
class DatabaseService {
  // Users
  static async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${API_BASE}/users`);
      if (!response.ok) throw new Error('Failed to fetch users');
      return await response.json();
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  static async createUser(userData: Partial<User>): Promise<User> {
    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Failed to create user');
      return await response.json();
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async updateUser(id: string, userData: Partial<User>): Promise<User> {
    try {
      const response = await fetch(`${API_BASE}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Failed to update user');
      return await response.json();
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Posts
  static async getPosts(): Promise<Post[]> {
    try {
      const response = await fetch(`${API_BASE}/posts`);
      if (!response.ok) throw new Error('Failed to fetch posts');
      return await response.json();
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw error;
    }
  }

  static async createPost(postData: Partial<Post>): Promise<Post> {
    try {
      const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      if (!response.ok) throw new Error('Failed to create post');
      return await response.json();
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  }

  static async updatePost(id: string, postData: Partial<Post>): Promise<Post> {
    try {
      const response = await fetch(`${API_BASE}/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      if (!response.ok) throw new Error('Failed to update post');
      return await response.json();
    } catch (error) {
      console.error('Error updating post:', error);
      throw error;
    }
  }

  static async deletePost(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/posts/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete post');
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  }

  // Conversations
  static async getConversations(): Promise<Conversation[]> {
    try {
      const response = await fetch(`${API_BASE}/conversations`);
      if (!response.ok) throw new Error('Failed to fetch conversations');
      return await response.json();
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  }

  static async getMessages(conversationId: string): Promise<Message[]> {
    try {
      const response = await fetch(`${API_BASE}/messages/${conversationId}`);
      if (!response.ok) throw new Error('Failed to fetch messages');
      return await response.json();
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  }

  static async createMessage(messageData: Partial<Message>): Promise<Message> {
    try {
      const response = await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });
      if (!response.ok) throw new Error('Failed to create message');
      return await response.json();
    } catch (error) {
      console.error('Error creating message:', error);
      throw error;
    }
  }

  // Channels
  static async getChannels(): Promise<
    Array<{
      id: string;
      name: string;
      type: string;
      member_count: number;
      last_activity: string;
      unread_count: number;
      created_at: string;
      updated_at: string;
    }>
  > {
    try {
      const response = await fetch(`${API_BASE}/channels`);
      if (!response.ok) throw new Error('Failed to fetch channels');
      return await response.json();
    } catch (error) {
      console.error('Error fetching channels:', error);
      throw error;
    }
  }

  static async getChannelMessages(channelId: string): Promise<
    Array<{
      id: string;
      channel_id: string;
      sender_id: string;
      text: string;
      timestamp: string;
      status: string;
      created_at: string;
    }>
  > {
    try {
      const response = await fetch(`${API_BASE}/channel-messages/${channelId}`);
      if (!response.ok) throw new Error('Failed to fetch channel messages');
      return await response.json();
    } catch (error) {
      console.error('Error fetching channel messages:', error);
      throw error;
    }
  }

  static async createChannelMessage(
    channelId: string,
    messageData: {
      sender_id: string;
      text: string;
      timestamp: string;
      status: string;
    },
  ): Promise<{
    id: string;
    channel_id: string;
    sender_id: string;
    text: string;
    timestamp: string;
    status: string;
    created_at: string;
  }> {
    try {
      const response = await fetch(`${API_BASE}/channel-messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId, ...messageData }),
      });
      if (!response.ok) throw new Error('Failed to create channel message');
      return await response.json();
    } catch (error) {
      console.error('Error creating channel message:', error);
      throw error;
    }
  }
}

export default DatabaseService;
