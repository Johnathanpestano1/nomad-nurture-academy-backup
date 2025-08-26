# Nomad Nurture Academy: Community Platform Integration
## Building a World-Class Communication Hub for Worldschooling Families

## Executive Summary

The community platform is the growth engine for Nomad Nurture Academy. By providing a free tier that creates value and connection, we build a flywheel where community members become paying customers. This comprehensive plan integrates real-time messaging, forum discussions, location-based meetups, and knowledge sharing - all within Replit's capabilities.

## Core Philosophy: Community-First Growth

### The Community Flywheel
1. **Free Community Access** → Builds trust and demonstrates value
2. **Meaningful Connections** → Parents find support and resources
3. **Educational Value** → Children benefit from peer interactions
4. **Subscription Conversion** → Families upgrade for premium features
5. **Alumni Retention** → Previous customers remain engaged advocates

### Membership Tiers & Access Control

**Free Community Members:**
- Join community forums and discussions
- Browse member profiles and locations
- Access basic meetup listings
- View shared resources and experiences
- Limited direct messaging (5 messages/month)

**Paid Subscribers (Active):**
- Full community access and features
- Unlimited direct messaging
- Create and host meetups
- Share photos and stories
- Access premium content channels
- Priority support and featured posts

**Alumni (12-month grace period):**
- Retain full community access
- Cannot create new subscription-only content
- Maintain existing connections and conversations
- Gradual feature reduction leading to conversion

## Technical Architecture for Replit Implementation

### Database Schema Extensions

