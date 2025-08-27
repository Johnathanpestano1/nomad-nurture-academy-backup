import { Response } from 'express';

interface ErrorResponse {
  message: string;
  userMessage?: string;
  code?: string;
  details?: any;
}

export class AppError extends Error {
  public statusCode: number;
  public userMessage: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number, userMessage?: string) {
    super(message);
    this.statusCode = statusCode;
    this.userMessage = userMessage || this.getFriendlyMessage(message);
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  private getFriendlyMessage(technicalMessage: string): string {
    // Map technical errors to user-friendly messages
    if (technicalMessage.includes('endpoint has been disabled')) {
      return 'Our system is currently undergoing maintenance. Please try again later.';
    }
    if (technicalMessage.includes('rate limit')) {
      return 'You\'ve made too many requests. Please wait a moment and try again.';
    }
    if (technicalMessage.includes('authentication')) {
      return 'Please sign in to continue.';
    }
    if (technicalMessage.includes('permission') || technicalMessage.includes('denied')) {
      return 'You don\'t have permission to access this resource.';
    }
    if (technicalMessage.includes('not found')) {
      return 'The requested resource was not found.';
    }
    if (technicalMessage.includes('network') || technicalMessage.includes('connection')) {
      return 'Connection issue detected. Please check your internet connection.';
    }
    if (technicalMessage.includes('timeout')) {
      return 'The operation took too long. Please try again.';
    }
    return 'Something went wrong. Please try again or contact support if the issue persists.';
  }
}

export function handleDatabaseError(error: any): ErrorResponse {
  console.error('Database error:', error);

  // Neon database specific errors
  if (error.code === 'XX000') {
    return {
      message: 'Database service temporarily unavailable',
      userMessage: 'Our learning platform is currently being updated. Please check back in a few moments.',
      code: 'DB_UNAVAILABLE'
    };
  }

  // PostgreSQL error codes
  const pgErrorMap: Record<string, string> = {
    '23505': 'This record already exists. Please try a different value.',
    '23503': 'This action would break data relationships. Please check related records.',
    '22P02': 'Invalid data format provided. Please check your input.',
    '42P01': 'Data structure issue detected. Please contact support.',
    '42703': 'Invalid field reference. Please try again.',
    '08001': 'Cannot connect to the learning platform. Please try again later.',
    '08006': 'Connection lost. Please refresh the page and try again.',
    '57014': 'Operation cancelled. Please try again.',
    'P0001': 'A validation error occurred. Please check your input.',
  };

  const userMessage = pgErrorMap[error.code] || 
    'We encountered an issue saving your data. Please try again or contact support if this continues.';

  return {
    message: error.message || 'Database error',
    userMessage,
    code: error.code
  };
}

export function sendErrorResponse(
  res: Response, 
  error: any, 
  defaultMessage: string = 'An error occurred'
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.userMessage,
      ...(process.env.NODE_ENV === 'development' && { 
        technicalDetails: error.message 
      })
    });
  } else if (error.code && (error.severity || error.routine)) {
    // Database error
    const errorResponse = handleDatabaseError(error);
    res.status(500).json({
      success: false,
      message: errorResponse.userMessage,
      ...(process.env.NODE_ENV === 'development' && { 
        technicalDetails: errorResponse.message,
        code: errorResponse.code 
      })
    });
  } else {
    // Generic error
    const statusCode = error.statusCode || 500;
    const userMessage = statusCode === 500 
      ? 'Something went wrong. Our team has been notified.' 
      : error.message || defaultMessage;

    res.status(statusCode).json({
      success: false,
      message: userMessage,
      ...(process.env.NODE_ENV === 'development' && { 
        technicalDetails: error.message,
        stack: error.stack 
      })
    });
  }
}