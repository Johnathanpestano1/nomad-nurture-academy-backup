import { Router } from 'express';
import { isAuthenticated } from '../replitAuth';
import { 
  aiInteractions,
  lessons,
  learningContext,
  lessonSessions,
  children
} from '@shared/schema';
import { db } from '../db';
import { eq, and, isNull } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import OpenAI from 'openai';

const router = Router();

// Initialize AI models
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

const deepseekApi = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/v1'
});

// Educational prompt engineering for different interaction types
const getEducationalPrompt = (
  type: string,
  context: any,
  child: any,
  lesson: any
) => {
  const age = child?.age || 8;
  const preferredStyle = child?.aiPreferences?.conversationStyle || 'friendly';
  const learningDepth = child?.aiPreferences?.learningPreferences?.explanationDepth || 'detailed';
  
  const baseContext = `
You are an expert educational AI tutor helping a ${age}-year-old student.
Current lesson: ${lesson.title}
Subject: ${lesson.subject}
Learning objectives: ${JSON.stringify(lesson.objectives)}
Key vocabulary: ${JSON.stringify(lesson.aiContext?.vocabulary || [])}
Key concepts: ${JSON.stringify(lesson.aiContext?.keyConcepts || [])}

Student's learning style: ${child?.learningStyle || 'visual'}
Preferred explanation depth: ${learningDepth}
Conversation style: ${preferredStyle}
`;

  const prompts = {
    help: `${baseContext}
The student is asking for help with the following:
Current section: ${context.currentContent}
Question: ${context.currentQuestion}

Provide a helpful, age-appropriate explanation that:
1. Addresses the specific question
2. Uses simple language appropriate for a ${age}-year-old
3. Includes examples or analogies they can relate to
4. Encourages them to think critically
5. Avoids giving direct answers - guide them to discover the answer

Be ${preferredStyle} and encouraging. If they've made previous attempts, acknowledge their effort.`,

    hint: `${baseContext}
The student needs a hint for:
Question: ${context.currentQuestion}
Previous attempts: ${JSON.stringify(context.previousAttempts || [])}

Provide a subtle hint that:
1. Doesn't give away the answer
2. Points them in the right direction
3. Builds on what they already know
4. Is encouraging and supportive
5. Uses age-appropriate language

Keep the hint brief and ${preferredStyle}.`,

    explanation: `${baseContext}
The student wants a deeper explanation of:
Concept: ${context.currentContent}
Learning objective: ${context.learningObjective}

Provide a comprehensive explanation that:
1. Breaks down the concept into simple parts
2. Uses real-world examples a ${age}-year-old can understand
3. Connects to what they've already learned
4. Includes why this is important or useful
5. Matches their preferred depth level: ${learningDepth}

Be ${preferredStyle} and make learning fun!`,

    encouragement: `${baseContext}
The student might be struggling. Their recent performance:
Current attempts: ${JSON.stringify(context.previousAttempts || [])}
Time spent: ${context.timeSpent || 0} minutes

Provide encouragement that:
1. Acknowledges their effort
2. Celebrates any progress made
3. Offers a fresh perspective
4. Motivates them to continue
5. Reminds them that learning takes time

Be warm, ${preferredStyle}, and genuinely supportive.`,

    assessment: `${baseContext}
Assess the student's understanding based on:
Their answer: ${context.studentAnswer}
Correct answer concept: ${context.correctConcept}
Learning objective: ${context.learningObjective}

Provide feedback that:
1. Acknowledges what they got right
2. Gently corrects any misconceptions
3. Explains why the correct approach works
4. Suggests what to focus on next
5. Encourages continued learning

Be ${preferredStyle} and constructive in your feedback.`
  };

  return prompts[type as keyof typeof prompts] || prompts.help;
};