```sql
-- Community Members and Access Control
CREATE TABLE community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  membership_type VARCHAR(20) NOT NULL, -- 'free', 'paid', 'alumni'
  membership_status VARCHAR(20) DEFAULT 'active', -- 'active', 'suspended', 'banned'
  
  -- Profile information
  display_name VARCHAR(100) NOT NULL,
  bio TEXT,
  current_location VARCHAR(100),
  children_ages INTEGER[],
  interests TEXT[],
  expertise_areas TEXT[], -- Areas parent can help others with
  
  -- Privacy settings
  profile_visibility VARCHAR(20) DEFAULT 'community', -- 'public', 'community', 'connections'
  location_sharing BOOLEAN DEFAULT true,
  allow_direct_messages BOOLEAN DEFAULT true,
  
  -- Subscription tracking
  subscription_end_date DATE, -- For alumni grace period
  last_subscription_tier VARCHAR(20),
  
  -- Community metrics
  reputation_score INTEGER DEFAULT 0,
  helpful_votes INTEGER DEFAULT 0,
  community_contributions INTEGER DEFAULT 0,
  
  joined_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Forums and Discussion Categories
CREATE TABLE forum_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_emoji VARCHAR(10),
  color_theme VARCHAR(20),
  
  -- Access control
  required_membership VARCHAR(20) DEFAULT 'free', -- 'free', 'paid'
  is_location_based BOOLEAN DEFAULT false,
  
  -- Organization
  parent_category_id UUID REFERENCES forum_categories(id),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Forum Posts/Topics
CREATE TABLE forum_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES forum_categories(id) ON DELETE CASCADE,
  author_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  -- Content
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  content_type VARCHAR(20) DEFAULT 'text', -- 'text', 'question', 'resource', 'meetup'
  
  -- Metadata
  tags TEXT[],
  location VARCHAR(100), -- For location-specific posts
  featured BOOLEAN DEFAULT false, -- Premium feature
  is_announcement BOOLEAN DEFAULT false,
  
  -- Engagement
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  last_activity_at TIMESTAMP DEFAULT NOW(),
  
  -- Moderation
  is_approved BOOLEAN DEFAULT true,
  is_pinned BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes for performance
  INDEX idx_forum_posts_category_activity ON forum_posts(category_id, last_activity_at DESC),
  INDEX idx_forum_posts_location ON forum_posts(location) WHERE location IS NOT NULL,
  INDEX idx_forum_posts_tags ON forum_posts USING gin(tags)
);

-- Forum Replies
CREATE TABLE forum_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES forum_posts(id) ON DELETE CASCADE,
  author_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  parent_reply_id UUID REFERENCES forum_replies(id), -- For threaded replies
  
  -- Content
  content TEXT NOT NULL,
  
  -- Engagement
  like_count INTEGER DEFAULT 0,
  is_helpful BOOLEAN DEFAULT false, -- Marked by original poster
  
  -- Moderation
  is_approved BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_forum_replies_post ON forum_replies(post_id, created_at)
);

-- Real-time Chat Rooms
CREATE TABLE chat_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  room_type VARCHAR(20) NOT NULL, -- 'public', 'location', 'age_group', 'interest', 'private'
  
  -- Access control
  required_membership VARCHAR(20) DEFAULT 'free',
  max_members INTEGER DEFAULT 100,
  
  -- Room characteristics
  location_filter VARCHAR(100), -- For location-based rooms
  age_group_filter VARCHAR(20), -- For age-specific rooms
  interest_filter VARCHAR(50), -- For interest-based rooms
  
  -- Settings
  is_active BOOLEAN DEFAULT true,
  allow_media_sharing BOOLEAN DEFAULT true,
  moderated BOOLEAN DEFAULT false,
  
  created_by UUID REFERENCES community_members(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Chat Room Members
CREATE TABLE chat_room_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE,
  member_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  role VARCHAR(20) DEFAULT 'member', -- 'admin', 'moderator', 'member'
  joined_at TIMESTAMP DEFAULT NOW(),
  last_read_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(room_id, member_id)
);

-- Chat Messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  -- Content
  message_type VARCHAR(20) DEFAULT 'text', -- 'text', 'image', 'meetup_invite', 'system'
  content TEXT NOT NULL,
  media_url TEXT, -- For images/files
  
  -- References
  reply_to_id UUID REFERENCES chat_messages(id), -- Replying to specific message
  meetup_id UUID REFERENCES meetups(id), -- For meetup invitations
  
  -- Status
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_chat_messages_room_time ON chat_messages(room_id, created_at DESC)
);

-- Direct Messages
CREATE TABLE direct_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  -- Content
  message_type VARCHAR(20) DEFAULT 'text',
  content TEXT NOT NULL,
  media_url TEXT,
  
  -- Status tracking
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_dm_conversation ON direct_messages(sender_id, recipient_id, created_at),
  INDEX idx_dm_unread ON direct_messages(recipient_id, is_read, created_at) WHERE is_read = false
);

-- Meetups and Events
CREATE TABLE meetups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  -- Basic info
  title VARCHAR(200) NOT NULL,
  description TEXT,
  meetup_type VARCHAR(20) NOT NULL, -- 'online', 'offline', 'hybrid'
  
  -- Location and time
  location VARCHAR(200), -- City, venue, or "Online"
  venue_details TEXT, -- Specific address or online link
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP,
  timezone VARCHAR(50) NOT NULL,
  
  -- Targeting
  target_age_groups TEXT[], -- ['little_2_4', 'junior_5_7', 'tech_savvy_8_12']
  interests_tags TEXT[],
  max_attendees INTEGER DEFAULT 20,
  
  -- Settings
  requires_approval BOOLEAN DEFAULT false,
  cost_per_person DECIMAL(8,2) DEFAULT 0.00,
  currency VARCHAR(5) DEFAULT 'USD',
  
  -- Status
  status VARCHAR(20) DEFAULT 'upcoming', -- 'draft', 'upcoming', 'ongoing', 'completed', 'cancelled'
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_meetups_location_time ON meetups(location, start_time),
  INDEX idx_meetups_age_groups ON meetups USING gin(target_age_groups)
);

-- Meetup Attendees
CREATE TABLE meetup_attendees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meetup_id UUID REFERENCES meetups(id) ON DELETE CASCADE,
  attendee_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  status VARCHAR(20) DEFAULT 'registered', -- 'interested', 'registered', 'waitlist', 'attended', 'no_show'
  registered_at TIMESTAMP DEFAULT NOW(),
  
  -- Attendee details
  children_attending INTEGER DEFAULT 1,
  special_requirements TEXT,
  contact_info JSONB, -- Emergency contact for offline meetups
  
  UNIQUE(meetup_id, attendee_id)
);

-- Knowledge Sharing Resources
CREATE TABLE shared_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES community_members(id) ON DELETE CASCADE,
  
  -- Resource details
  title VARCHAR(200) NOT NULL,
  description TEXT,
  resource_type VARCHAR(20) NOT NULL, -- 'guide', 'template', 'recommendation', 'experience'
  
  -- Content
  content TEXT,
  external_url TEXT,
  file_attachments JSONB, -- Array of file references
  
  -- Organization
  category VARCHAR(50), -- 'curriculum', 'travel', 'activities', 'challenges'
  tags TEXT[],
  target_age_groups TEXT[],
  
  -- Quality control
  is_verified BOOLEAN DEFAULT false, -- Verified by community moderators
  helpful_votes INTEGER DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_resources_category_votes ON shared_resources(category, helpful_votes DESC)
);
```

