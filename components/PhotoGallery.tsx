import React, { useState, useRef } from 'react';
import { Plus, X, GripVertical, Loader2, ImagePlus } from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';
import { storageService } from '../storageService';

interface PhotoGalleryProps {
    images: string[];
    userId: string;
    onChange: (images: string[]) => void;
    maxPhotos?: number;
}

export const PhotoGallery = ({ images, userId, onChange, maxPhotos = 6 }: PhotoGalleryProps) => {
    const [uploading, setUploading] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        try {
            const newImages = [...images];
            let uploadErrors: string[] = [];

            for (let i = 0; i < files.length && newImages.length < maxPhotos; i++) {
                try {
                    const file = files[i];
                    console.log(`Processing file ${i + 1}/${files.length}:`, file.name);
                    
                    // Validate file before compression
                    const validation = storageService.validateImageFile(file);
                    if (!validation.valid) {
                        uploadErrors.push(`${file.name}: ${validation.error}`);
                        continue;
                    }

                    const compressed = await compressImage(file);
                    const url = await storageService.uploadProfileImage(compressed, userId, (progress) => {
                        console.log(`Upload progress for ${file.name}:`, progress);
                    });
                    newImages.push(url);
                    console.log(`Successfully uploaded ${file.name}`);
                } catch (error) {
                    console.error(`Failed to upload file ${files[i].name}:`, error);
                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                    uploadErrors.push(`${files[i].name}: ${errorMessage}`);
                }
            }

            onChange(newImages);
            
            // Show summary of results
            if (uploadErrors.length > 0) {
                const successCount = newImages.length - images.length;
                const errorMessage = `Uploaded ${successCount} image(s) successfully. ${uploadErrors.length} failed:\n${uploadErrors.join('\n')}`;
                alert(errorMessage);
            } else {
                console.log(`Successfully uploaded ${newImages.length - images.length} images`);
            }
        } catch (error) {
            console.error('Upload failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to upload images. Please try again.';
            alert(errorMessage);
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleRemove = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        onChange(newImages);
    };

    const handleDragStart = (index: number) => {
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;

        const newImages = [...images];
        const draggedItem = newImages[draggedIndex];
        newImages.splice(draggedIndex, 1);
        newImages.splice(index, 0, draggedItem);
        onChange(newImages);
        setDraggedIndex(index);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
    };

    return (
        <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] ml-2">
                Photos ({images.length}/{maxPhotos})
            </label>
            <div className="grid grid-cols-3 gap-4">
                {images.map((img, index) => (
                    <div
                        key={img}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        className={`relative aspect-square rounded-2xl overflow-hidden group cursor-move border-2 ${draggedIndex === index ? 'border-indigo-500 opacity-50' : 'border-transparent'
                            }`}
                    >
                        <img src={img} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <GripVertical className="w-6 h-6 text-white" />
                        </div>
                        <button
                            onClick={() => handleRemove(index)}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        {index === 0 && (
                            <span className="absolute bottom-2 left-2 px-2 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full uppercase">
                                Main
                            </span>
                        )}
                    </div>
                ))}

                {images.length < maxPhotos && (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        onDrop={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            
                            const files = Array.from(e.dataTransfer.files);
                            const imageFiles = files.filter(file => file.type.startsWith('image/'));
                            
                            if (imageFiles.length === 0) {
                                alert('Please drop image files only');
                                return;
                            }
                            
                            // Trigger file processing
                            const fakeEvent = {
                                target: { files: imageFiles as FileList }
                            } as unknown as React.ChangeEvent<HTMLInputElement>;
                            
                            await handleFileSelect(fakeEvent);
                        }}
                        className={`aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-indigo-300 hover:bg-indigo-50 transition-all cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {uploading ? (
                            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                        ) : (
                            <>
                                <ImagePlus className="w-8 h-8 text-gray-300" />
                                <span className="text-xs text-gray-400 font-bold">Add Photo</span>
                                <span className="text-xs text-gray-300 text-center px-2">Click or drag & drop</span>
                            </>
                        )}
                    </div>
                )}
            </div>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />
            <p className="text-xs text-gray-400 text-center">
                Drag to reorder. First photo is your main profile picture.
            </p>
        </div>
    );
};
