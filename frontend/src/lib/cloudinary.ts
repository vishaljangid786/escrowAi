export async function uploadToCloudinary(file: File): Promise<string> {
  if (!file) {
    throw new Error("No file provided");
  }

  // Validate file type
  const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const validVideoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'];
  const validTypes = [...validImageTypes, ...validVideoTypes];
  
  if (!validTypes.includes(file.type)) {
    throw new Error(`Invalid file type: ${file.type}. Supported types: images (jpg, png, gif, webp) and videos (mp4, webm, ogg, mov, avi)`);
  }

  const isVideo = validVideoTypes.includes(file.type);
  
  // Validate file size (10MB for images, 100MB for videos)
  const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxSize) {
    const maxSizeMB = isVideo ? '100MB' : '10MB';
    throw new Error(`File size too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Max size: ${maxSizeMB}`);
  }

  const cloudName = import.meta.env.REACT_APP_CLOUDINARY_CLOUD_NAME || 'dgomh6r4g';
  const uploadPreset = import.meta.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || 'salar-products';

  console.log('Uploading to Cloudinary:', {
    fileName: file.name,
    fileSize: `${(file.size / 1024).toFixed(2)}KB`,
    fileType: file.type,
    cloudName,
    uploadPreset
  });

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  // Use appropriate resource type endpoint
  const resourceType = isVideo ? 'video' : 'image';

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Cloudinary error response:', errorText);
      
      let errorMessage = 'Cloudinary upload failed';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    const json = await res.json();
    
    if (!json.secure_url) {
      console.error('No secure_url in response:', json);
      throw new Error('No URL returned from Cloudinary');
    }

    console.log('Upload successful:', json.secure_url);
    return json.secure_url as string;
  } catch (error) {
    console.error('Upload error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to upload image');
  }
}