## React Components Architecture

### Main Community Hub Component
```tsx
// components/community/CommunityHub.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

// Import sub-components
import ForumSection from './ForumSection';
import ChatRooms from './ChatRooms';
import MeetupSection from './MeetupSection';
import MemberDirectory from './MemberDirectory';
import ResourceLibrary from './ResourceLibrary';

interface CommunityHubProps {
  initialMemberData?: CommunityMember;
}

const CommunityHub: React.FC<CommunityHubProps> = ({ initialMemberData }) => {
  const { data: session } = useSession();
  const [memberProfile, setMemberProfile] = useState(initialMemberData);
  const [activeNotifications, setActiveNotifications] = useState(0);
  const [currentLocation, setCurrentLocation] = useState<string>('');

  // Initialize WebSocket connection for real-time features
  useEffect(() => {
    if (session?.user?.id && memberProfile) {
      initializeRealTimeConnection();
      loadUserLocation();
    }
  }, [session, memberProfile]);

  return (
    <div className="community-hub max-w-7xl mx-auto p-6">
      {/* Community Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Nomad Nurture Academy Community 🌍
        </h1>
        <p className="text-gray-600 mb-4">
          Connect, learn, and explore together with worldschooling families worldwide
        </p>
        
        {/* Member status and location */}
        <div className="flex items-center gap-4">
          <Badge variant={memberProfile?.membership_type === 'paid' ? 'default' : 'secondary'}>
            {memberProfile?.membership_type === 'paid' ? 'Premium Member' : 
             memberProfile?.membership_type === 'alumni' ? 'Alumni' : 'Community Member'}
          </Badge>
          {currentLocation && (
            <Badge variant="outline">📍 {currentLocation}</Badge>
          )}
          {activeNotifications > 0 && (
            <Badge variant="destructive">{activeNotifications} new</Badge>
          )}
        </div>
      </div>

      {/* Main Community Tabs */}
      <Tabs defaultValue="forums" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="forums">Forums</TabsTrigger>
          <TabsTrigger value="chat">Live Chat</TabsTrigger>
          <TabsTrigger value="meetups">Meetups</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="forums">
          <ForumSection memberProfile={memberProfile} />
        </TabsContent>

        <TabsContent value="chat">
          <ChatRooms memberProfile={memberProfile} />
        </TabsContent>

        <TabsContent value="meetups">
          <MeetupSection memberProfile={memberProfile} currentLocation={currentLocation} />
        </TabsContent>

        <TabsContent value="members">
          <MemberDirectory memberProfile={memberProfile} />
        </TabsContent>

        <TabsContent value="resources">
          <ResourceLibrary memberProfile={memberProfile} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CommunityHub;
```

