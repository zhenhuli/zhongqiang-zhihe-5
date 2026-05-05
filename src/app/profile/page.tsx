'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { ImageCropper } from '@/components/ImageCropper';
import { useToast } from '@/components/Toast';
import { User } from '@/lib/types';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, updateUser, isLoading } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showCropper, setShowCropper] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editField, setEditField] = useState<'nickname' | 'signature' | 'gender'>('nickname');
  const [editValue, setEditValue] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch('/api/messages/unread');
      const data = await response.json();
      if (data.success) {
        setUnreadCount(data.data.count);
      }
    } catch (error) {
      console.error('获取未读消息数失败:', error);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB');
        return;
      }
      setSelectedImage(file);
      setShowCropper(true);
    }
    e.target.value = '';
  };

  const handleCrop = async (croppedBlob: Blob) => {
    console.log('收到裁剪后的图片，大小:', croppedBlob.size, '类型:', croppedBlob.type);
    
    setShowCropper(false);
    setIsSaving(true);

    try {
      const formData = new FormData();
      formData.append('avatar', croppedBlob, 'avatar.jpg');

      console.log('上传头像到服务器...');
      const response = await fetch('/api/user/avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('头像上传响应:', data);

      if (data.success && data.data) {
        console.log('更新用户头像...');
        const success = await updateUser({ avatar: data.data.avatarUrl });
        if (success) {
          console.log('头像更新成功！');
          showToast('头像更新成功');
        } else {
          console.error('头像更新失败');
          showToast('头像更新失败');
        }
      } else {
        console.error('头像上传失败:', data.error);
        showToast(data.error || '头像上传失败');
      }
    } catch (error) {
      console.error('上传头像错误:', error);
      showToast('网络错误，请稍后重试');
    } finally {
      setIsSaving(false);
      setSelectedImage(null);
    }
  };

  const openEditModal = (field: 'nickname' | 'signature' | 'gender') => {
    setEditField(field);
    if (user) {
      if (field === 'gender') {
        setEditValue(user.gender);
      } else {
        setEditValue(user[field] || '');
      }
    }
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!user) return;

    let updates: Partial<User> = {};
    if (editField === 'gender') {
      updates.gender = editValue as 'male' | 'female' | 'unknown';
    } else {
      updates[editField] = editValue;
    }

    setIsSaving(true);
    const success = await updateUser(updates);
    setIsSaving(false);

    if (success) {
      showToast('修改成功');
      setShowEditModal(false);
    } else {
      showToast('修改失败，请稍后重试');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getGenderText = (gender: string) => {
    switch (gender) {
      case 'male': return '男';
      case 'female': return '女';
      default: return '未设置';
    }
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
        <span></span>
        <h1 className="page-title">个人中心</h1>
        <span></span>
      </div>

      <div className="card">
        <div className="avatar-container">
          <div className="avatar-edit-btn" onClick={handleAvatarClick} style={{ position: 'relative' }}>
            <img
              src={user.avatar}
              alt="头像"
              className="avatar"
            />
            <div style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 36,
              height: 36,
              backgroundColor: 'var(--primary)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 18,
              boxShadow: '0 2px 8px rgba(7, 193, 96, 0.3)',
              cursor: 'pointer'
            }}>
              ✏️
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>
        <div className="text-center" style={{ paddingBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{user.nickname}</h2>
          <p style={{ color: 'var(--secondary)', fontSize: 14 }}>{user.signature || '暂无签名'}</p>
        </div>
      </div>

      <div className="card">
        <div
          className="list-item"
          onClick={() => openEditModal('nickname')}
          style={{ cursor: 'pointer' }}
        >
          <span className="list-item-label">昵称</span>
          <span className="list-item-value">
            {user.nickname}
            <span className="arrow">›</span>
          </span>
        </div>
        <div
          className="list-item"
          onClick={() => openEditModal('gender')}
          style={{ cursor: 'pointer' }}
        >
          <span className="list-item-label">性别</span>
          <span className="list-item-value">
            {getGenderText(user.gender)}
            <span className="arrow">›</span>
          </span>
        </div>
        <div
          className="list-item"
          onClick={() => openEditModal('signature')}
          style={{ cursor: 'pointer' }}
        >
          <span className="list-item-label">签名</span>
          <span className="list-item-value">
            {user.signature || '未设置'}
            <span className="arrow">›</span>
          </span>
        </div>
      </div>

      <div className="card">
        <div
          className="list-item"
          onClick={() => router.push('/messages')}
          style={{ cursor: 'pointer' }}
        >
          <span className="list-item-label">消息通知</span>
          <span className="list-item-value">
            {unreadCount > 0 && <span className="badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
            <span className="arrow">›</span>
          </span>
        </div>
      </div>

      <div className="p-16">
        <button
          className="btn btn-outline btn-block"
          onClick={handleLogout}
        >
          退出登录
        </button>
      </div>

      {showCropper && selectedImage && (
        <ImageCropper
          imageFile={selectedImage}
          onCrop={handleCrop}
          onCancel={() => {
            setShowCropper(false);
            setSelectedImage(null);
          }}
        />
      )}

      {showEditModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editField === 'nickname' ? '修改昵称' : editField === 'gender' ? '修改性别' : '修改签名'}
              </h3>
              <span
                className="modal-close"
                onClick={() => setShowEditModal(false)}
              >
                ×
              </span>
            </div>
            <div className="modal-body">
              {editField === 'gender' ? (
                <div className="gender-options">
                  <div
                    className={`gender-option ${editValue === 'male' ? 'selected' : ''}`}
                    onClick={() => setEditValue('male')}
                  >
                    男
                  </div>
                  <div
                    className={`gender-option ${editValue === 'female' ? 'selected' : ''}`}
                    onClick={() => setEditValue('female')}
                  >
                    女
                  </div>
                  <div
                    className={`gender-option ${editValue === 'unknown' ? 'selected' : ''}`}
                    onClick={() => setEditValue('unknown')}
                  >
                    保密
                  </div>
                </div>
              ) : editField === 'signature' ? (
                <textarea
                  className="input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  placeholder="请输入签名"
                  rows={4}
                  maxLength={100}
                  style={{ resize: 'none' }}
                />
              ) : (
                <input
                  type="text"
                  className="input"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  placeholder="请输入昵称"
                  maxLength={20}
                />
              )}
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowEditModal(false)}
                disabled={isSaving}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveEdit}
                disabled={isSaving}
              >
                {isSaving ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
