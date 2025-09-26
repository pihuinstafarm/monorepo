"use server";

import { revalidatePath } from "next/cache";
import { ServerActionResult } from "@/utils/types";
import { parseString } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import { uploadImage, deleteImage } from "@/utils/imageUpload";
import { InstafarmsSettingsService } from "@repo/services/instafarms-settings-service";

const settingsService = new InstafarmsSettingsService();

export interface CreateCmsInput {
  title: string;
  heading: string;
  subHeading?: string | null;
  content: string;
  isActive: boolean;
  slug: string;
  meta: {
    metaTitle: string;
    metaDescription: string;
    metaUrl: string;
    metaImage: string;
  };
}

export interface UpdateCmsInput {
  title?: string;
  heading?: string;
  subHeading?: string | null;
  content?: string;
  isActive?: boolean;
  slug?: string;
  meta?: {
    metaTitle: string;
    metaDescription: string;
    metaUrl: string;
    metaImage: string;
  };
}


// CMS Actions
export const createCms = async (
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const title = parseString(formData.get("title")?.toString());
        const heading = parseString(formData.get("heading")?.toString());
        const subHeading = parseString(formData.get("subHeading")?.toString());
        const content = parseString(formData.get("content")?.toString());
        const isActive = formData.get("isActive") === "true";
        const metaTitle = parseString(formData.get("metaTitle")?.toString());
        const metaDescription = parseString(formData.get("metaDescription")?.toString());
        const metaUrl = parseString(formData.get("metaUrl")?.toString());
        const metaImage = parseString(formData.get("metaImage")?.toString());


        if (!title || !heading || !content) {
            return { error: "Please fill in all required fields." };
        }

        const slug = title.toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .trim();

        const meta = {
            metaTitle: metaTitle || "",
            metaDescription: metaDescription || "",
            metaUrl: metaUrl || "",
            metaImage: metaImage || "",
        };


        const insertData: CreateCmsInput = {
            title,
            heading,
            content,
            subHeading,
            isActive,
            slug,
            meta,
        };

        const result = await settingsService.createCms(admin.id, insertData);


        revalidatePath("/admin");
        return { success: "Created new CMS content." };

    } catch (err) {
        console.error("CMS creation error:", err);
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const editCms = async (
    id: string,
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const title = parseString(formData.get("title")?.toString());
        const heading = parseString(formData.get("heading")?.toString());
        const subHeading = parseString(formData.get("subHeading")?.toString());
        const content = parseString(formData.get("content")?.toString());
        const isActive = formData.get("isActive") === "true";
        const metaTitle = parseString(formData.get("metaTitle")?.toString());
        const metaDescription = parseString(formData.get("metaDescription")?.toString());
        const metaUrl = parseString(formData.get("metaUrl")?.toString());
        const metaImage = parseString(formData.get("metaImage")?.toString());

        if (!id) {
            return { error: "Invalid id." };
        }

        if (!title || !heading || !content) {
            return { error: "Please fill in all required fields." };
        }

        const slug = title.toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .trim();

        const meta = {
            metaTitle: metaTitle || "",
            metaDescription: metaDescription || "",
            metaUrl: metaUrl || "",
            metaImage: metaImage || "",
        };

        const updateData: UpdateCmsInput = {
            title,
            heading,
            subHeading,
            isActive,
            content,
            slug,
            meta,
        };

        const result = await settingsService.updateCms(admin.id, id, updateData);
        
        if (result.length === 0) {
            return { error: "CMS content not found." };
        }
        
        revalidatePath("/admin");
        return { success: "CMS content updated." };

    } catch (err) {
        console.error("CMS edit error:", err);
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const deleteCms = async (
    id: string,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }
        if (!id) {
            return { error: "Invalid id." };
        }

        const result = await settingsService.deleteCms(admin.id, id);

        if (result.length === 0) {
            return { error: "CMS content not found." };
        }

        revalidatePath("/admin");
        return { success: "CMS content deleted." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

// Carousel Actions
export const createCarousel = async (
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const heading = parseString(formData.get("heading")?.toString());
        const subHeading = parseString(formData.get("subHeading")?.toString());
        const weight = parseInt(formData.get("weight")?.toString() || "0");
        const slug = parseString(formData.get("slug")?.toString());
        const desktopBanner = formData.get("desktopBanner") as File | null;
        const mobileBanner = formData.get("mobileBanner") as File | null;

        if (!heading) {
            return { error: "Please enter heading." };
        }

        const insertData = {
            heading,
            subHeading,
            weight,
            slug,
        };

        // Create carousel first
        const carouselResult = await settingsService.createCarousel(admin.id, insertData);

        // Handle image uploads
        if (desktopBanner && desktopBanner.size > 0) {
            try {
                const uploadResult = await uploadImage(desktopBanner, 'carousel');

                // Create photo record
                const photoResult = await settingsService.createPhoto(admin.id, {
                    photoUrl: uploadResult.url,
                });

                // Link photo to carousel
                await settingsService.createCarouselPhoto(admin.id, {
                    carouselId: carouselResult.id,
                    photoId: photoResult.id,
                    key: 'desktop_banner'
                });
            } catch (error) {
                console.error('Error uploading desktop banner:', error);
            }
        }

        if (mobileBanner && mobileBanner.size > 0) {
            try {
                const uploadResult = await uploadImage(mobileBanner, 'carousel');

                // Create photo record
                const photoResult = await settingsService.createPhoto(admin.id, {
                    photoUrl: uploadResult.url,
                });

                // Link photo to carousel
                await settingsService.createCarouselPhoto(admin.id, {
                    carouselId: carouselResult.id,
                    photoId: photoResult.id,
                    key: 'mobile_banner'
                });
            } catch (error) {
                console.error('Error uploading mobile banner:', error);
            }
        }

        revalidatePath("/admin");
        return { success: "Created new carousel item." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const editCarousel = async (
    id: string,
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const heading = parseString(formData.get("heading")?.toString());
        const subHeading = parseString(formData.get("subHeading")?.toString());
        const weight = parseInt(formData.get("weight")?.toString() || "0");
        const slug = parseString(formData.get("slug")?.toString());
        const desktopBanner = formData.get("desktopBanner") as File | null;
        const mobileBanner = formData.get("mobileBanner") as File | null;

        if (!id) {
            return { error: "Invalid id." };
        }

        if (!heading) {
            return { error: "Please enter heading." };
        }

        const updateData = {
            heading,
            subHeading,
            weight,
            slug,
        };

        // Update carousel
        const result = await settingsService.updateCarousel(admin.id, id, updateData);

        if (result.length === 0) {
            return { error: "Carousel item not found." };
        }

        // Helper function to handle image replacement
        const replaceImage = async (file: File, imageKey: 'desktop_banner' | 'mobile_banner') => {
            try {
                // Delete existing image
                const existingImage = await settingsService.getCarouselPhotoByKey(id, imageKey);

                if (existingImage.length > 0) {
                    // Delete from storage if needed (implement based on your storage solution)
                    // await deleteImage(existingImage[0].photoUrl);

                    await settingsService.deleteCarouselPhoto(admin.id, existingImage[0].photoId!);
                    await settingsService.deletePhoto(admin.id, existingImage[0].photoId!);
                }

                // Upload new image
                const uploadResult = await uploadImage(file, 'carousel');
                const photoResult = await settingsService.createPhoto(admin.id, {
                    photoUrl: uploadResult.url,
                });

                await settingsService.createCarouselPhoto(admin.id, {
                    carouselId: id,
                    photoId: photoResult.id,
                    key: imageKey
                });
            } catch (error) {
                console.error(`Error updating ${imageKey}:`, error);
                throw error;
            }
        };

        // Handle desktop banner update
        if (desktopBanner && desktopBanner.size > 0) {
            await replaceImage(desktopBanner, 'desktop_banner');
        }

        // Handle mobile banner update
        if (mobileBanner && mobileBanner.size > 0) {
            await replaceImage(mobileBanner, 'mobile_banner');
        }

        revalidatePath("/admin");
        return { success: "Carousel item updated." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const removeCarouselImage = async (
    carouselId: string,
    imageKey: 'desktop_banner' | 'mobile_banner'
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const existingImage = await settingsService.getCarouselPhotoByKey(carouselId, imageKey);

        if (existingImage.length > 0) {
            // Delete from storage if needed
            // await deleteImage(existingImage[0].photoUrl);

            await settingsService.deleteCarouselPhoto(admin.id, existingImage[0].photoId!);
            await settingsService.deletePhoto(admin.id, existingImage[0].photoId!);
        }

        revalidatePath("/admin");
        return { success: "Image removed successfully." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const deleteCarousel = async (
    id: string,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }
        if (!id) {
            return { error: "Invalid id." };
        }

        const result = await settingsService.deleteCarousel(admin.id, id);

        if (result.length === 0) {
            return { error: "Carousel item not found." };
        }

        revalidatePath("/admin");
        return { success: "Carousel item deleted." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

// Tags Actions
export const createTag = async (
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const name = parseString(formData.get("name")?.toString());
        const color = parseString(formData.get("color")?.toString());

        if (!name) {
            return { error: "Please enter tag name." };
        }

        const insertData = {
            name,
            color,
        };

        await settingsService.createTag(admin.id, insertData);
        revalidatePath("/admin");
        return { success: "Created new tag." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const editTag = async (
    id: string,
    formData: FormData,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }

        const name = parseString(formData.get("name")?.toString());
        const color = parseString(formData.get("color")?.toString());

        if (!id) {
            return { error: "Invalid id." };
        }

        if (!name) {
            return { error: "Please enter tag name." };
        }

        const updateData = {
            name,
            color,
        };

        const result = await settingsService.updateTag(admin.id, id, updateData);

        if (result.length === 0) {
            return { error: "Tag not found." };
        }

        revalidatePath("/admin");
        return { success: "Tag updated." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};

export const deleteTag = async (
    id: string,
): Promise<ServerActionResult> => {
    try {
        const admin = await isAdmin();
        if (!admin) {
            throw new Error("Unauthorized");
        }
        if (!id) {
            return { error: "Invalid id." };
        }

        const result = await settingsService.deleteTag(admin.id, id);

        if (result.length === 0) {
            return { error: "Tag not found." };
        }

        revalidatePath("/admin");
        return { success: "Tag deleted." };

    } catch (err) {
        if (err instanceof Error) {
            return { error: err.message };
        } else {
            return { error: "Server Error." };
        }
    }
};