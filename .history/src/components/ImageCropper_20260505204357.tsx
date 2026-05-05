'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ImageCropperProps {
  imageFile: File;
  onCrop: (croppedBlob: Blob) => void;
  onCancel: () => void;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({ imageFile, onCrop, onCancel }) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const containerSize = 200;

  useEffect(() => {
    const url = URL.createObjectURL(imageFile);
    setImageUrl(url);
    setIsImageLoaded(false);
    setScale(1);
    setPosition({ x: 0, y: 0 });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageFile]);

  const handleImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    imageRef.current = img;
    
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;
    
    setImageDimensions({ width: naturalWidth, height: naturalHeight });
    setIsImageLoaded(true);

    const minScale = Math.min(containerSize / naturalWidth, containerSize / naturalHeight);
    setScale(minScale);

    const scaledWidth = naturalWidth * minScale;
    const scaledHeight = naturalHeight * minScale;
    const initialX = (containerSize - scaledWidth) / 2;
    const initialY = (containerSize - scaledHeight) / 2;
    setPosition({ x: initialX, y: initialY });
  }, [containerSize]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isImageLoaded) return;
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  }, [isImageLoaded, position]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !isImageLoaded) return;
    
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, isImageLoaded, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!isImageLoaded) return;
    const touch = e.touches[0];
    
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    });
  }, [isImageLoaded, position]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !isImageLoaded) return;
    const touch = e.touches[0];
    
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  }, [isDragging, isImageLoaded, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const cropImage = useCallback(() => {
    if (!imageRef.current || !isImageLoaded) {
      console.error('图片未加载完成');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      console.error('Canvas 不存在');
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('无法获取 Canvas 上下文');
      return;
    }

    canvas.width = containerSize;
    canvas.height = containerSize;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, containerSize, containerSize);

    ctx.save();
    ctx.beginPath();
    ctx.arc(containerSize / 2, containerSize / 2, containerSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const drawWidth = imageDimensions.width * scale;
    const drawHeight = imageDimensions.height * scale;

    console.log('裁剪参数:', {
      position: position,
      scale: scale,
      drawWidth: drawWidth,
      drawHeight: drawHeight,
      imageDimensions: imageDimensions
    });

    ctx.drawImage(
      imageRef.current,
      position.x,
      position.y,
      drawWidth,
      drawHeight
    );
    ctx.restore();

    canvas.toBlob((blob) => {
      if (blob) {
        console.log('裁剪成功，Blob 大小:', blob.size);
        onCrop(blob);
      } else {
        console.error('Canvas 转换为 Blob 失败');
        alert('裁剪失败，请重试');
      }
    }, 'image/jpeg', 0.95);
  }, [isImageLoaded, scale, position, imageDimensions, onCrop, containerSize]);

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">裁剪头像</h3>
          <span className="modal-close" onClick={onCancel}>×</span>
        </div>
        <div className="modal-body">
          <div className="image-cropper">
            <div
              ref={previewRef}
              className="image-preview"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{ 
                cursor: isImageLoaded ? (isDragging ? 'grabbing' : 'grab') : 'wait',
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#f0f0f0'
              }}
            >
              {!isImageLoaded && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#999'
                }}>
                  加载中...
                </div>
              )}
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview"
                  onLoad={handleImageLoad}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    width: imageDimensions.width || 'auto',
                    height: imageDimensions.height || 'auto',
                    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                    transformOrigin: 'top left',
                    cursor: isImageLoaded ? (isDragging ? 'grabbing' : 'grab') : 'wait',
                    userSelect: 'none',
                    pointerEvents: 'none',
                    opacity: isImageLoaded ? 1 : 0
                  }}
                  draggable={false}
                />
              )}
            </div>
            <div className="slider-container">
              <div className="slider-label">
                <span>缩放</span>
                <span>{Math.round(scale * 100)}%</span>
              </div>
              <input
                type="range"
                className="slider"
                min="0.5"
                max="3"
                step="0.05"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                disabled={!isImageLoaded}
              />
            </div>
            <p className="text-center text-sm" style={{ color: 'var(--secondary)' }}>
              {isImageLoaded ? '拖动调整位置，滑动调整大小' : '图片加载中...'}
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>
            取消
          </button>
          <button 
            className="btn btn-primary" 
            onClick={cropImage}
            disabled={!isImageLoaded}
          >
            确定
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};
