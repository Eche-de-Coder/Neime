// Vercel Web Analytics Initialization
// This script initializes Vercel Web Analytics for the site
// Documentation: https://vercel.com/docs/analytics/quickstart

(function() {
  // Load the Vercel Analytics script
  if (typeof window !== 'undefined') {
    // Initialize the queue for analytics events
    window.va = window.va || function() {
      (window.vaq = window.vaq || []).push(arguments);
    };
    
    // Load the analytics script
    var script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  }
})();
