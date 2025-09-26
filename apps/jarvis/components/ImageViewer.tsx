import React, { useMemo } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from "react-native";
import { getDownloadURL, ref, listAll } from "firebase/storage";
import { getStorage, deleteObject, uploadBytes } from "firebase/storage"; // Adjust the path to your Firebase config
import ModalContainer from "./modal/ModalContainer";
import ThemedButton from "./ThemedButton";
import CardHeading from "./CardHeading";
import { ThemedCard } from "./ThemedCard";
import LoadingIcon from "./icons/LoadingIcon";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import {
  DynamicStyleText,
  DynamicStyleView,
} from "@/constants/DynamicStyle.types";
import { useColors } from "@/hooks/useColorScheme";
import { ThemedText } from "./ThemedText";
import { usePopup } from "@/store/loadingPopupStore";
import * as ImagePicker from "expo-image-picker";
import { randomUUID } from "@/lib/crypto";
import LoadingPopup from "./modal/LoadingPopup";
import * as FileSystem from "expo-file-system";
import { useFirebaseStorage } from "@/hooks/useFirebaseStorage";

interface ImageViewerProps {
  folderPath: string;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ folderPath }) => {
  const colors = useColors();
  const popup = usePopup();
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const {
    imageUrls,
    error,
    isLoading,
    uploadImage,
    downloadImage,
    deleteImage,
  } = useFirebaseStorage(folderPath);

  const handleImageClick = (url: string) => {
    setSelectedImage(url);
  };

  const closeModal = async () => {
    setSelectedImage(null);
  };

  const dynamicStyles = useMemo<DynamicStyleView>(
    () => ({
      uploadTile: [styles.uploadTile, { borderColor: colors.tertiary400 }],
    }),
    [colors]
  );

  const dynamicStylesText = useMemo<DynamicStyleText>(
    () => ({
      uploadText: [styles.uploadText, { color: colors.tertiary400 }],
    }),
    [colors]
  );

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <LoadingIcon color="black" size={20}></LoadingIcon>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {imageUrls.map((url, index) => (
        <TouchableOpacity key={index} onPress={() => handleImageClick(url)}>
          <Image source={{ uri: url }} style={styles.imageTile} />
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={dynamicStyles.uploadTile} onPress={uploadImage}>
        <ThemedText style={dynamicStylesText.uploadText}>+</ThemedText>
      </TouchableOpacity>

      <ModalContainer visible={!!selectedImage} closeModal={closeModal}>
        <ThemedCard style={styles.card}>
          <CardHeading
            title="View Photo"
            rightSlot={
              <Pressable onPress={closeModal}>
                <FontAwesomeIcon
                  name="times-circle"
                  size={20}
                ></FontAwesomeIcon>
              </Pressable>
            }
          />
          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.modalImage} />
          )}
          <ThemedButton
            title="Download"
            callback={async () => {
              setSelectedImage(null);
              await downloadImage(selectedImage, true);
            }}
          ></ThemedButton>
          <ThemedButton
            title="Remove"
            backgroundColor="red"
            callback={async () => {
              setSelectedImage(null);
              await deleteImage(selectedImage, true);
            }}
          ></ThemedButton>
        </ThemedCard>
      </ModalContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  imageTile: {
    width: 75,
    height: 75,
    borderRadius: 5,
  },
  uploadTile: {
    width: 75,
    height: 75,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 5,
  },
  uploadText: {
    fontSize: 24,
    // fontWeight: "bold",
    textAlign: "center",
  },
  modalImage: {
    width: "100%",
    height: undefined,
    aspectRatio: 1, // Adjust aspect ratio as needed
    resizeMode: "cover",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    borderRadius: 20,
    overflow: "hidden",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "500",
  },
  loader: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignContent: "center",
    gap: 10,
    paddingVertical: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "red",
    marginBottom: 10,
    textAlign: "center",
  },
});

export default ImageViewer;
