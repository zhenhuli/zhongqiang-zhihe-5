'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { useToast } from '@/components/Toast';
import { Message } from '@/lib/types';

export default function MessagesPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [showDetail, setShowDetail] = useState<Message | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchMessages();
    }
  }, [user]);

  const fetchMessages = async () => {
    setIsLoadingMessages(true);
    try {
      const response = await fetch('/api/messages');
      const data = await response.json();
      if (data.success) {
        setMessages(data.data);
      } else {
        showToast('获取消息列表失败');
      }
    } catch (error) {
      showToast('网络错误，请稍后重试');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleMessageClick = async (message: Message) => {
    if (!message.isRead) {
      try {
        const response = await fetch(`/api/messages/${message.id}/read`, {
          method: 'POST',
        });
        const data = await response.json();
        if (data.success) {
          setMessages(prev => 
            prev.map(m => 
              m.id === message.id ? { ...m, isRead: true } : m
            )
          );
        }
      } catch (error) {
        console.error('标记已读失败:', error);
      }
    }
    setShowDetail({ ...message, isRead: true });
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch('/api/messages/read-all', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        setMessages(prev => 
          prev.map(m => ({ ...m, isRead: true }))
        );
        showToast('已全部标记为已读');
      }
    } catch (error) {
      showToast('操作失败，请稍后重试');
    }
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) {
      return '刚刚';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}小时前`;
    } else if (diff < 604800000) {
      return `${Math.floor(diff / 86400000)}天前`;
    } else {
      return date.toLocaleDateString('zh-CN');
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'system': return '系统';
      case 'notification': return '通知';
      case 'message': return '消息';
      default: return '其他';
    }
  };

  const getTypeClass = (type: string) => {
    switch (type) {
      case 'system': return 'message-type-system';
      case 'notification': return 'message-type-notification';
      case 'message': return 'message-type-message';
      default: return '';
    }
  };

  const getUnreadCount = () => {
    return messages.filter(m => !m.isRead).length;
  };

  if (isLoading || !user) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <span
          onClick={() => router.back()}
          style={{ cursor: 'pointer', fontSize: 18 }}
        >
          ←
        </span>
        <h1 className="page-title">消息通知</h1>
        <span
          onClick={handleMarkAllAsRead}
          style={{ cursor: 'pointer', fontSize: 14, color: getUnreadCount() > 0 ? 'var(--primary)' : 'var(--secondary)' }}
        >
          全部已读
        </span>
      </div>

      {isLoadingMessages ? (
        <div className="loading" style={{ minHeight: 'calc(100vh - 60px)' }}>
          <div className="loading-spinner"></div>
        </div>
      ) : messages.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p className="empty-state-text">暂无消息通知</p>
        </div>
      ) : (
        <div className="card" style={{ margin: 0, borderRadius: 0 }}>
          {messages.map((message) => (
            <div
              key={message.id}
              className="message-item"
              onClick={() => handleMessageClick(message)}
              style={{ cursor: 'pointer' }}
            >
              {!message.isRead && <div className="message-unread-dot"></div>}
              <div className="message-content" style={{ marginLeft: message.isRead ? 0 : 12 }}>
                <div className="message-title">
                  <span className={`message-type ${getTypeClass(message.type)}`}>
                    {getTypeLabel(message.type)}
                  </span>
                  <span style={{ fontWeight: message.isRead ? 400 : 600 }}>
                    {message.title}
                  </span>
                </div>
                <p className="message-text" style={{ 
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {message.content}
                </p>
                <div className="message-time">{formatTime(message.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showDetail && (
        <div className="modal">
          <div className="modal-content" style={{ maxHeight: '85%' }}>
            <div className="modal-header">
              <span className="message-type" style={{ marginRight: 8 }}>
                {getTypeLabel(showDetail.type)}
              </span>
              <h3 className="modal-title" style={{ flex: 1, margin: 0 }}>{showDetail.title}</h3>
              <span
                className="modal-close"
                onClick={() => setShowDetail(null)}
              >
                ×
              </span>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 12, color: 'var(--secondary)', marginBottom: 16 }}>
                {new Date(showDetail.createdAt).toLocaleString('zh-CN')}
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--foreground)' }}>
                {showDetail.content}
              </p>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