### Real-Time Chat Component
```tsx
// components/community/ChatRooms.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface ChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  message_type: string;
  created_at: string;
}

interface ChatRoom {
  id: string;
  name: string;
  room_type: string;
  member_count: number;
  location_filter?: string;
}

interface ChatRoomsProps {
  memberProfile: CommunityMember;
}

const ChatRooms: React.FC<ChatRoomsProps> = ({ memberProfile }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [availableRooms, setAvailableRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize socket connection
  useEffect(() => {
    if (!memberProfile) return;

    const socketInstance = io('/api/community/chat', {
      query: {
        memberId: memberProfile.id,
        membershipType: memberProfile.membership_type
      }
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to chat server');
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    // Load available rooms
    socketInstance.on('rooms_list', (rooms: ChatRoom[]) => {
      setAvailableRooms(rooms);
      // Auto-join general room
      if (rooms.length > 0 && !activeRoom) {
        const generalRoom = rooms.find(r => r.name === 'General') || rooms[0];
        joinRoom(generalRoom, socketInstance);
      }
    });

    // Handle incoming messages
    socketInstance.on('new_message', (message: ChatMessage) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
    });

    // Handle room history
    socketInstance.on('room_history', (roomMessages: ChatMessage[]) => {
      setMessages(roomMessages);
      scrollToBottom();
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [memberProfile]);

  const joinRoom = (room: ChatRoom, socketInstance?: Socket) => {
    const client = socketInstance || socket;
    if (!client) return;

    // Leave current room
    if (activeRoom) {
      client.emit('leave_room', activeRoom.id);
    }

    // Join new room
    client.emit('join_room', room.id);
    setActiveRoom(room);
    setMessages([]);
  };

  const sendMessage = () => {
    if (!socket || !activeRoom || !newMessage.trim()) return;

    // Check message limits for free members
    if (memberProfile.membership_type === 'free') {
      // Implement message limit logic here
    }

    socket.emit('send_message', {
      room_id: activeRoom.id,
      content: newMessage,
      message_type: 'text'
    });

    setNewMessage('');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="grid grid-cols-12 gap-6 h-[600px]">
      {/* Room List */}
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Chat Rooms
            <Badge variant={isConnected ? 'default' : 'destructive'}>
              {isConnected ? 'Online' : 'Offline'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {availableRooms.map((room) => (
              <div
                key={room.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  activeRoom?.id === room.id 
                    ? 'bg-blue-100 border-blue-500 border' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => joinRoom(room)}
              >
                <div className="font-medium">{room.name}</div>
                <div className="text-sm text-gray-500">
                  {room.member_count} members
                  {room.location_filter && (
                    <span className="ml-2">📍 {room.location_filter}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Area */}
      <Card className="col-span-9">
        {activeRoom ? (
          <>
            <CardHeader>
              <CardTitle>#{activeRoom.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col h-full">
              {/* Messages */}
              <ScrollArea className="flex-1 mb-4 h-[400px]">
                <div className="space-y-3">
                  {messages.map((message) => (
                    <div key={message.id} className="flex gap-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">
                        {message.sender_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">
                            {message.sender_name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(message.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="text-sm">{message.content}</div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Message #${activeRoom.name}...`}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  disabled={!isConnected}
                />
                <Button 
                  onClick={sendMessage}
                  disabled={!isConnected || !newMessage.trim()}
                >
                  Send
                </Button>
              </div>

              {/* Membership upgrade prompt for free users */}
              {memberProfile.membership_type === 'free' && (
                <div className="mt-2 text-xs text-gray-500">
                  💎 Upgrade to Premium for unlimited messaging and exclusive channels
                </div>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a room to start chatting
          </div>
        )}
      </Card>
    </div>
  );
};

export default ChatRooms;
```

## Backend API Implementation

### WebSocket Server for Real-time Chat
```typescript
// pages/api/community/chat.ts
import { Server as NetServer } from 'http';
import { NextApiRequest, NextApiResponse } from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { prisma } from '@/lib/prisma';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface SocketServer extends NetServer {
  io?: SocketIOServer;
}

interface ExtendedNextApiResponse extends NextApiResponse {
  socket: {
    server: SocketServer;
  };
}

interface ConnectedUser {
  memberId: string;
  membershipType: string;
  currentRoom?: string;
}

const connectedUsers = new Map<string, ConnectedUser>();

