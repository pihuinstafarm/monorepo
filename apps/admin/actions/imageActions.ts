"use server";

import { isAdmin } from "@/utils/admin-only";
import { adminStorage } from "@/utils/firebase-admin";
import { db } from "@repo/db/db";
import { settings } from "@repo/db/schema";
import { eq } from "@repo/db/drizzle-orm";
import { v4 as uuidv4 } from 'uuid';

export interface UploadResult {
  url: string;
  path: string;
  rawUrl?: string;
  rawPath?: string;
  listingUrl?: string;
  listingPath?: string;
}

export const uploadImageAction = async (
  formData: FormData
): Promise<{ success?: UploadResult; error?: string }> => {
  try {
    console.log('Starting image upload process...');
    
    const admin = await isAdmin();
    if (!admin) {
      console.log('Unauthorized access attempt');
      return { error: "Unauthorized" };
    }

    if (!adminStorage) {
      console.error('Firebase Storage is not initialized');
      return { error: "Firebase Storage is not initialized. Check your Firebase configuration." };
    }

    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string || 'properties';
    const withWatermark = formData.get('withWatermark') === 'true';

    if (!file) {
      console.log('No file provided');
      return { error: "No file provided" };
    }

    console.log('File details:', {
      name: file.name,
      type: file.type,
      size: file.size,
      folder: folder,
      withWatermark: withWatermark
    });

    const fileExtension = file.name.split('.').pop() || 'jpg';
    const baseFileName = uuidv4();
    
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const bucket = adminStorage.bucket();
    
    // Always upload original image first
    const originalPath = `${folder}/${baseFileName}_original.${fileExtension}`;
    const originalFile = bucket.file(originalPath);
    
    await originalFile.save(buffer, {
      metadata: {
        contentType: file.type,
      },
      validation: false,
    });

    await originalFile.makePublic();
    const rawUrl = `https://storage.googleapis.com/${bucket.name}/${originalPath}`;

    let result: UploadResult = {
      url: rawUrl, // Will be updated if watermarks are successful
      path: originalPath, // Will be updated if watermarks are successful
      rawUrl: rawUrl,
      rawPath: originalPath
    };

    // If watermark is requested, create watermarked versions
    if (withWatermark) {
      try {
        // Get watermark URLs from settings
        const watermarkSettings = await getWatermarkUrls();
        
        console.log('Watermark settings retrieved:', watermarkSettings);
        
        if (!watermarkSettings.instafarmWatermarkUrl || !watermarkSettings.listingWatermarkUrl) {
          console.warn('Watermark URLs not configured:', watermarkSettings);
          console.warn('Available watermark URLs:', {
            instafarmWatermarkUrl: watermarkSettings.instafarmWatermarkUrl ? 'SET' : 'NOT SET',
            listingWatermarkUrl: watermarkSettings.listingWatermarkUrl ? 'SET' : 'NOT SET'
          });
          return { success: result };
        }

        console.log('Creating watermarked versions...');

        // Upload instafarm watermarked version
        const instafarmBuffer = await addWatermarkOnServer(buffer, file.type, 'instafarm', watermarkSettings.instafarmWatermarkUrl);
        const instafarmPath = `${folder}/${baseFileName}_instafarm.${fileExtension}`;
        const instafarmFileRef = bucket.file(instafarmPath);
        
        await instafarmFileRef.save(instafarmBuffer, {
          metadata: {
            contentType: file.type,
          },
          validation: false,
        });

        await instafarmFileRef.makePublic();
        const instafarmUrl = `https://storage.googleapis.com/${bucket.name}/${instafarmPath}`;

        // Upload listing watermarked version  
        const listingBuffer = await addWatermarkOnServer(buffer, file.type, 'listing', watermarkSettings.listingWatermarkUrl);
        const listingPath = `${folder}/${baseFileName}_listing.${fileExtension}`;
        const listingFileRef = bucket.file(listingPath);
        
        await listingFileRef.save(listingBuffer, {
          metadata: {
            contentType: file.type,
          },
          validation: false,
        });

        await listingFileRef.makePublic();
        const listingUrl = `https://storage.googleapis.com/${bucket.name}/${listingPath}`;

        // Update result with watermarked URLs
        result.url = instafarmUrl; // Default display URL (instafarm watermarked)
        result.path = instafarmPath;
        result.listingUrl = listingUrl;
        result.listingPath = listingPath;
        
        console.log('Watermarks applied successfully:', {
          originalUrl: rawUrl,
          instafarmUrl: instafarmUrl,
          listingUrl: listingUrl
        });
      } catch (watermarkError) {
        console.error('Watermark creation failed, using original image:', watermarkError);
        // Continue with original image if watermark fails
      }
    }

    console.log('Upload completed successfully');
    return { success: result };
      
  } catch (error) {
    console.error('Error uploading image:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('invalid_grant')) {
        return { error: "Firebase authentication failed. Please check your service account configuration." };
      } else if (error.message.includes('Permission denied')) {
        return { error: "Storage permission denied. Please check your Firebase Storage rules." };
      } else if (error.message.includes('quota')) {
        return { error: "Storage quota exceeded. Please check your Firebase Storage usage." };
      }
    }
    
    return { error: `Failed to upload image: ${error}` };
  }
};

