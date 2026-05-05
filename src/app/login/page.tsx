'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, isLoading } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/profile');
    }
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }

    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login(username, password);
      if (result.success) {
        router.push('/profile');
      } else {
        setError(result.error || '登录失败');
      }
    } catch (err) {
      setError('登录失败，请稍后重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="flex flex-col items-center justify-center min-h-screen p-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold mb-4" style={{ color: 'var(--primary)' }}>
              个人中心
            </h1>
            <p className="text-gray-500">请登录以继续使用</p>
          </div>

          <form onSubmit={handleSubmit} className="card">
            <div className="card-content">
              {error && (
                <div className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#fff2f0', color: '#ff4d4f' }}>
                  {error}
                </div>
              )}

              <div className="input-group">
                <label htmlFor="username">用户名</label>
                <input
                  type="text"
                  id="username"
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  disabled={isSubmitting}
                />
              </div>

              <div className="input-group">
                <label htmlFor="password">密码</label>
                <input
                  type="password"
                  id="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  disabled={isSubmitting}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block mt-4"
                disabled={isSubmitting}
              >
                {isSubmitting ? '登录中...' : '登录'}
              </button>

              <div className="text-center mt-6">
                <p className="text-sm text-gray-500">
                  测试账号：admin / 123456
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
