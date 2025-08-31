import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, Trophy, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Activity } from './ActivityPlayer';

interface QuizActivityPlayerProps {
  activity: Activity;
  childId: string;
  onProgress: (progress: number) => void;
  onComplete: (result: any) => void;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string;
  points?: number;
}

export const QuizActivityPlayer: React.FC<QuizActivityPlayerProps> = ({
  activity,
  childId,
  onProgress,
  onComplete
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);

  const quizContent = activity.content as any;
  const questions: QuizQuestion[] = quizContent.questions || [];
  const totalQuestions = questions.length;

  useEffect(() => {
    // Update progress based on questions answered
    const progress = (Object.keys(answers).length / totalQuestions) * 100;
    onProgress(progress);
  }, [answers, totalQuestions, onProgress]);

  const handleAnswerSelect = (answerIndex: string) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === '') return;
    
    const answerIndex = parseInt(selectedAnswer);
    const newAnswers = { ...answers, [currentQuestion]: answerIndex };
    setAnswers(newAnswers);
    setShowResult(true);

    // Auto-advance after showing result
    setTimeout(() => {
      setShowResult(false);
      setSelectedAnswer('');
      
      if (currentQuestion < totalQuestions - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        completeQuiz(newAnswers);
      }
    }, 2500);
  };

  const handleNextQuestion = () => {
    setShowResult(false);
    setSelectedAnswer('');
    
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      completeQuiz(answers);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setShowResult(false);
      setSelectedAnswer(answers[currentQuestion - 1]?.toString() || '');
    }
  };

  const completeQuiz = (finalAnswers: Record<number, number>) => {
    const score = calculateScore(finalAnswers);
    const result = {
      type: 'quiz',
      answers: finalAnswers,
      totalQuestions,
      correctAnswers: score.correct,
      score: score.percentage,
      timePerQuestion: [], // Could track timing if needed
      mastery: score.percentage >= 80 ? 'high' : (score.percentage >= 60 ? 'medium' : 'developing')
    };

    setQuizComplete(true);
    onProgress(100);
    onComplete(result);
  };

  const calculateScore = (finalAnswers: Record<number, number>) => {
    let correct = 0;
    
    Object.entries(finalAnswers).forEach(([questionIndex, answerIndex]) => {
      const question = questions[parseInt(questionIndex)];
      if (question && answerIndex === question.correct_answer) {
        correct++;
      }
    });

    return {
      correct,
      total: totalQuestions,
      percentage: Math.round((correct / totalQuestions) * 100)
    };
  };

  const getCurrentAnswerStatus = () => {
    if (!showResult || selectedAnswer === '') return null;
    
    const question = questions[currentQuestion];
    const isCorrect = parseInt(selectedAnswer) === question.correct_answer;
    
    return { isCorrect, explanation: question.explanation };
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-orange-600';
  };

  if (quizComplete) {
    const score = calculateScore(answers);
    
    return (
      <div className="p-6 text-center" data-testid="quiz-complete">
        <div className="max-w-md mx-auto">
          <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          
          <h3 className="text-2xl font-bold mb-4">Quiz Complete!</h3>
          
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <div className={`text-4xl font-bold ${getScoreColor(score.percentage)}`}>
                    {score.percentage}%
                  </div>
                  <p className="text-gray-600">
                    {score.correct} out of {score.total} correct
                  </p>
                </div>
                
                <Badge 
                  variant={score.percentage >= 80 ? 'default' : 
                          score.percentage >= 60 ? 'secondary' : 'outline'}
                  className="text-sm"
                >
                  {score.percentage >= 80 ? 'Excellent!' : 
                   score.percentage >= 60 ? 'Good Job!' : 'Keep Learning!'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="text-sm text-gray-500 mb-4">
            {score.percentage >= 80 && "Outstanding work! You really understand this topic! 🌟"}
            {score.percentage >= 60 && score.percentage < 80 && "Great effort! You're learning so much! 👏"}
            {score.percentage < 60 && "Good try! Every expert was once a beginner! 💪"}
          </div>
        </div>
      </div>
    );
  }

  if (totalQuestions === 0) {
    return (
      <div className="p-6 text-center" data-testid="quiz-error">
        <p className="text-gray-500">No quiz questions available for this activity.</p>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const answerStatus = getCurrentAnswerStatus();

  return (
    <div className="p-6 space-y-6" data-testid="quiz-activity">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant="outline">
            Question {currentQuestion + 1} of {totalQuestions}
          </Badge>
          {Object.keys(answers).length > 0 && (
            <Badge variant="secondary">
              {Object.keys(answers).length} answered
            </Badge>
          )}
        </div>
        
        <Progress 
          value={(currentQuestion / totalQuestions) * 100} 
          className="w-32"
          data-testid="progress-quiz"
        />
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {question.question}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!showResult ? (
            <div className="space-y-4">
              <RadioGroup 
                value={selectedAnswer} 
                onValueChange={handleAnswerSelect}
                className="space-y-3"
              >
                {question.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem 
                      value={index.toString()} 
                      id={`option-${index}`}
                      data-testid={`radio-option-${index}`}
                    />
                    <Label 
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer p-3 rounded border hover:bg-gray-50"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              
              <div className="flex justify-center pt-4">
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswer === ''}
                  data-testid="button-submit-answer"
                >
                  Submit Answer
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Answer Result */}
              <div className={`p-4 rounded-lg ${
                answerStatus?.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {answerStatus?.isCorrect ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                  <span className={`font-semibold ${
                    answerStatus?.isCorrect ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {answerStatus?.isCorrect ? 'Correct!' : 'Not quite right'}
                  </span>
                </div>
                
                {answerStatus?.explanation && (
                  <p className="text-sm text-gray-700">
                    {answerStatus.explanation}
                  </p>
                )}
                
                {!answerStatus?.isCorrect && (
                  <p className="text-sm text-gray-700 mt-2">
                    The correct answer was: <strong>{question.options[question.correct_answer]}</strong>
                  </p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      {!showResult && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePreviousQuestion}
            disabled={currentQuestion === 0}
            data-testid="button-previous-question"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          
          <Button
            variant="outline"
            onClick={handleNextQuestion}
            disabled={currentQuestion >= totalQuestions - 1 && !(currentQuestion in answers)}
            data-testid="button-next-question"
          >
            {currentQuestion === totalQuestions - 1 ? 'Finish Quiz' : 'Next'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
};