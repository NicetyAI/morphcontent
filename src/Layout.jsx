import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  Home, 
  FileText, 
  Image, 
  Library, 
  Menu, 
  X,
  PenLine,
  Calendar,
  Video
} from 'lucide-react';
import { ImageQueueProvider } from '@/components/ImageQueueProvider';
import { VideoQueueProvider } from '@/components/video/VideoQueueProvider';
import { HelmetProvider, Helmet } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';

export default function Layout({ children, currentPageName }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const navItems = [
    { name: 'Home', icon: Home, page: 'Home' },
    { name: 'Blog Generator', icon: FileText, page: 'BlogGenerator' },
    { name: 'Social Media', icon: PenLine, page: 'SocialMediaManager' },
    { name: 'Video Generator', icon: Video, page: 'VideoGenerator' },
    { name: 'Video Editor', icon: Video, page: 'VideoEditor' },
    { name: 'Image Generator', icon: Image, page: 'ImageGenerator' },
    { name: 'Content Calendar', icon: Calendar, page: 'ContentCalendar' },
    { name: 'Content Library', icon: Library, page: 'ContentLibrary' },
    { name: 'Media Library', icon: Library, page: 'MediaLibrary' },
  ];

  return (
    <HelmetProvider>
      <Helmet>
        <title>Morph Content Studio - AI-Powered Content Creation Platform</title>
        <meta name="description" content="Create professional blogs, social media posts, images, and videos with AI. All-in-one content creation platform for businesses." />
        <meta name="keywords" content="AI content creation, blog generator, social media manager, AI video generator, content automation, marketing content" />
        <meta property="og:title" content="Morph Content Studio - AI Content Creation" />
        <meta property="og:description" content="Transform your content creation with AI-powered tools for blogs, social media, and videos." />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={`https://morphcontent.com${window.location.pathname}`} />
      </Helmet>
      
      <div className="app-wrapper flex h-screen overflow-hidden">
        <style>{`
        :root {
          --bg-color: #f3f4f4;
          --primary-color: #0b63c1;
          --button-color: #19a672;
          --glass-bg: rgba(255, 255, 255, 0.65);
          --glass-border: rgba(255, 255, 255, 0.85);
          --glass-shadow: rgba(11, 99, 193, 0.1);
        }

        body {
          background: var(--bg-color);
        }

        /* Glass Effect Utilities */
        .glass {
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--glass-border);
          box-shadow: 0 8px 32px 0 var(--glass-shadow);
        }

        .glass-strong {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 12px 40px 0 var(--glass-shadow);
        }

        .glass-subtle {
          background: rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.6);
        }

        /* Primary Color Overrides */
        .bg-indigo-600, .bg-purple-600 {
          background-color: var(--primary-color) !important;
          color: white !important;
        }
        
        .bg-indigo-100 {
          background-color: var(--primary-color) !important;
          color: white !important;
          opacity: 0.1;
        }

        .text-indigo-600, .text-indigo-700, .text-purple-600 {
          color: var(--primary-color) !important;
        }

        .border-indigo-200, .border-purple-200 {
          border-color: var(--primary-color) !important;
        }

        /* Ensure text is visible on dark blue backgrounds only */
        .bg-blue-600, .bg-blue-500, .bg-blue-700,
        .bg-indigo-600, .bg-purple-600 {
          color: white !important;
        }

        .bg-blue-600 > *, .bg-blue-500 > *, .bg-blue-700 > *,
        .bg-indigo-600 > *, .bg-purple-600 > * {
          color: white !important;
        }
        
        /* Ensure text in light colored boxes is always black */
        .bg-purple-50, .bg-blue-50, .bg-amber-50, .bg-green-50 {
          color: #000000 !important;
        }
        
        .bg-purple-50 *, .bg-blue-50 *, .bg-amber-50 *, .bg-green-50 * {
          color: #000000 !important;
        }

        /* Button Color Overrides */
        button.bg-indigo-600, button.bg-purple-600, 
        .bg-indigo-600:not(.glass):not([class*="bg-gray"]):not([class*="bg-red"]):not([class*="bg-green"]):not([class*="bg-blue"]) {
          background-color: var(--button-color) !important;
        }

        button.bg-indigo-600:hover, button.bg-purple-600:hover {
          background-color: #158a62 !important;
        }

        /* Glass Hover Effects */
        .glass:hover {
          background: rgba(255, 255, 255, 0.75);
          box-shadow: 0 12px 40px 0 rgba(11, 99, 193, 0.15);
          transition: all 0.3s ease;
        }

        /* Frosted Panel Effect */
        .frosted-panel {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0.5) 100%);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px 0 rgba(11, 99, 193, 0.12), inset 0 1px 0 0 rgba(255, 255, 255, 0.9);
        }

        /* Accent Gradients */
        .accent-gradient {
          background: linear-gradient(135deg, var(--primary-color) 0%, var(--button-color) 100%);
        }

        /* Shadow Enhancements */
        .shadow-glass {
          box-shadow: 0 8px 32px 0 var(--glass-shadow);
        }

        /* Sidebar styles */
        .sidebar {
          transition: transform 0.3s ease;
        }

        .sidebar-closed {
          transform: translateX(-100%);
        }
        `}</style>

        {/* Sidebar */}
        <aside className={`sidebar ${!isSidebarOpen ? 'sidebar-closed' : ''} w-64 glass-strong border-r border-gray-200 flex flex-col relative z-20`}>
        {/* Logo & Toggle */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center shadow-glass">
            <PenLine className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Morph Content</h1>
            <p className="text-xs text-gray-500">AI Writing Suite</p>
          </div>
        </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPageName === item.page;
          return (
            <Link
              key={item.page}
              to={createPageUrl(item.page)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Powered by AI
        </p>
        </div>
        </aside>

        {/* Toggle Button (when closed) */}
        {!isSidebarOpen && (
        <button
        onClick={() => setIsSidebarOpen(true)}
        className="fixed left-4 top-4 z-30 glass-strong border border-gray-200 rounded-lg p-2 shadow-glass hover:bg-gray-50"
        >
        <Menu className="w-5 h-5 text-gray-700" />
        </button>
        )}

        {/* Close Button (when open) */}
        {isSidebarOpen && (
        <button
        onClick={() => setIsSidebarOpen(false)}
        className="fixed left-[15rem] top-4 z-30 glass-strong border border-gray-200 rounded-lg p-2 shadow-glass hover:bg-gray-50"
        >
        <X className="w-5 h-5 text-gray-700" />
        </button>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-auto bg-gray-50">
          <ImageQueueProvider>
            <VideoQueueProvider>
              {children}
            </VideoQueueProvider>
          </ImageQueueProvider>
        </div>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'glass-strong',
            style: {
              borderRadius: '12px',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
        </div>
        </HelmetProvider>
        );
        }