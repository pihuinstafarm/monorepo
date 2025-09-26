import { uploadImageAction, deleteImageAction } from '@/actions/imageActions';

export interface UploadResult {
  url: string;
  path: string;
  rawUrl?: string;
  rawPath?: string;
  listingUrl?: string;
  listingPath?: string;
}

export const uploadImage = async (
  file: File,
  folder: string = 'properties',
  withWatermark: boolean = false
): Promise<UploadResult> => {
  try {
    console.log('Starting client upload:', { fileName: file.name, folder, withWatermark });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    formData.append('withWatermark', withWatermark.toString());

    const result = await uploadImageAction(formData);

    if (result.error) {
      console.error('Upload error:', result.error);
      throw new Error(result.error);
    }

    if (!result.success) {
      throw new Error('Upload failed: No success result returned');
    }

    console.log('Upload successful:', result.success);
    return result.success;
  } catch (error) {
    console.error('Client upload error:', error);
    throw error;
  }
};

export const deleteImage = async (imagePath: string, rawImagePath?: string): Promise<void> => {
  try {
    console.log('Starting client delete:', { imagePath, rawImagePath });

    const result = await deleteImageAction(imagePath, rawImagePath);

    if (result.error) {
      console.error('Delete error:', result.error);
      throw new Error(result.error);
    }

    console.log('Delete completed successfully');
  } catch (error) {
    console.error('Client delete error:', error);
    throw error;
  }
};