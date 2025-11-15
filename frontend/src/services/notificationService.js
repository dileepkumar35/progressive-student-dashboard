/**
 * Notification Service
 * Handles fetching, managing, and processing notifications
 * Based on ActivityEvent model from backend
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const notificationService = {
  /**
   * Fetch user notifications from backend
   * @param {number} limit - Number of notifications to fetch
   * @param {string} type - Filter by notification type ('course', 'lesson', 'achievement', etc)
   */
  async getNotifications(limit = 10, type = null) {
    try {
      const token = localStorage.getItem('token_student') || localStorage.getItem('token_mentor');
      if (!token) throw new Error('No authentication token found');

      let url = `${API_URL}/notifications?limit=${limit}`;
      if (type) url += `&type=${type}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch notifications');
      return await response.json();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const token = localStorage.getItem('token_student') || localStorage.getItem('token_mentor');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to mark notification as read');
      return await response.json();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return null;
    }
  },

  /**
   * Get unread notification count
   */
  async getUnreadCount() {
    try {
      const token = localStorage.getItem('token_student') || localStorage.getItem('token_mentor');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_URL}/notifications/unread/count`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch unread count');
      const data = await response.json();
      return data.count || 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  },

  /**
   * Generate mock notifications (for demo/testing)
   */
  generateMockNotifications() {
    const timestamps = [
      new Date(Date.now() - 5 * 60000), // 5 minutes ago
      new Date(Date.now() - 2 * 3600000), // 2 hours ago
      new Date(Date.now() - 24 * 3600000), // 1 day ago
    ];

    return [
      {
        id: '1',
        title: 'New course available',
        description: 'Advanced React has been added to the catalog',
        type: 'course',
        read: false,
        createdAt: timestamps[0],
        actionUrl: '/courses',
      },
      {
        id: '2',
        title: 'Assignment due soon',
        description: 'Submit your JavaScript project by Friday',
        type: 'lesson',
        read: false,
        createdAt: timestamps[1],
        actionUrl: '/my-courses',
      },
      {
        id: '3',
        title: 'Achievement unlocked!',
        description: 'You completed 5 courses - Learner badge awarded',
        type: 'achievement',
        read: true,
        createdAt: timestamps[2],
        actionUrl: '/achievements',
      },
    ];
  },

  /**
   * Format notification timestamp
   */
  formatTime(date) {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return notifDate.toLocaleDateString();
  },

  /**
   * Get notification icon based on type
   */
  getNotificationIcon(type) {
    const icons = {
      course: '📚',
      lesson: '📝',
      achievement: '🏆',
      grade: '⭐',
      message: '💬',
      reminder: '⏰',
      update: '🔔',
    };
    return icons[type] || '📌';
  },
};
