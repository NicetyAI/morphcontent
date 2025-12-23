import React from 'react';

export default function Layout({ children, currentPageName }) {
  return (
    <div className="app-wrapper">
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
        .bg-indigo-600, .bg-indigo-100, .bg-purple-600 {
          background-color: var(--primary-color) !important;
          color: white !important;
        }

        .text-indigo-600, .text-indigo-700, .text-purple-600 {
          color: var(--primary-color) !important;
        }

        .border-indigo-200, .border-purple-200 {
          border-color: var(--primary-color) !important;
          opacity: 0.3;
        }

        /* Ensure text is visible on blue backgrounds */
        .bg-blue-600, .bg-blue-500, .bg-blue-700 {
          color: white !important;
        }

        [class*="bg-blue-"] {
          color: white !important;
        }

        .bg-indigo-600 *, .bg-blue-600 *, .bg-blue-500 *, .bg-blue-700 * {
          color: white !important;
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
      `}</style>
      {children}
    </div>
  );
}