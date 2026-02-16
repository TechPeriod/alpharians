import imageCompression from 'browser-image-compression';
import { ref, uploadBytes, getDownloadURL, uploadBytesResumable } from "firebase/storage";
import { storage } from "./firebase";

interface UploadProgress {
    progress: number;
    status: 'uploading' | 'complete' | 'error';
    error?: string;
}

// Cloudinary Configuration (Unsigned Upload)
// Get these from Cloudinary Settings -> Upload -> Upload Presets (Set to Unsigned)
const CLOUDINARY_CLOUD_NAME = 'du8rdczon'; // Successfully updated with your Cloud Name
const CLOUDINARY_UPLOAD_PRESET = 'AlpDat'; // Updated with your preset name

export const storageService = {
    async uploadProfileImage(file: File, userId: string, onProgress?: (progress: UploadProgress) => void): Promise<string> {
        // Validate file
        const validationResult = this.validateImageFile(file);
        if (!validationResult.valid) {
            throw new Error(validationResult.error);
        }

        const uploadFn = async () => {
            let fileToUpload = file;

            // 1. Compress image before sending
            onProgress?.({ progress: 5, status: 'uploading' });
            try {
                const options = {
                    maxSizeMB: 0.8,
                    maxWidthOrHeight: 1200,
                    useWebWorker: true
                };
                fileToUpload = await imageCompression(file, options);
            } catch (e) {
                console.warn("Compression failed, using original:", e);
            }

            // 2. Upload to Cloudinary (Bypassing Firebase Permission Issues)
            try {
                onProgress?.({ progress: 20, status: 'uploading' });

                const formData = new FormData();
                formData.append('file', fileToUpload);
                formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
                formData.append('public_id', `profiles/${userId}/${Date.now()}`);
                formData.append('folder', 'alpha_date_profiles');
                formData.append('use_filename', 'true');
                formData.append('unique_filename', 'false');

                const response = await fetch(
                    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
                    {
                        method: 'POST',
                        body: formData,
                    }
                );

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error?.message || 'Cloudinary upload failed');
                }

                const data = await response.json();
                onProgress?.({ progress: 100, status: 'complete' });
                return data.secure_url;

            } catch (error) {
                console.error("Cloudinary error, falling back to Firebase (just in case):", error);

                // Final Fallback: Attempt Firebase Storage anyway
                const path = `profiles/${userId}/${Date.now()}_${fileToUpload.name}`;
                const storageRef = ref(storage, path);
                await uploadBytes(storageRef, fileToUpload);
                return await getDownloadURL(storageRef);
            }
        };

        try {
            return await this.uploadWithRetry(uploadFn);
        } catch (error) {
            console.error("Error uploading image after retries:", error);
            const msg = this.getErrorMessage(error);
            throw new Error(msg);
        }
    },

    async uploadVoiceBio(file: File, userId: string, onProgress?: (progress: UploadProgress) => void): Promise<string> {
        // Validate audio file
        const validationResult = this.validateAudioFile(file);
        if (!validationResult.valid) {
            throw new Error(validationResult.error);
        }

        const uploadFn = () => {
            const storageRef = ref(storage, `voiceBios/${userId}/${Date.now()}_${file.name}`);

            const uploadTask = uploadBytesResumable(storageRef, file);

            return new Promise<string>((resolve, reject) => {
                uploadTask.on('state_changed',
                    (snapshot) => {
                        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        onProgress?.({
                            progress: Math.round(progress),
                            status: 'uploading'
                        });
                    },
                    (error) => {
                        console.error("Voice upload error:", error);
                        const errorMessage = this.getErrorMessage(error);
                        onProgress?.({
                            progress: 0,
                            status: 'error',
                            error: errorMessage
                        });
                        reject(new Error(errorMessage));
                    },
                    async () => {
                        try {
                            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                            onProgress?.({
                                progress: 100,
                                status: 'complete'
                            });
                            resolve(downloadURL);
                        } catch (error) {
                            console.error("Error getting voice download URL:", error);
                            reject(new Error("Failed to get download URL"));
                        }
                    }
                );
            });
        };

        try {
            return await this.uploadWithRetry(uploadFn);
        } catch (error) {
            console.error("Error uploading voice bio:", error);
            throw error;
        }
    },

    validateImageFile(file: File): { valid: boolean; error?: string } {
        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return {
                valid: false,
                error: 'Invalid file type. Please upload JPEG, PNG, or WebP images.'
            };
        }

        // Check file size (10MB max before compression)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return {
                valid: false,
                error: 'File too large. Please choose an image smaller than 10MB.'
            };
        }

        return { valid: true };
    },

    validateAudioFile(file: File): { valid: boolean; error?: string } {
        // Check file type
        const allowedTypes = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav'];
        if (!allowedTypes.includes(file.type)) {
            return {
                valid: false,
                error: 'Invalid audio format. Please upload WebM, MP4, MP3, or WAV files.'
            };
        }

        // Check file size (5MB max for audio)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            return {
                valid: false,
                error: 'Audio file too large. Please choose a file smaller than 5MB.'
            };
        }

        return { valid: true };
    },

    async uploadWithRetry(uploadFn: () => Promise<string>, maxRetries: number = 3, delayMs: number = 1000): Promise<string> {
        let lastError: Error;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await uploadFn();
            } catch (error) {
                lastError = error instanceof Error ? error : new Error('Upload failed');

                // Don't retry on certain errors
                if (this.shouldNotRetry(lastError)) {
                    throw lastError;
                }

                if (attempt < maxRetries) {
                    console.warn(`Upload attempt ${attempt} failed, retrying in ${delayMs}ms:`, lastError);
                    await new Promise(resolve => setTimeout(resolve, delayMs * attempt)); // Exponential backoff
                }
            }
        }

        throw lastError;
    },

    shouldNotRetry(error: Error): boolean {
        const nonRetryableErrors = [
            'You are not authorized to upload files',
            'Invalid file type',
            'File too large',
            'Storage quota exceeded'
        ];

        return nonRetryableErrors.some(nonRetryableError =>
            error.message.includes(nonRetryableError)
        );
    },

    getErrorMessage(error: any): string {
        if (error.code === 'storage/unauthorized') {
            return 'You are not authorized to upload files. Please sign in again.';
        } else if (error.code === 'storage/canceled') {
            return 'Upload was cancelled.';
        } else if (error.code === 'storage/unknown') {
            return 'An unknown error occurred during upload.';
        } else if (error.code === 'storage/quota-exceeded') {
            return 'Storage quota exceeded. Please try a smaller file.';
        } else if (error.message) {
            return error.message;
        } else {
            return 'Upload failed. Please try again.';
        }
    }
};
