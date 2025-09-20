import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'developer';
  avatar?: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  type: 'website' | 'webapp' | 'api' | 'fullstack';
  status: 'draft' | 'published' | 'archived';
  tags: string[];
  frontend: any;
  backend: any;
  deployment: any;
  createdAt: string;
  updatedAt: string;
}

interface AppState {
  
  user: User | null;
  isAuthenticated: boolean;
  
  
  projects: Project[];
  currentProject: Project | null;
  
  
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  loading: boolean;
  
  
  selectedComponent: string | null;
  draggedComponent: any | null;
  canvasComponents: any[];
  
  
  aiChatHistory: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
  
  
  setUser: (user: User | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  setProjects: (projects: Project[]) => void;
  setCurrentProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLoading: (loading: boolean) => void;
  
  setSelectedComponent: (id: string | null) => void;
  setDraggedComponent: (component: any | null) => void;
  setCanvasComponents: (components: any[]) => void;
  addCanvasComponent: (component: any) => void;
  updateCanvasComponent: (id: string, updates: any) => void;
  removeCanvasComponent: (id: string) => void;
  
  addAIMessage: (role: 'user' | 'assistant', content: string) => void;
  clearAIChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      
      user: null,
      isAuthenticated: false,
      projects: [],
      currentProject: null,
      sidebarOpen: true,
      theme: 'light',
      loading: false,
      selectedComponent: null,
      draggedComponent: null,
      canvasComponents: [],
      aiChatHistory: [],
      
      
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
      
      
      setProjects: (projects) => set({ projects }),
      setCurrentProject: (currentProject) => set({ currentProject }),
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),
      updateProject: (id, updates) => set((state) => ({
        projects: state.projects.map(p => 
          p.id === id ? { ...p, ...updates } : p
        ),
        currentProject: state.currentProject?.id === id 
          ? { ...state.currentProject, ...updates }
          : state.currentProject
      })),
      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id),
        currentProject: state.currentProject?.id === id ? null : state.currentProject
      })),
      
      
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setTheme: (theme) => set({ theme }),
      setLoading: (loading) => set({ loading }),
      
      
      setSelectedComponent: (selectedComponent) => set({ selectedComponent }),
      setDraggedComponent: (draggedComponent) => set({ draggedComponent }),
      setCanvasComponents: (canvasComponents) => set({ canvasComponents }),
      addCanvasComponent: (component) => set((state) => ({
        canvasComponents: [...state.canvasComponents, component]
      })),
      updateCanvasComponent: (id, updates) => set((state) => ({
        canvasComponents: state.canvasComponents.map(c => 
          c.id === id ? { ...c, ...updates } : c
        )
      })),
      removeCanvasComponent: (id) => set((state) => ({
        canvasComponents: state.canvasComponents.filter(c => c.id !== id)
      })),
      
      
      addAIMessage: (role, content) => set((state) => ({
        aiChatHistory: [
          ...state.aiChatHistory,
          {
            id: Math.random().toString(36).substr(2, 9),
            role,
            content,
            timestamp: new Date()
          }
        ]
      })),
      clearAIChat: () => set({ aiChatHistory: [] }),
    }),
    {
      name: 'ai-website-builder-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
      onRehydrateStorage: () => (state) => {
        console.log('Store rehydrated:', state);
      },
    }
  )
);
