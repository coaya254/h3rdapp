export class NotificationService {
  private permission: NotificationPermission = 'default'
  
  async init() {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission()
    }
  }
  
  async show(title: string, options?: NotificationOptions) {
    if (this.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        ...options
      })
      
      notification.onclick = () => {
        window.focus()
        notification.close()
      }
      
      // Auto close after 5 seconds
      setTimeout(() => notification.close(), 5000)
    }
  }
  
  async showNewComment(username: string, storyTitle: string) {
    await this.show(`New comment from ${username}`, {
      body: `on "${storyTitle}"`,
      tag: 'comment'
    })
  }
  
  async showNewReaction(username: string, reaction: string) {
    await this.show(`${username} reacted`, {
      body: `${reaction} to your story`,
      tag: 'reaction'
    })
  }
  
  async showPromiseUpdate(promiseTitle: string, status: string) {
    await this.show('Promise Updated', {
      body: `"${promiseTitle}" is now ${status}`,
      tag: 'promise'
    })
  }
}

export default new NotificationService()