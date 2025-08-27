import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  History, 
  Search, 
  Filter, 
  Calendar, 
  BookOpen, 
  MessageCircle,
  Star,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, EducationalContext } from '@/types/chat';
import { ModelIndicator } from './ModelIndicator';

interface ConversationSession {
  id: string;
  date: Date;
  messages: ChatMessage[];
  educationalContext?: EducationalContext;
  totalTokens: number;
  duration: number; // minutes
  topics: string[];
}

interface ConversationHistoryProps {
  sessions: ConversationSession[];
  onSessionSelect?: (session: ConversationSession) => void;
  onMessageReplay?: (message: ChatMessage) => void;
  maxSessions?: number;
  className?: string;
}

const groupSessionsByDate = (sessions: ConversationSession[]) => {
  const groups: { [key: string]: ConversationSession[] } = {};
  
  sessions.forEach(session => {
    const dateKey = session.date.toDateString();
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(session);
  });

  return Object.entries(groups).sort(([a], [b]) => 
    new Date(b).getTime() - new Date(a).getTime()
  );
};

const formatRelativeDate = (date: Date) => {
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString();
};

const SessionCard: React.FC<{
  session: ConversationSession;
  onSelect?: (session: ConversationSession) => void;
  expanded?: boolean;
  onToggle?: () => void;
}> = ({ session, onSelect, expanded = false, onToggle }) => {
  const messageCount = session.messages.length;
  const lastMessage = session.messages[session.messages.length - 1];
  const aiMessages = session.messages.filter(m => m.type === 'ai');
  const models = Array.from(new Set(aiMessages.map(m => m.model).filter(Boolean)));

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div onClick={() => onSelect?.(session)}>
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <MessageCircle className="w-4 h-4 text-blue-500" />
                <span className="font-medium text-sm">
                  {session.educationalContext?.currentSubject || 'Chat Session'}
                </span>
                {session.educationalContext?.currentLesson && (
                  <Badge variant="outline" className="text-xs">
                    {session.educationalContext.currentLesson}
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {session.date.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
                <div>{messageCount} messages</div>
                <div>{session.duration}min</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Model badges */}
              {models.map(model => (
                <ModelIndicator
                  key={model}
                  model={model as 'deepseek' | 'openai'}
                  size="small"
                  showLabel={false}
                  animated={false}
                />
              ))}
              
              {onToggle && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle();
                  }}
                  className="h-6 w-6 p-0"
                >
                  {expanded ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Preview */}
          {lastMessage && (
            <div className="text-sm text-gray-600 mb-2 line-clamp-2">
              {lastMessage.type === 'user' ? '👤 ' : '🤖 '}
              {lastMessage.content}
            </div>
          )}

          {/* Topics */}
          {session.topics.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {session.topics.slice(0, 3).map(topic => (
                <Badge key={topic} variant="secondary" className="text-xs">
                  {topic}
                </Badge>
              ))}
              {session.topics.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{session.topics.length - 3} more
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Expanded content */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <Separator className="my-3" />
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {session.messages.slice(-5).map(message => (
                  <div key={message.id} className="flex gap-2 text-sm">
                    <div className="flex-shrink-0 mt-0.5">
                      {message.type === 'user' ? '👤' : '🤖'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="truncate text-gray-700">
                        {message.content}
                      </div>
                      <div className="text-xs text-gray-500">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                {session.messages.length > 5 && (
                  <div className="text-center text-xs text-gray-500">
                    +{session.messages.length - 5} more messages
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

export const ConversationHistory: React.FC<ConversationHistoryProps> = ({
  sessions,
  onSessionSelect,
  onMessageReplay,
  maxSessions = 50,
  className
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set());

  // Filter and search sessions
  const filteredSessions = useMemo(() => {
    let filtered = sessions;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(session =>
        session.messages.some(message =>
          message.content.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        session.topics.some(topic =>
          topic.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        (session.educationalContext?.currentSubject?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
      );
    }

    // Subject filter
    if (selectedSubject) {
      filtered = filtered.filter(session =>
        session.educationalContext?.currentSubject === selectedSubject
      );
    }

    return filtered.slice(0, maxSessions);
  }, [sessions, searchTerm, selectedSubject, maxSessions]);

  const groupedSessions = groupSessionsByDate(filteredSessions);
  
  // Get unique subjects for filter
  const subjects = useMemo(() => {
    const uniqueSubjects = new Set<string>();
    sessions.forEach(session => {
      if (session.educationalContext?.currentSubject) {
        uniqueSubjects.add(session.educationalContext.currentSubject);
      }
    });
    return Array.from(uniqueSubjects).sort();
  }, [sessions]);

  const toggleSessionExpanded = (sessionId: string) => {
    setExpandedSessions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sessionId)) {
        newSet.delete(sessionId);
      } else {
        newSet.add(sessionId);
      }
      return newSet;
    });
  };

  if (sessions.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <History className="w-12 h-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">
            No conversation history yet
          </h3>
          <p className="text-sm text-gray-500">
            Your chat sessions will appear here as you talk with your AI companion
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Conversation History
          <Badge variant="secondary">{sessions.length}</Badge>
        </CardTitle>

        {/* Search and filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {subjects.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-gray-500" />
              <Button
                variant={selectedSubject === '' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedSubject('')}
              >
                All Subjects
              </Button>
              {subjects.map(subject => (
                <Button
                  key={subject}
                  variant={selectedSubject === subject ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedSubject(subject)}
                >
                  <BookOpen className="w-3 h-3 mr-1" />
                  {subject}
                </Button>
              ))}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-0">
        <ScrollArea className="h-[600px] px-6">
          {filteredSessions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">No conversations match your search</p>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedSessions.map(([dateKey, dateSessions]) => (
                <div key={dateKey}>
                  <div className="flex items-center gap-2 mb-4 sticky top-0 bg-white py-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <h3 className="font-medium text-sm text-gray-700">
                      {formatRelativeDate(new Date(dateKey))}
                    </h3>
                    <div className="flex-1 h-px bg-gray-200" />
                    <Badge variant="outline" className="text-xs">
                      {dateSessions.length} sessions
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {dateSessions.map(session => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        onSelect={onSessionSelect}
                        expanded={expandedSessions.has(session.id)}
                        onToggle={() => toggleSessionExpanded(session.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};