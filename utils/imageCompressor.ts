import imageCompression from 'browser-image-compression';

/**
 * Compresses an image file before upload.
 * Target: <500KB and max 1200px dimension.
 * Includes timeout protection and better error handling.
 */
export async function compressImage(file: File): Promise<File> {
    // Additional validation
    if (!file.type.startsWith('image/')) {
        throw new Error('File is not an image');
    }

    // Skip compression for already small files
    if (file.size < 200 * 1024) { // Less than 200KB
        console.log('File already small, skipping compression:', file.size);
        return file;
    }

    const options = {
        maxSizeMB: 0.5, // 500KB
        maxWidthOrHeight: 1200,
        useWebWorker: true,
        fileType: 'image/jpeg' as const,
        initialQuality: 0.8
    };

    try {
        // Add timeout protection (30 seconds max)
        const compressionPromise = imageCompression(file, options);
        const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Compression timeout')), 30000)
        );

        const compressedFile = await Promise.race([compressionPromise, timeoutPromise]);
        console.log(`Compressed from ${(file.size / 1024).toFixed(2)}KB to ${(compressedFile.size / 1024).toFixed(2)}KB`);
        
        // Validate compressed file
        if (compressedFile.size === 0) {
            throw new Error('Compression resulted in empty file');
        }
        
        return compressedFile;
    } catch (error) {
        console.error('Image compression failed, using original:', error);
        
        // Return original if compression fails, but validate it first
        if (file.size === 0) {
            throw new Error('Original file is empty');
        }
        
        return file;
    }
}