// AI Help endpoint
router.post('/api/lessons/ai-help', isAuthenticated, async (req: any, res) => {
  try {
    const { 
      childId, 
      lessonId,
      sectionId,
      interactionType = 'help',
      question,
      context: requestContext
    } = req.body;
    
    // Get child preferences
    const [child] = await db
      .select()
      .from(children)
      .where(eq(children.id, childId));
    
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    
    // Get lesson data
    const [lesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId));
    
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    
    // Get learning context
    const [learningCtx] = await db
      .select()
      .from(learningContext)
      .where(eq(learningContext.childId, childId));
    
    // Get current session
    const [session] = await db
      .select()
      .from(lessonSessions)
      .where(
        and(
          eq(lessonSessions.childId, childId),
          eq(lessonSessions.lessonId, lessonId),
          isNull(lessonSessions.completedAt)
        )
      );
    
    // Determine which AI model to use
    const preferredModel = child.aiPreferences?.preferredModel || 'openai';
    const useOpenAI = preferredModel === 'openai' || preferredModel === 'auto';
    
    // Build context for AI
    const aiContext = {
      ...requestContext,
      currentContent: requestContext.currentContent || lesson.content?.sections?.find(s => s.id === sectionId)?.content,
      currentQuestion: question,
      previousAttempts: session?.sessionState?.incorrectAttempts?.filter(a => a.sectionId === sectionId),
      learningObjective: lesson.objectives?.[0],
      difficultyLevel: learningCtx?.adaptiveSettings?.currentDifficulty || lesson.difficulty,
      vocabulary: lesson.aiContext?.vocabulary,
      concepts: lesson.aiContext?.keyConcepts
    };
    
    // Generate educational prompt
    const prompt = getEducationalPrompt(interactionType, aiContext, child, lesson);
    
    let response = '';
    let tokensUsed = 0;
    let modelUsed = '';
    const startTime = Date.now();
    
    try {
      if (useOpenAI) {
        // Use GPT-4o for better educational responses
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { 
              role: 'system', 
              content: 'You are an expert educational tutor specializing in personalized learning for children.'
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 500
        });
        
        response = completion.choices[0].message.content || '';
        tokensUsed = completion.usage?.total_tokens || 0;
        modelUsed = 'openai';
      } else {
        // Use DeepSeek as alternative
        const completion = await deepseekApi.chat.completions.create({
          model: 'deepseek-chat',
          messages: [
            { 
              role: 'system', 
              content: 'You are an expert educational tutor specializing in personalized learning for children.'
            },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 500
        });
        
        response = completion.choices[0].message.content || '';
        tokensUsed = completion.usage?.total_tokens || 0;
        modelUsed = 'deepseek';
      }
    } catch (aiError) {
      console.error('AI API error:', aiError);
      // Fallback response
      response = getDefaultResponse(interactionType, child.age);
      modelUsed = 'fallback';
    }
    
    const responseTime = Date.now() - startTime;
    
    // Save AI interaction
    const interactionId = uuidv4();
    await db
      .insert(aiInteractions)
      .values({
        id: interactionId,
        childId,
        lessonId,
        sectionId,
        interactionType,
        context: aiContext,
        request: question,
        response,
        model: modelUsed,
        tokensUsed,
        responseTimeMs: responseTime,
        effectiveness: {
          understood: true, // Will be updated based on follow-up
          helpfulness: 0, // To be rated by user
          followUpNeeded: false
        }
      });
    
    // Update session state
    if (session) {
      await db
        .update(lessonSessions)
        .set({
          sessionState: {
            ...session.sessionState,
            aiHelpsRequested: (session.sessionState?.aiHelpsRequested || 0) + 1
          },
          lastActiveAt: new Date()
        })
        .where(eq(lessonSessions.id, session.id));
    }
    
    res.json({
      response,
      interactionId,
      model: modelUsed,
      tokensUsed,
      responseTime
    });
  } catch (error) {
    console.error('Error in AI help:', error);
    res.status(500).json({ 
      message: 'Failed to get AI help',
      response: getDefaultResponse('help', 8)
    });
  }
});

// Rate AI interaction effectiveness
router.post('/api/lessons/ai-help/rate', isAuthenticated, async (req, res) => {
  try {
    const { interactionId, helpfulness, understood, followUpNeeded } = req.body;
    
    const [interaction] = await db
      .select()
      .from(aiInteractions)
      .where(eq(aiInteractions.id, interactionId));
    
    if (!interaction) {
      return res.status(404).json({ message: 'Interaction not found' });
    }
    
    await db
      .update(aiInteractions)
      .set({
        effectiveness: {
          ...interaction.effectiveness,
          helpfulness,
          understood,
          followUpNeeded
        }
      })
      .where(eq(aiInteractions.id, interactionId));
    
    // Update learning context based on effectiveness
    if (helpfulness >= 4) {
      const [context] = await db
        .select()
        .from(learningContext)
        .where(eq(learningContext.childId, interaction.childId));
      
      if (context && context.learningPatterns) {
        await db
          .update(learningContext)
          .set({
            learningPatterns: {
              ...context.learningPatterns,
              engagementLevel: Math.min(10, (context.learningPatterns.engagementLevel || 7) + 0.1)
            }
          })
          .where(eq(learningContext.childId, interaction.childId));
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error rating AI interaction:', error);
    res.status(500).json({ message: 'Failed to rate interaction' });
  }
});

// Get default responses for fallback
function getDefaultResponse(type: string, age: number): string {
  const responses = {
    help: `Let's think about this together! Take a moment to read the question again carefully. What do you already know that might help you solve this? You've got this!`,
    hint: `Here's a hint: Look at the first part of the question. What is it asking you to find? Sometimes breaking a problem into smaller steps makes it easier!`,
    explanation: `This is an interesting topic! Let me help you understand it better. Think of it like building blocks - each piece connects to make something bigger. What parts do you already understand?`,
    encouragement: `You're doing great! Learning new things can be challenging, but every mistake helps us learn. You're being so brave by trying! Let's take a deep breath and try again together.`,
    assessment: `Good effort! You're on the right track. Let's look at what you did well and see if there's anything we can improve together.`
  };
  
  return responses[type as keyof typeof responses] || responses.help;
}

export default router;