import { usePopup } from "@/store/loadingPopupStore";
import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { randomUUID } from "@/lib/crypto";
import * as FileSystem from "expo-file-system";
import {
  getDownloadURL,
  ref,
  listAll,
  getStorage,
  uploadBytes,
  deleteObject,
  StorageReference,
  getMetadata,
  StorageError,
} from "firebase/storage";
import { handleError } from "@/api/api";
import { Platform } from "react-native";

export const useFirebaseStorage = (folderPath: string) => {
  const popup = usePopup();
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const storage = getStorage();

  const fetchMetadata = async (ref: StorageReference) => {
    try {
      return await getMetadata(ref);
    } catch (err) {
      if (err instanceof StorageError) {
        console.error("Firebase Storage Error: ", err);
        switch (err.code) {
          case "storage/object-not-found":
            throw new Error("This image does not exist.");
          case "bucket/object-not-found":
            throw new Error("This image does not exist.");
          case "storage/quota-exceeded":
            throw new Error("The service is currently unavailable.");
          case "storage/retry-limit-exceeded":
            throw new Error("The service is currently unavailable.");
          case "storage/unauthenticated":
            throw new Error("You do not have permission to access this image.");
          case "storage/unauthenticated":
            throw new Error("You do not have permission to access this image.");
          default:
            throw new Error("Failed to access the image.");
        }
      } else {
        throw err;
      }
    }
  };

  const uploadImage = async () => {
    // No permissions request is necessary for launching the image library
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.5,
        allowsMultipleSelection: false,
      });

      if (!result.canceled) {
        const { assets } = result;
        if (assets && assets.length > 0) {
          const selectedAsset = assets[0];
          const { uri, fileName, fileSize } = selectedAsset;
          const newName: string = fileName ? fileName : randomUUID() + ".jpg";

          if (fileSize && fileSize > 11 * 1024 * 1024) {
            return popup.setError("Image must be smaller than 10 Mb.");
          }

          popup.setLoading("Uploading Image");
          // Convert the image to a blob
          const response = await fetch(uri);
          const blob = await response.blob();

          const imageRef = ref(storage, `${folderPath}/${newName}`);

          // Upload the blob to Firebase Storage
          await uploadBytes(imageRef, blob);

          // Get the download URL
          const downloadURL = await getDownloadURL(imageRef);

          // Update the image URLs state
          setImageUrls((prevUrls) => [...prevUrls, downloadURL]);
          popup.setSuccess("Image uploaded successfully!");
        } else {
          return popup.setError("No image selected.");
        }
      }
    } catch (err) {
      console.error("Error uploading image:", err);
      popup.setError("Failed to upload the image.");
    }
  };

  const downloadImage = async (
    selectedImage: string | null,
    showPopup?: boolean
  ) => {
    const imageToDownload = selectedImage;
    const popupx = showPopup ? popup : undefined;
    try {
      if (!imageToDownload) {
        console.error("No image selected to download.");
        return popupx?.setError("No image selected.");
      }

      const imageRef = ref(storage, imageToDownload);
      const file = await fetchMetadata(imageRef).catch((err) => {
        const error = handleError(err);
        popupx?.setError(error);
        return null;
      });

      if (file) {
        if (Platform.OS === "web") {
          const xhr = new XMLHttpRequest();
          xhr.responseType = "blob";
          xhr.onload = (event) => {
            const blob = xhr.response;
          };
          xhr.open("GET", imageToDownload);
          xhr.send();
        } else if (Platform.OS === "android" || "ios") {
          const downloadResumable = FileSystem.createDownloadResumable(
            imageToDownload,
            FileSystem.documentDirectory + "photo.jpg",
            {},
            (downloadProgress) =>
              popupx?.setLoading(
                `Downloading: ${Math.round(
                  (downloadProgress.totalBytesWritten /
                    downloadProgress.totalBytesExpectedToWrite) *
                    100
                )} %`
              )
          );
          await downloadResumable.downloadAsync();
        } else {
          return popupx?.setError("Download not implemented.");
        }
        popupx?.setSuccess("Image downloaded.");
      }
    } catch (err) {
      console.error("Error downloading image:", err);
      popupx?.setError("Failed to download the image.");
    }
  };

  const deleteImage = async (
    selectedImage: string | null,
    showPopup?: boolean
  ) => {
    const imageToDelete = selectedImage;
    const popupx = showPopup ? popup : undefined;

    const fn = async () => {
      if (!imageToDelete) {
        console.error("No image selected to delete.");
        return popupx?.setError("No image selected.");
      }

      try {
        popupx?.setLoading("Deleting Image");
        const imageRef = ref(storage, imageToDelete);

        const file = await fetchMetadata(imageRef).catch((err) => {
          const error = handleError(err);
          popupx?.setError(error);
          return null;
        });

        if (file) {
          // Delete the file from Firebase Storage
          await deleteObject(imageRef);

          // Remove the deleted image from the local state
          setImageUrls((prevUrls) =>
            prevUrls.filter((url) => url !== imageToDelete)
          );
          popupx?.setSuccess("Photo Deleted successfully.");
        }
      } catch (err) {
        console.error("Error deleting image:", err);
        popupx?.setError("Failed to delete the image.");
      }
    };
    if (popupx) {
      popupx.setConfirm("Are you sure you want to delete this picture?", fn);
    } else {
      fn();
    }
  };

  useEffect(() => {
    const fetchImages = async () => {
      try {
        setIsLoading(true);
        setError(null); // Reset error state before fetching
        const folderRef = ref(storage, folderPath);
        const result = await listAll(folderRef);
        const urls = await Promise.all(
          result.items.map(async (itemRef) => {
            return await getDownloadURL(itemRef);
          })
        );
        setImageUrls(urls);
      } catch (err) {
        console.error("Error fetching images:", err);
        setError("Failed to load images.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchImages();
  }, [folderPath]);

  return {
    imageUrls,
    isLoading,
    error,
    uploadImage,
    downloadImage,
    deleteImage,
  };
};