export default function handler(req: NextApiRequest, res: ExtendedNextApiResponse) {
  if (!res.socket.server.io) {
    console.log('Setting up Socket.IO server...');
    
    const io = new SocketIOServer(res.socket.server, {
      path: '/api/community/chat',
      addTrailingSlash: false,
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    io.on('connection', async (socket) => {
      console.log('User connected:', socket.id);
      
      const { memberId, membershipType } = socket.handshake.query;
      
      // Store user connection info
      connectedUsers.set(socket.id, {
        memberId: memberId as string,
        membershipType: membershipType as string
      });

      // Send available rooms based on membership
      const rooms = await getAvailableRooms(membershipType as string);
      socket.emit('rooms_list', rooms);

      // Handle joining rooms
      socket.on('join_room', async (roomId: string) => {
        try {
          const user = connectedUsers.get(socket.id);
          if (!user) return;

          // Verify room access
          const room = await verifyRoomAccess(roomId, user.membershipType);
          if (!room) {
            socket.emit('error', 'Access denied to this room');
            return;
          }

          // Leave previous room
          if (user.currentRoom) {
            socket.leave(user.currentRoom);
          }

          // Join new room
          socket.join(roomId);
          user.currentRoom = roomId;

          // Add user to room members if not already present
          await addUserToRoom(roomId, user.memberId);

          // Send recent messages
          const messages = await getRoomMessages(roomId, 50);
          socket.emit('room_history', messages);

          // Notify room about new user
          socket.to(roomId).emit('user_joined', {
            memberId: user.memberId,
            timestamp: new Date()
          });

        } catch (error) {
          console.error('Error joining room:', error);
          socket.emit('error', 'Failed to join room');
        }
      });

      // Handle sending messages
      socket.on('send_message', async (data: {
        room_id: string;
        content: string;
        message_type: string;
      }) => {
        try {
          const user = connectedUsers.get(socket.id);
          if (!user || user.currentRoom !== data.room_id) return;

          // Check rate limits for free users
          if (user.membershipType === 'free') {
            const recentMessages = await checkMessageRateLimit(user.memberId);
            if (recentMessages > 10) { // 10 messages per hour for free users
              socket.emit('error', 'Rate limit exceeded. Upgrade for unlimited messaging.');
              return;
            }
          }

          // Save message to database
          const message = await prisma.chatMessages.create({
            data: {
              roomId: data.room_id,
              senderId: user.memberId,
              content: data.content,
              messageType: data.message_type
            },
            include: {
              sender: {
                select: {
                  displayName: true
                }
              }
            }
          });

          // Broadcast to room
          const messageData = {
            id: message.id,
            sender_id: message.senderId,
            sender_name: message.sender.displayName,
            content: message.content,
            message_type: message.messageType,
            created_at: message.createdAt
          };

          io.to(data.room_id).emit('new_message', messageData);

        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit('error', 'Failed to send message');
        }
      });

      // Handle leaving rooms
      socket.on('leave_room', (roomId: string) => {
        socket.leave(roomId);
        const user = connectedUsers.get(socket.id);
        if (user) {
          user.currentRoom = undefined;
        }
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        connectedUsers.delete(socket.id);
      });
    });

    res.socket.server.io = io;
  }

  res.end();
}

// Helper functions
async function getAvailableRooms(membershipType: string) {
  const rooms = await prisma.chatRooms.findMany({
    where: {
      isActive: true,
      OR: [
        { requiredMembership: 'free' },
        { requiredMembership: membershipType }
      ]
    },
    select: {
      id: true,
      name: true,
      roomType: true,
      locationFilter: true,
      _count: {
        select: { members: true }
      }
    }
  });

  return rooms.map(room => ({
    id: room.id,
    name: room.name,
    room_type: room.roomType,
    location_filter: room.locationFilter,
    member_count: room._count.members
  }));
}

async function verifyRoomAccess(roomId: string, membershipType: string) {
  return await prisma.chatRooms.findFirst({
    where: {
      id: roomId,
      isActive: true,
      OR: [
        { requiredMembership: 'free' },
        { requiredMembership: membershipType }
      ]
    }
  });
}

async function addUserToRoom(roomId: string, memberId: string) {
  await prisma.chatRoomMembers.upsert({
    where: {
      roomId_memberId: { roomId, memberId }
    },
    create: {
      roomId,
      memberId,
      role: 'member'
    },
    update: {
      lastReadAt: new Date()
    }
  });
}

async function getRoomMessages(roomId: string, limit: number = 50) {
  const messages = await prisma.chatMessages.findMany({
    where: { roomId },
    include: {
      sender: {
        select: { displayName: true }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  });

  return messages.reverse().map(msg => ({
    id: msg.id,
    sender_id: msg.senderId,
    sender_name: msg.sender.displayName,
    content: msg.content,
    message_type: msg.messageType,
    created_at: msg.createdAt
  }));
}

async function checkMessageRateLimit(memberId: string): Promise<number> {
  const oneHourAgo = new Date();
  oneHourAgo.setHours(oneHourAgo.getHours() - 1);

  const messageCount = await prisma.chatMessages.count({
    where: {
      senderId: memberId,
      createdAt: { gte: oneHourAgo }
    }
  });

  return messageCount;
}
```

## Deployment and Implementation Steps for Replit Agent

### Phase 1: Database Setup
```bash
# Tell Replit Agent:
"Set up the community database tables by running the provided SQL migrations. Create the community_members, forum_categories, forum_posts, forum_replies, chat_rooms, chat_room_members, chat_messages, direct_messages, meetups, meetup_attendees, and shared_resources tables with all specified columns, indexes, and relationships."
```

### Phase 2: Community Hub Infrastructure  
```bash
# Tell Replit Agent:
"Create the main CommunityHub component in components/community/CommunityHub.tsx with tabs for Forums, Live Chat, Meetups, Members, and Resources. Include membership badge display, location sharing, and notification counters. Make it responsive and follow our design system."
```

### Phase 3: Real-time Chat System
```bash  
# Tell Replit Agent:
"Build the real-time chat system using Socket.IO. Create the ChatRooms component with room selection, message history, and live messaging. Implement the WebSocket API at pages/api/community/chat.ts with room joining, message broadcasting, and membership access control."
```

### Phase 4: Forum System
```bash
# Tell Replit Agent:
"Create the forum system with category browsing, post creation, threaded replies, and search functionality. Build ForumSection, PostCreator, and ReplySystem components. Include moderation features and member reputation tracking."
```

### Phase 5: Meetup Organization
```bash
# Tell Replit Agent:
"Build the meetup organization system with event creation, location filtering, age group targeting, and RSVP management. Create MeetupSection, MeetupCreator, and MeetupCard components with calendar integration."
```

### Phase 6: Member Directory & Resources
```bash
# Tell Replit Agent:
"Implement the member directory with profile browsing, connection requests, and location-based filtering. Create the resource sharing system for guides, templates, and experiences. Include member verification and helpful voting systems."
```

## Community Growth Strategy

### Free Tier Value Proposition
**"Join the World's Largest Worldschooling Community - Free!"**

✅ Connect with 10,000+ worldschooling families globally
✅ Access location-based meetup listings
✅ Browse educational resources and guides  
✅ Participate in community forums and discussions
✅ Get 5 direct messages per month with other parents
✅ Share experiences and get advice from veteran worldschoolers

### Conversion Triggers to Paid
1. **Direct Message Limits** - After 5 messages, prompt upgrade
2. **Meetup Creation** - Only paid members can organize events
3. **Premium Channels** - Exclusive discussions for subscribers
4. **Resource Creation** - Only paid members can share resources
5. **Priority Support** - Featured posts and faster responses

### Alumni Retention Strategy
- **12-month community access** after subscription ends
- **Gradual feature reduction** - lose creation abilities first
- **Win-back campaigns** at 6 and 11 months
- **Special alumni pricing** for re-subscription

## Success Metrics & KPIs

### Community Engagement
- **Monthly Active Users** in community
- **Messages sent per user** per month  
- **Forum posts and replies** created
- **Meetup attendance rates** 
- **Resource sharing activity**

### Conversion Metrics
- **Free-to-paid conversion rate** (target: 15%)
- **Community-driven upgrades** (users who upgrade after community engagement)
- **Alumni reactivation rate** (target: 25%)
- **Referral-generated signups** from community

### Platform Health
- **User retention curves** by membership type
- **Community satisfaction scores**
- **Moderation effectiveness** (response time, resolution rate)
- **Technical performance** (message delivery speed, uptime)

This comprehensive community platform turns Nomad Nurture Academy into the central hub for worldschooling families globally, driving both engagement and revenue through meaningful connections and valuable shared experiences.