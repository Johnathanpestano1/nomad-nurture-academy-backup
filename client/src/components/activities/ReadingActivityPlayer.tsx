import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { BookOpen, Volume2, VolumeX, CheckCircle, Star, MessageCircle } from 'lucide-react';
import type { Activity } from './ActivityPlayer';

// Helper function for engagement level
const getEngagementLevel = (timeSpentReading: number): string => {
  if (timeSpentReading > 180) return 'high';
  if (timeSpentReading > 60) return 'medium';
  return 'developing';
};

interface ReadingActivityPlayerProps {
  activity: Activity;
  childId: string;
  onProgress: (progress: number) => void;
  onComplete: (result: any) => void;
}

export const ReadingActivityPlayer: React.FC<ReadingActivityPlayerProps> = ({
  activity,
  childId,
  onProgress,
  onComplete
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [readingStartTime] = useState(Date.now());
  const [timeSpentReading, setTimeSpentReading] = useState(0);
  const [comprehensionAnswers, setComprehensionAnswers] = useState<Record<string, string>>({});
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [readingComplete, setReadingComplete] = useState(false);

  const readingContent = activity.content as any;
  const pages = readingContent.pages || [];
  const comprehensionQuestions = readingContent.comprehension_questions || [];
  const totalPages = pages.length;

  useEffect(() => {
    // Track reading time
    const interval = setInterval(() => {
      setTimeSpentReading(Math.floor((Date.now() - readingStartTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [readingStartTime]);

  useEffect(() => {
    // Update progress based on reading progress and comprehension
    const readingProgress = (currentPage + 1) / totalPages * 60; // 60% for reading
    const comprehensionProgress = (Object.keys(comprehensionAnswers).filter(
      key => comprehensionAnswers[key].trim().length > 10
    ).length / Math.max(comprehensionQuestions.length, 1)) * 30; // 30% for comprehension
    const reflectionProgress = reflectionNotes.length > 20 ? 10 : 0; // 10% for reflection
    
    const totalProgress = Math.min(100, readingProgress + comprehensionProgress + reflectionProgress);
    onProgress(totalProgress);
  }, [currentPage, totalPages, comprehensionAnswers, comprehensionQuestions.length, reflectionNotes, onProgress]);

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    } else if (!readingComplete) {
      setReadingComplete(true);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleComprehensionAnswer = (questionId: string, answer: string) => {
    setComprehensionAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleComplete = () => {
    const wordsPerMinute = calculateReadingSpeed();
    const comprehensionScore = calculateComprehensionScore();
    
    const result = {
      type: 'reading',
      timeSpentSeconds: timeSpentReading,
      pagesRead: currentPage + 1,
      totalPages,
      wordsPerMinute,
      comprehensionAnswers,
      comprehensionScore,
      reflectionNotes,
      reading_engagement: getEngagementLevel(timeSpentReading),
      story_connection: reflectionNotes.length > 50 ? 'strong' : 'developing'
    };

    onProgress(100);
    onComplete(result);
  };

  const calculateReadingSpeed = () => {
    const totalWords = pages.reduce((sum: number, page: any) => {
      return sum + (page.content?.split(' ').length || 0);
    }, 0);
    
    const minutesSpent = timeSpentReading / 60;
    return minutesSpent > 0 ? Math.round(totalWords / minutesSpent) : 0;
  };

  const calculateComprehensionScore = () => {
    const answeredQuestions = Object.keys(comprehensionAnswers).filter(
      key => comprehensionAnswers[key].trim().length > 10
    ).length;
    
    return comprehensionQuestions.length > 0 
      ? Math.round((answeredQuestions / comprehensionQuestions.length) * 100)
      : 100;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const canComplete = readingComplete && 
                     Object.keys(comprehensionAnswers).filter(
                       key => comprehensionAnswers[key].trim().length > 5
                     ).length >= Math.max(1, Math.floor(comprehensionQuestions.length * 0.7));

  if (totalPages === 0) {
    return (
      <div className="p-6 text-center" data-testid="reading-error">
        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No reading content available for this activity.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="reading-activity">
      {/* Reading Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            Page {currentPage + 1} of {totalPages}
          </Badge>
          <Badge variant="secondary">
            Reading time: {formatTime(timeSpentReading)}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAudioEnabled(!audioEnabled)}
            className="flex items-center gap-1"
            data-testid="button-toggle-audio"
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Audio {audioEnabled ? 'On' : 'Off'}
          </Button>
        </div>
        
        <Progress 
          value={(currentPage + 1) / totalPages * 100} 
          className="w-32"
          data-testid="progress-reading"
        />
      </div>

      {/* Story Content */}
      {!readingComplete ? (
        <Card className="min-h-96">
          <CardHeader>
            {pages[currentPage]?.title && (
              <CardTitle className="text-center text-2xl text-blue-600">
                {pages[currentPage].title}
              </CardTitle>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Page Image */}
              {pages[currentPage]?.image && (
                <div className="text-center">
                  <img
                    src={pages[currentPage].image}
                    alt={`Page ${currentPage + 1} illustration`}
                    className="mx-auto max-w-md h-64 object-contain rounded-lg shadow-sm"
                  />
                </div>
              )}

              {/* Page Content */}
              <div className="prose prose-lg max-w-none text-center">
                <p className="text-gray-800 leading-relaxed text-lg">
                  {pages[currentPage]?.content || pages[currentPage]?.text}
                </p>
              </div>

              {/* Vocabulary Highlights */}
              {pages[currentPage]?.vocabulary && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-200">
                  <h4 className="font-semibold text-yellow-700 mb-2">📚 New Words:</h4>
                  <div className="space-y-2">
                    {pages[currentPage].vocabulary.map((word: any, index: number) => (
                      <div key={index} className="text-sm">
                        <strong className="text-yellow-800">{word.word}:</strong>{' '}
                        <span className="text-gray-700">{word.definition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cultural Context */}
              {pages[currentPage]?.cultural_note && (
                <div className="mt-4 p-4 bg-purple-50 rounded-lg border-l-4 border-purple-200">
                  <h4 className="font-semibold text-purple-700 mb-2">🌍 Cultural Note:</h4>
                  <p className="text-sm text-gray-700">
                    {pages[currentPage].cultural_note}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Reading Complete Badge */}
          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-4">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                <h3 className="text-xl font-bold text-green-700 mb-2">
                  Story Complete! 📖
                </h3>
                <p className="text-green-600">
                  You read {totalPages} pages in {formatTime(timeSpentReading)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Comprehension Questions */}
          {comprehensionQuestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  Understanding Check
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {comprehensionQuestions.map((question: any, index: number) => (
                    <div key={question.id || index} className="space-y-2">
                      <label className="font-medium text-gray-700">
                        {index + 1}. {question.question || question.prompt}
                      </label>
                      <Textarea
                        placeholder="Share your thoughts..."
                        value={comprehensionAnswers[question.id || index] || ''}
                        onChange={(e) => handleComprehensionAnswer(question.id || index.toString(), e.target.value)}
                        rows={3}
                        className="resize-none"
                        data-testid={`textarea-comprehension-${index}`}
                      />
                      {question.hint && (
                        <p className="text-sm text-gray-500">
                          💡 Hint: {question.hint}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reflection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Story Reflection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600">
                  What did you think about this story? Share your favorite parts or thoughts!
                </p>
                <Textarea
                  placeholder="What was your favorite part? How did the story make you feel? What did you learn?"
                  value={reflectionNotes}
                  onChange={(e) => setReflectionNotes(e.target.value)}
                  rows={4}
                  className="resize-none"
                  data-testid="textarea-reflection"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        {!readingComplete ? (
          <>
            <Button
              variant="outline"
              onClick={handlePreviousPage}
              disabled={currentPage === 0}
              data-testid="button-previous-page"
            >
              Previous Page
            </Button>
            <Button
              onClick={handleNextPage}
              className="bg-blue-600 hover:bg-blue-700"
              data-testid="button-next-page"
            >
              {currentPage === totalPages - 1 ? 'Finish Reading' : 'Next Page'}
            </Button>
          </>
        ) : (
          <div className="w-full flex justify-center">
            <Button
              onClick={handleComplete}
              disabled={!canComplete}
              size="lg"
              className="px-8"
              data-testid="button-complete-reading"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Complete Reading Activity
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};