'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { APICourseImage } from '@/types/course';
import { Button } from '@/components/ui/button';

interface CourseImageGalleryProps {
  images: APICourseImage[];
  className?: string;
}

export const CourseImageGallery: React.FC<CourseImageGalleryProps> = ({ images, className }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());

  if (!images || images.length === 0) return null;

  const handleImageError = (index: number) => {
    setImageErrors((prev) => new Set([...prev, index]));
  };

  const isRawImage = (url?: string) => typeof url === 'string' && url.startsWith('x-raw-image:');

  const openLightbox = (index: number) => {
    if (!imageErrors.has(index)) {
      setSelectedImageIndex(index);
    }
  };

  const closeLightbox = () => {
    setSelectedImageIndex(null);
  };

  const navigateImage = (direction: 'prev' | 'next') => {
    if (selectedImageIndex === null) return;
    
    let newIndex = direction === 'next' ? selectedImageIndex + 1 : selectedImageIndex - 1;
    
    // Loop around
    if (newIndex >= images.length) newIndex = 0;
    if (newIndex < 0) newIndex = images.length - 1;
    
    setSelectedImageIndex(newIndex);
  };

  const selectedImage = selectedImageIndex !== null ? images[selectedImageIndex] : null;

  return (
    <>
      {/* Image Grid */}
      <div className={cn('space-y-4', className)}>
        <div
          className={cn(
            'grid gap-4',
            images.length === 1 && 'grid-cols-1',
            images.length === 2 && 'grid-cols-1 sm:grid-cols-2',
            images.length >= 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          )}
        >
          {images.map((image, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                'group relative aspect-video overflow-hidden rounded-lg border border-border bg-muted/30',
                !imageErrors.has(index) && 'cursor-pointer hover:shadow-lg transition-all duration-300'
              )}
              onClick={() => openLightbox(index)}
            >
              {!imageErrors.has(index) ? (
                <>
                  {isRawImage(image.url) ? (
                    <img
                      src={image.url}
                      alt={image.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={() => handleImageError(index)}
                    />
                  ) : (
                    <Image
                      src={image.url}
                      alt={image.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={() => handleImageError(index)}
                    />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-sm font-medium line-clamp-2 drop-shadow-lg">{image.title}</p>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center space-y-2">
                    <div className="text-4xl">🖼️</div>
                    <p className="text-sm px-4">Image unavailable</p>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage !== null && selectedImageIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/20 z-10"
              onClick={closeLightbox}
            >
              <X className="w-6 h-6" />
            </Button>

            {/* Navigation Buttons */}
            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 text-white hover:bg-white/20 z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateImage('prev');
                  }}
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 text-white hover:bg-white/20 z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateImage('next');
                  }}
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              </>
            )}

            {/* Image Container */}
            <motion.div
              key={selectedImageIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative max-w-7xl max-h-[90vh] w-full h-full flex flex-col items-center justify-center p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full flex items-center justify-center">
                {isRawImage(selectedImage.url) ? (
                  // Native img for custom scheme sources
                  // Use max dimensions so it respects the lightbox container
                  <img
                    src={selectedImage.url}
                    alt={selectedImage.title}
                    className="max-w-full max-h-full object-contain"
                    onError={() => handleImageError(selectedImageIndex as number)}
                  />
                ) : (
                  <Image
                    src={selectedImage.url}
                    alt={selectedImage.title}
                    fill
                    sizes="90vw"
                    className="object-contain"
                    priority
                  />
                )}
              </div>

              {/* Image Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-6 text-white">
                <h3 className="font-semibold text-lg mb-1">{selectedImage.title}</h3>
                {images.length > 1 && (
                  <p className="text-sm text-white/60 mt-2">
                    {selectedImageIndex + 1} / {images.length}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CourseImageGallery;
