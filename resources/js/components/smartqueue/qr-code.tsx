import React from 'react';

interface QRCodeProps {
    value: string;
    size?: number;
    className?: string;
}

export function QRCode({ value, size = 200, className = '' }: QRCodeProps) {
    // For now, we'll use a simple QR code API service
    // In production, you might want to use a proper QR code library like qrcode.js
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`;
    
    return (
        <div className={`inline-block ${className}`}>
            <img 
                src={qrCodeUrl} 
                alt="QR Code"
                width={size}
                height={size}
                className="border border-gray-200 rounded"
                onError={(e) => {
                    // Fallback if QR service is unavailable
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'flex items-center justify-center bg-gray-100 border border-gray-200 rounded text-gray-500 text-sm';
                    fallback.style.width = `${size}px`;
                    fallback.style.height = `${size}px`;
                    fallback.textContent = 'QR Code non disponible';
                    target.parentNode?.insertBefore(fallback, target);
                }}
            />
        </div>
    );
}