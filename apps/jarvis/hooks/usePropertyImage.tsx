import { useState, useEffect } from "react";
import { getDownloadURL, ref, listAll } from "firebase/storage";
import { getStorage } from "firebase/storage";

export const usePropertyImage = (propertyId: string | null) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const storage = getStorage();

  useEffect(() => {
    const fetchFirstImage = async () => {
      if (!propertyId) {
        setImageUrl(null);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        const folderRef = ref(storage, `property/images/${propertyId}`);
        const result = await listAll(folderRef);
        
        if (result.items.length > 0) {
          // Get the first image
          const firstImageRef = result.items[0];
          const downloadURL = await getDownloadURL(firstImageRef);
          setImageUrl(downloadURL);
        } else {
          // No images uploaded, return null to use default image
          setImageUrl(null);
        }
      } catch (err) {
        console.error("Error fetching property image:", err);
        setError("Failed to load property image.");
        setImageUrl(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFirstImage();
  }, [propertyId]);

  return { imageUrl, isLoading, error };
}; 