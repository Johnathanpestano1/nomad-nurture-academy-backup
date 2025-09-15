// Demo storage for child profiles when database is unavailable
interface DemoChild {
  id: string;
  parentId: string;
  name: string;
  age: number;
  gradeLevel?: string;
  learningStyle?: string;
  interests?: string[];
  avatarUrl?: string;
  homeCountry?: string;
  currentLocation?: {
    city: string;
    country: string;
    countryCode?: string;
    culturalContext?: string;
  };
  aiPreferences?: {
    companion?: {
      name: string;
      personality: string;
      avatar: string;
      backstory?: string;
    };
    voiceSettings?: any;
    learningPreferences?: any;
  };
  archived?: boolean;
  archivedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

class DemoStorage {
  private children: Map<string, DemoChild> = new Map();
  private storageKey = 'demo-children';
  
  constructor() {
    // Try to load from localStorage if available
    this.loadFromStorage();
    
    // If no stored data, initialize with default demo children
    if (this.children.size === 0) {
      this.initializeDemoChildren();
    }
  }
  
  private loadFromStorage() {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        const stored = globalThis.localStorage.getItem(this.storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          this.children = new Map(Object.entries(parsed));
        }
      }
    } catch (error) {
      // localStorage might not be available in server context
      console.log('Could not load from localStorage:', error);
    }
  }
  
  private saveToStorage() {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        const data = Object.fromEntries(this.children.entries());
        globalThis.localStorage.setItem(this.storageKey, JSON.stringify(data));
      }
    } catch (error) {
      // localStorage might not be available in server context
      console.log('Could not save to localStorage:', error);
    }
  }
  
  private initializeDemoChildren() {
    const demoChild1: DemoChild = {
      id: "demo-child-1",
      parentId: "demo-user",
      name: "Alex",
      age: 7,
      gradeLevel: "2nd Grade",
      learningStyle: "visual",
      interests: ["science", "art", "reading"],
      homeCountry: "US",
      currentLocation: {
        city: "New York",
        country: "United States",
        countryCode: "US",
        culturalContext: "Urban American culture"
      },
      aiPreferences: {
        companion: {
          name: "Mia",
          personality: "friendly",
          avatar: "astronaut",
          backstory: "Mia is from England; she loves Harry Potter and travelling to fun and exciting places."
        },
        voiceSettings: {
          gender: "female",
          style: "warm",
          accent: "british",
          speed: 1.0,
          pitch: 1.0,
          enabled: true
        },
        learningPreferences: {
          explanationDepth: "simple",
          encouragementLevel: "high",
          challengeLevel: "medium",
          preferredSubjects: ["math", "science"],
          interests: ["space", "dinosaurs", "robots"]
        }
      },
      archived: false,
      archivedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const demoChild2: DemoChild = {
      id: "demo-child-2",
      parentId: "demo-user",
      name: "Emma",
      age: 5,
      gradeLevel: "Kindergarten",
      learningStyle: "kinesthetic",
      interests: ["animals", "music", "art"],
      homeCountry: "AU",
      currentLocation: {
        city: "Bangkok",
        country: "Thailand",
        countryCode: "TH",
        culturalContext: "Southeast Asian culture"
      },
      aiPreferences: {
        companion: {
          name: "Sam",
          personality: "playful",
          avatar: "explorer",
          backstory: "Sam loves adventures and making new friends!"
        },
        voiceSettings: {
          gender: "male",
          style: "cheerful",
          accent: "american",
          speed: 0.9,
          pitch: 1.1,
          enabled: true
        },
        learningPreferences: {
          explanationDepth: "simple",
          encouragementLevel: "high",
          challengeLevel: "easy",
          preferredSubjects: ["reading", "art"],
          interests: ["animals", "nature", "music"]
        }
      },
      archived: false,
      archivedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.children.set("demo-child-1", demoChild1);
    this.children.set("demo-child-2", demoChild2);
    this.saveToStorage();
  }
  
  getChildren(parentId: string, includeArchived?: boolean): DemoChild[] {
    const children = Array.from(this.children.values());
    // Return children based on archive status
    return children
      .filter(child => includeArchived || !child.archived)
      .map(child => ({
        ...child,
        parentId
      }));
  }
  
  getChild(childId: string): DemoChild | undefined {
    return this.children.get(childId);
  }
  
  updateChild(childId: string, updates: Partial<DemoChild>): DemoChild | undefined {
    const child = this.children.get(childId);
    if (!child) return undefined;
    
    const updatedChild = {
      ...child,
      ...updates,
      id: childId, // Preserve the original ID
      updatedAt: new Date()
    };
    
    // Handle archive/restore updates specifically
    if ('archived' in updates) {
      updatedChild.archived = updates.archived;
      updatedChild.archivedAt = updates.archived ? new Date() : null;
    }
    
    // Deep merge for aiPreferences if provided
    if (updates.aiPreferences) {
      updatedChild.aiPreferences = {
        ...child.aiPreferences,
        ...updates.aiPreferences,
        companion: updates.aiPreferences?.companion ? {
          name: updates.aiPreferences.companion.name || child.aiPreferences?.companion?.name || "Buddy",
          personality: updates.aiPreferences.companion.personality || child.aiPreferences?.companion?.personality || "friendly",
          avatar: updates.aiPreferences.companion.avatar || child.aiPreferences?.companion?.avatar || "astronaut",
          backstory: updates.aiPreferences.companion.backstory || child.aiPreferences?.companion?.backstory
        } : child.aiPreferences?.companion,
        voiceSettings: {
          ...child.aiPreferences?.voiceSettings,
          ...updates.aiPreferences?.voiceSettings
        },
        learningPreferences: {
          ...child.aiPreferences?.learningPreferences,
          ...updates.aiPreferences?.learningPreferences
        }
      };
    }
    
    this.children.set(childId, updatedChild);
    this.saveToStorage();
    console.log(`Updated demo child ${childId}:`, updatedChild);
    return updatedChild;
  }
  
  createChild(parentId: string, childData: Partial<DemoChild>): DemoChild {
    const childId = `demo-child-${Date.now()}`;
    const newChild: DemoChild = {
      id: childId,
      parentId,
      name: childData.name || "New Child",
      age: childData.age || 5,
      gradeLevel: childData.gradeLevel,
      learningStyle: childData.learningStyle,
      interests: childData.interests,
      avatarUrl: childData.avatarUrl,
      homeCountry: childData.homeCountry || "US",
      currentLocation: childData.currentLocation || {
        city: "New York",
        country: "United States",
        countryCode: "US",
        culturalContext: "Urban American culture"
      },
      aiPreferences: childData.aiPreferences || {
        companion: {
          name: "Buddy",
          personality: "friendly",
          avatar: "astronaut"
        }
      },
      archived: false,
      archivedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.children.set(childId, newChild);
    this.saveToStorage();
    console.log(`Created demo child ${childId}:`, newChild);
    return newChild;
  }
}

// Export singleton instance
export const demoStorage = new DemoStorage();