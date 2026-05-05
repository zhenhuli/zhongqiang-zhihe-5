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
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const containerSize = 200;

  useEffect(() => {
    const url = URL.createObjectURL(imageFile);
    setImageUrl(url);
    setIsImageLoaded(false);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageFile]);

  const handleImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    imageRef.current = img;
    setIsImageLoaded(true);

    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    const minScale = Math.min(containerSize / imgWidth, containerSize / imgHeight);
    setScale(minScale);

    const initialX = (containerSize - imgWidth * minScale) / 2;
    const initialY = (containerSize - imgHeight * minScale) / 2;
    setPosition({ x: initialX, y: initialY });
  }, [containerSize]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    });
  }, [position]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const cropImage = useCallback(() => {
    if (!imageRef.current || !isImageLoaded) {
      console.error('图片未加载完成');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imageRef.current;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    canvas.width = containerSize;
    canvas.height = containerSize;

    ctx.save();
    ctx.beginPath();
    ctx.arc(containerSize / 2, containerSize / 2, containerSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const drawWidth = imgWidth * scale;
    const drawHeight = imgHeight * scale;

    ctx.drawImage(img, position.x, position.y, drawWidth, drawHeight);
    ctx.restore();

    canvas.toBlob((blob) => {
      if (blob) {
        onCrop(blob);
      } else {
        console.error('Canvas 转换为 Blob 失败');
      }
    }, 'image/jpeg', 0.9);
  }, [isImageLoaded, scale, position, onCrop, containerSize]);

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
                cursor: isDragging ? 'grabbing' : 'grab',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview"
                  onLoad={handleImageLoad}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                    transformOrigin: 'top left',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    pointerEvents: 'none'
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
                step="0.1"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                disabled={!isImageLoaded}
              />
            </div>
            <p className="text-center text-sm" style={{ color: 'var(--secondary)' }}>
              拖动调整位置，滑动调整大小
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