async function getWatermarkUrls(): Promise<{instafarmWatermarkUrl: string | null, listingWatermarkUrl: string | null}> {
  try {
    console.log('Fetching watermark URLs from settings...');
    
    const [watermarkSetting] = await db
      .select({ 
        instafarmWatermarkUrl: settings.instafarmWatermarkUrl,
        listingWatermarkUrl: settings.listingWatermarkUrl
      })
      .from(settings)
      .where(eq(settings.id, 'site_settings'))
      .limit(1);

    console.log('Raw watermark setting from DB:', watermarkSetting);

    const result = {
      instafarmWatermarkUrl: watermarkSetting?.instafarmWatermarkUrl || null,
      listingWatermarkUrl: watermarkSetting?.listingWatermarkUrl || null
    };

    console.log('Processed watermark URLs:', result);
    return result;
  } catch (error) {
    console.error('Failed to get watermark URLs:', error);
    return {
      instafarmWatermarkUrl: null,
      listingWatermarkUrl: null
    };
  }
}

async function addWatermarkOnServer(
  imageBuffer: Buffer, 
  contentType: string, 
  watermarkType: 'instafarm' | 'listing',
  watermarkUrl: string | null
): Promise<Buffer> {
  try {
    console.log(`Starting ${watermarkType} watermark process...`);
    
    // Try to require sharp with better error handling
    let sharp;
    try {
      sharp = require('sharp');
    } catch (sharpError) {
      console.error('Sharp module error:', sharpError);
      // Try alternative approach - using dynamic import
      try {
        const sharpModule = await import('sharp');
        sharp = sharpModule.default || sharpModule;
      } catch (importError) {
        console.error('Sharp import error:', importError);
        throw new Error('Sharp image processing library is not available. Please ensure it is properly installed.');
      }
    }
    
    if (!watermarkUrl) {
      console.log(`${watermarkType} watermark not configured, skipping watermark`);
      throw new Error(`${watermarkType} watermark not configured`);
    }
    
    console.log(`Using ${watermarkType} watermark:`, watermarkUrl);
    
    // Download watermark from URL
    const watermarkBuffer = await downloadImageBuffer(watermarkUrl);
    
    // Get image dimensions
    const { width, height } = await sharp(imageBuffer).metadata();
    
    if (!width || !height) {
      throw new Error('Could not determine image dimensions');
    }
    
    console.log(`Image dimensions: ${width}x${height}`);
    
    // Calculate watermark size (10% of image width, max 200px, min 50px)
    const watermarkSize = Math.max(50, Math.min(Math.floor(width * 0.1), 200));
    
    console.log(`Watermark size: ${watermarkSize}px`);
    
    // Resize and prepare watermark with opacity
    const resizedWatermark = await sharp(watermarkBuffer)
      .resize(watermarkSize, watermarkSize, { fit: 'contain' })
      .png() // Convert to PNG to support transparency
      .composite([{
        input: Buffer.from([255, 255, 255, Math.floor(255 * 0.7)]), // White overlay with 70% opacity
        raw: { width: 1, height: 1, channels: 4 },
        tile: true,
        blend: 'multiply'
      }])
      .toBuffer();

    // Calculate position for bottom-right with padding
    const padding = 20;
    const left = width - watermarkSize - padding;
    const top = height - watermarkSize - padding;

    console.log(`Watermark position: left=${left}, top=${top}`);

    // Add watermark to image
    const watermarkedImage = await sharp(imageBuffer)
      .composite([{
        input: resizedWatermark,
        left: Math.max(0, left),
        top: Math.max(0, top),
        blend: 'over'
      }])
      .jpeg({ quality: 90 })
      .toBuffer();

    console.log(`${watermarkType} watermark applied successfully`);
    return watermarkedImage;
    
  } catch (error) {
    console.error(`${watermarkType} watermark failed:`, error);
    throw error;
  }
}

