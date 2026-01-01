/**
 * Firebase-based replacement for Base44 SDK
 * This provides compatibility with existing code while using Firebase/Firestore
 */

import { db, functions, storage, auth } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Collection name mapping from Base44 entities to Firestore collections
const COLLECTION_MAP = {
  MediaImage: 'media_images',
  SavedBlogPost: 'blog_posts',
  BlogPostVersion: 'blog_post_versions',
  SocialMediaPost: 'social_media_posts',
  SharedBlogPreview: 'shared_blog_previews',
  ImageGenerationJob: 'image_generation_jobs',
  ImageBrandKit: 'image_brand_kits',
  GeneratedVideo: 'generated_videos',
  VideoTemplate: 'video_templates',
  BrandKit: 'brand_kits',
  BrandAsset: 'brand_assets',
};

// Helper to get current user ID
const getCurrentUserId = () => {
  return auth.currentUser?.uid || 'anonymous';
};

// Create an entity class that mimics Base44 entity API
class FirestoreEntity {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  async list(orderByField = '-created_date', limitCount = 100) {
    try {
      const userId = getCurrentUserId();
      const collectionRef = collection(db, this.collectionName);
      
      // Parse order direction
      const isDesc = orderByField.startsWith('-');
      const fieldName = isDesc ? orderByField.slice(1) : orderByField;
      const direction = isDesc ? 'desc' : 'asc';
      
      const q = query(
        collectionRef,
        where('created_by', '==', userId),
        orderBy(fieldName, direction),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error listing ${this.collectionName}:`, error);
      return [];
    }
  }

  async filter(filters, orderByField = '-created_date') {
    try {
      const userId = getCurrentUserId();
      const collectionRef = collection(db, this.collectionName);
      
      // Build query constraints
      const constraints = [where('created_by', '==', userId)];
      
      // Add filter constraints
      Object.entries(filters).forEach(([field, value]) => {
        if (value !== undefined && value !== null) {
          constraints.push(where(field, '==', value));
        }
      });
      
      // Add ordering if specified
      if (orderByField) {
        const isDesc = orderByField.startsWith('-');
        const fieldName = isDesc ? orderByField.slice(1) : orderByField;
        const direction = isDesc ? 'desc' : 'asc';
        constraints.push(orderBy(fieldName, direction));
      }
      
      const q = query(collectionRef, ...constraints);
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error filtering ${this.collectionName}:`, error);
      return [];
    }
  }

  async get(id) {
    try {
      const docRef = doc(db, this.collectionName, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error(`Error getting ${this.collectionName}/${id}:`, error);
      return null;
    }
  }

  async create(data) {
    try {
      const userId = getCurrentUserId();
      const docData = {
        ...data,
        created_by: userId,
        created_date: serverTimestamp(),
        updated_date: serverTimestamp(),
      };
      
      const collectionRef = collection(db, this.collectionName);
      const docRef = await addDoc(collectionRef, docData);
      return { id: docRef.id, ...docData };
    } catch (error) {
      console.error(`Error creating ${this.collectionName}:`, error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      const docRef = doc(db, this.collectionName, id);
      await updateDoc(docRef, {
        ...data,
        updated_date: serverTimestamp(),
      });
      return { id, ...data };
    } catch (error) {
      console.error(`Error updating ${this.collectionName}/${id}:`, error);
      throw error;
    }
  }

  async delete(id) {
    try {
      const docRef = doc(db, this.collectionName, id);
      await deleteDoc(docRef);
      return { success: true };
    } catch (error) {
      console.error(`Error deleting ${this.collectionName}/${id}:`, error);
      throw error;
    }
  }
}

// Create entities object with all entity types
const entities = {};
Object.entries(COLLECTION_MAP).forEach(([entityName, collectionName]) => {
  entities[entityName] = new FirestoreEntity(collectionName);
});

// Functions wrapper to call Firebase Cloud Functions (HTTP onRequest functions)
const functionsWrapper = {
  invoke: async (functionName, data) => {
    try {
      // Get auth token for authenticated requests
      const user = auth.currentUser;
      let authToken = null;
      if (user) {
        authToken = await user.getIdToken();
      }
      
      // Get the Firebase project ID from environment
      const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'morphetix-content-engine';
      const region = 'us-central1';
      
      // Construct the Cloud Function URL
      const functionUrl = `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
      
      // Make direct HTTP POST request with auth token
      const headers = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Function ${functionName} failed: ${errorText}`);
      }
      
      const result = await response.json();
      return { data: result };
    } catch (error) {
      console.error(`Error calling function ${functionName}:`, error);
      throw error;
    }
  }
};

// Integrations wrapper for file uploads etc.
const integrations = {
  Core: {
    UploadFile: async ({ file }) => {
      try {
        const userId = getCurrentUserId();
        const timestamp = Date.now();
        const filePath = `uploads/${userId}/${timestamp}_${file.name}`;
        const storageRef = ref(storage, filePath);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        
        return {
          file_url: downloadURL,
          file_path: filePath,
        };
      } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
      }
    },
    InvokeLLM: async ({ prompt, systemPrompt, model, maxTokens }) => {
      try {
        const { data } = await functionsWrapper.invoke('invokeLLM', {
          prompt,
          systemPrompt,
          model,
          maxTokens,
        });
        return data;
      } catch (error) {
        console.error('Error invoking LLM:', error);
        throw error;
      }
    }
  }
};

// Helper to get or create session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('firebase_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('firebase_session_id', sessionId);
  }
  return sessionId;
};

// Auth wrapper
const authWrapper = {
  me: async () => {
    const user = auth.currentUser;
    if (user) {
      return {
        id: user.uid,
        email: user.email,
        name: user.displayName,
      };
    }
    throw new Error('Not authenticated');
  },
  updateMe: async (data) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('Not authenticated');
      }
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      const updateData = {
        ...data,
        updated_date: serverTimestamp(),
      };
      
      if (userSnap.exists()) {
        // Update existing user document
        await updateDoc(userRef, updateData);
      } else {
        // Create new user document
        await setDoc(userRef, {
          id: user.uid,
          email: user.email,
          name: user.displayName,
          created_date: serverTimestamp(),
          ...updateData,
        });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },
  logout: (redirectUrl) => {
    auth.signOut().then(() => {
      if (redirectUrl) {
        window.location.href = redirectUrl;
      }
    });
  },
  redirectToLogin: (returnUrl) => {
    window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl || window.location.href)}`;
  }
};

// App logs wrapper
const appLogs = {
  logUserInApp: async (pageName) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        return; // Silently fail if not authenticated
      }
      
      const sessionId = getSessionId();
      const activityData = {
        userId: user.uid,
        pageName,
        timestamp: serverTimestamp(),
        sessionId,
        userAgent: navigator.userAgent,
      };
      
      // Log to Firestore (non-blocking)
      const activityRef = collection(db, 'user_activity_logs');
      await addDoc(activityRef, activityData);
    } catch (error) {
      // Silently fail - logging shouldn't break the app
      console.debug('Failed to log user activity:', error);
    }
  }
};

// Export the base44 compatible client
export const base44 = {
  entities,
  functions: functionsWrapper,
  integrations,
  auth: authWrapper,
  appLogs,
};

// Default export for compatibility
export default base44;
