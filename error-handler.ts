/**

// Error logging and tracking
class ErrorLogger {
  private errors: AppError[] = [];

      log(error: AppError): void {
          this.errors.push(error);

                  // Log to console in development
                      if (process.env.NODE_ENV === 'development') {
                            console.error('🚨 App Error:', error);
                                }

                                        // In production, send to monitoring service
                                            if (process.env.NODE_ENV === 'production') {
                                                  this.sendToMonitoring(error);
                                                      }
                                                        }

                                                            private sendToMonitoring(error: AppError): void {
                                                                // Send to external monitoring service (e.g., Sentry, LogRocket)
                                                                    // Implementation would depend on chosen monitoring solution
                                                                        console.log('📊 Error sent to monitoring:', error.id);
                                                                          }

                                                                              getRecentErrors(limit: number = 10): AppError[] {
                                                                                  return this.errors.slice(-limit);
                                                                                    }

                                                                                        clearErrors(): void {
                                                                                            this.errors = [];
                                                                                              }
                                                                                              }

                                                                                              // Global error logger instance
                                                                                              export const errorLogger = new ErrorLogger();

                                                                                              // Error handling utilities
                                                                                              export class ErrorHandler {
                                                                                                static createError(
                                                                                                    message: string,
                                                                                                        type: ErrorType,
                                                                                                            context?: Record<string, any>,
                                                                                                                severity: ErrorSeverity = ErrorSeverity.MEDIUM
                                                                                                                  ): AppError {
                                                                                                                      return {
                                                                                                                            id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                                                                                                                                  message,
                                                                                                                                        type,
                                                                                                                                              timestamp: new Date(),
                                                                                                                                                    context,
                                                                                                                                                          stack: new Error().stack
                                                                                                                                                              };
                                                                                                                                                                }
                                                                                                                                                                  
                                                                                                                                                                    static handleError(error: AppError, showToast: boolean = true): void {
                                                                                                                                                                        // Log the error
                                                                                                                                                                            errorLogger.log(error);
                                                                                                                                                                                
                                                                                                                                                                                    // Show user-friendly notification
                                                                                                                                                                                        if (showToast) {
                                                                                                                                                                                              ErrorHandler.showUserFriendlyError(error);
                                                                                                                                                                                                  }
                                                                                                                                                                                                    }
                                                                                                                                                                                                      
                                                                                                                                                                                                        static showUserFriendlyError(error: AppError): void {
                                                                                                                                                                                                            const message = ErrorHandler.getUserFriendlyMessage(error);
                                                                                                                                                                                                                
                                                                                                                                                                                                                    toast({
                                                                                                                                                                                                                          title: "Oops! Something went wrong",
                                                                                                                                                                                                                                description: message,
                                                                                                                                                                                                                                      variant: "destructive",
                                                                                                                                                                                                                                          });
                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                              
                                                                                                                                                                                                                                                static getUserFriendlyMessage(error: AppError): string {
                                                                                                                                                                                                                                                    // Check for specific error patterns and return appropriate messages
                                                                                                                                                                                                                                                        switch (error.type) {
                                                                                                                                                                                                                                                              case ErrorType.NETWORK:
                                                                                                                                                                                                                                                                      return ERROR_MESSAGES.NETWORK_ERROR;
                                                                                                                                                                                                                                                                            case ErrorType.VALIDATION:
                                                                                                                                                                                                                                                                                    return ERROR_MESSAGES.INVALID_INPUT;
                                                                                                                                                                                                                                                                                          case ErrorType.ACTIVITY:
                                                                                                                                                                                                                                                                                                  return ERROR_MESSAGES.ACTIVITY_LOAD_FAILED;
                                                                                                                                                                                                                                                                                                        case ErrorType.AUTH:
                                                                                                                                                                                                                                                                                                                return ERROR_MESSAGES.AUTH_FAILED;
                                                                                                                                                                                                                                                                                                                      default:
                                                                                                                                                                                                                                                                                                                              return ERROR_MESSAGES.GENERIC_ERROR;
                                                                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                                                                    }
                                                                                                                                                                                                                                                                                                                                      
                                                                                                                                                                                                                                                                                                                                        static getChildFriendlyMessage(error: AppError): string {
                                                                                                                                                                                                                                                                                                                                            switch (error.type) {
                                                                                                                                                                                                                                                                                                                                                  case ErrorType.NETWORK:
                                                                                                                                                                                                                                                                                                                                                          return CHILD_FRIENDLY_MESSAGES.NETWORK_ERROR;
                                                                                                                                                                                                                                                                                                                                                                case ErrorType.ACTIVITY:
                                                                                                                                                                                                                                                                                                                                                                        return CHILD_FRIENDLY_MESSAGES.ACTIVITY_ERROR;
                                                                                                                                                                                                                                                                                                                                                                              default:
                                                                                                                                                                                                                                                                                                                                                                                      return CHILD_FRIENDLY_MESSAGES.GENERIC_ERROR;
                                                                                                                                                                                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                }
                                                                                                                                                                                                                    })
                                                                                                                                                                                                        }
                                                                                                                                                                                        }
                                                                                                                                                                    }
                                                                                                                      }
                                                                                                                  }
                                                                                                )
                                                                                              }
                                                                                        }
                                                                              }
                                                            }
                                            }
                      }
      }
}