async function downloadImageBuffer(url: string): Promise<Buffer> {
  console.log('Downloading watermark from URL:', url);
  
  return new Promise((resolve, reject) => {
    const https = require('https');
    const http = require('http');
    
    const client = url.startsWith('https:') ? https : http;
    
    client.get(url, (response: any) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${response.statusCode}`));
        return;
      }
      
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('end', () => {
        console.log('Watermark download completed, size:', Buffer.concat(chunks).length);
        resolve(Buffer.concat(chunks));
      });
      response.on('error', reject);
    }).on('error', reject);
  });
}

const extractPathFromUrl = (url: string): string => {
  if (!url) return '';
  
  // If it's already a path (doesn't start with http), return as is
  if (!url.startsWith('http')) {
    return url;
  }
  
  // Extract path from Firebase Storage URL
  // Format: https://storage.googleapis.com/bucket-name/path/to/file
  const urlParts = url.split('/');
  const bucketIndex = urlParts.findIndex(part => part.includes('.firebasestorage.app') || part.includes('.googleapis.com'));
  
  if (bucketIndex !== -1 && bucketIndex < urlParts.length - 1) {
    // Skip the bucket name and return the rest as path
    return urlParts.slice(bucketIndex + 2).join('/');
  }
  
  return url;
};

export const deleteImageAction = async (
  imagePath: string, 
  rawImagePath?: string,
  listingImagePath?: string
): Promise<{ success?: boolean; error?: string }> => {
  try {
    console.log('Starting image deletion process...');
    console.log('Original paths:', { imagePath, rawImagePath, listingImagePath });
    
    const admin = await isAdmin();
    if (!admin) {
      console.log('Unauthorized delete attempt');
      return { error: "Unauthorized" };
    }

    if (!adminStorage) {
      console.warn('Firebase Storage is not initialized. Cannot delete images.');
      return { success: true };
    }

    const bucket = adminStorage.bucket();
    const deletePromises = [];
    
    // Extract proper paths from URLs if needed
    const mainPath = extractPathFromUrl(imagePath);
    const rawPath = rawImagePath ? extractPathFromUrl(rawImagePath) : null;
    const listingPath = listingImagePath ? extractPathFromUrl(listingImagePath) : null;
    
    console.log('Extracted paths:', { mainPath, rawPath, listingPath });
    
    // Delete main image (instafarm watermarked)
    if (mainPath) {
      const deleteMainImage = async () => {
        try {
          const imageFile = bucket.file(mainPath);
          const [exists] = await imageFile.exists();
          if (exists) {
            await imageFile.delete();
            console.log('Main image deleted:', mainPath);
          } else {
            console.log('Main image does not exist:', mainPath);
          }
        } catch (error) {
          console.log('Failed to delete main image:', error);
        }
      };
      deletePromises.push(deleteMainImage());
    }
    
    // Delete raw image if different from main image
    if (rawPath && rawPath !== mainPath) {
      const deleteRawImage = async () => {
        try {
          const rawImageFile = bucket.file(rawPath);
          const [exists] = await rawImageFile.exists();
          if (exists) {
            await rawImageFile.delete();
            console.log('Raw image deleted:', rawPath);
          } else {
            console.log('Raw image does not exist:', rawPath);
          }
        } catch (error) {
          console.log('Failed to delete raw image:', error);
        }
      };
      deletePromises.push(deleteRawImage());
    }
    
    // Delete listing image if different from main and raw images
    if (listingPath && listingPath !== mainPath && listingPath !== rawPath) {
      const deleteListingImage = async () => {
        try {
          const listingImageFile = bucket.file(listingPath);
          const [exists] = await listingImageFile.exists();
          if (exists) {
            await listingImageFile.delete();
            console.log('Listing image deleted:', listingPath);
          } else {
            console.log('Listing image does not exist:', listingPath);
          }
        } catch (error) {
          console.log('Failed to delete listing image:', error);
        }
      };
      deletePromises.push(deleteListingImage());
    }
    
    // Wait for all deletions to complete
    await Promise.allSettled(deletePromises);
    
    console.log('Image deletion process completed');
    return { success: true };
    
  } catch (error) {
    console.error('Error deleting image:', error);
    return { success: true };
  }
};