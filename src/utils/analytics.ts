// Simple analytics wrapper for future integration
export const analytics = {
  track: (event: string, properties?: Record<string, any>) => {
    // For now, just log to console in development
    if (import.meta.env.DEV) {
      console.log('Analytics Event:', event, properties)
    }
    
    // Future: Add Google Analytics, Mixpanel, etc.
    // if (window.gtag) {
    //   window.gtag('event', event, properties)
    // }
  },
  
  pageView: (path: string) => {
    if (import.meta.env.DEV) {
      console.log('Page View:', path)
    }
  }
}