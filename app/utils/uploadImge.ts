import { v2 as cloudinary } from 'cloudinary';

const getCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are missing.');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
};

export interface IUploadedImage {
  url: string;
  publicId: string;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export const validateImage = (file: File): string | null => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, WEBP and AVIF images are allowed.';
  }

  if (file.size === 0) {
    return 'Image file cannot be empty.';
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return 'Image size cannot exceed 5MB.';
  }

  return null;
};

export const uploadImage = async (
  file: File,
  folder = 'codebiruni/templates',
): Promise<IUploadedImage> => {
  const cloudinaryInstance = getCloudinary();

  const validationError = validateImage(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinaryInstance.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          {
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new Error(error?.message || 'Cloudinary image upload failed.'),
          );

          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(buffer);
  });
};

export const deleteImage = async (publicId: string): Promise<boolean> => {
  if (!publicId) {
    return false;
  }

  const cloudinaryInstance = getCloudinary();

  const result = await cloudinaryInstance.uploader.destroy(publicId, {
    resource_type: 'image',
  });

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error('Failed to delete image from Cloudinary.');
  }

  return true;
};
