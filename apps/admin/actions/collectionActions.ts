"use server";

import { CollectionService } from "@repo/services/collection-service";
import { revalidatePath } from "next/cache";
import { ServerActionResult, ServerSearchResult } from "@/utils/types";
import { parseString, parseNumber } from "@/utils/server-utils";
import { isAdmin } from "@/utils/admin-only";
import PropertyService from "@repo/services/property-service";

const collectionService = new CollectionService();

export const createCollection = async (
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const name = parseString(formData.get("name")?.toString());
    const description = parseString(formData.get("description")?.toString()) || null;
    const heading = parseString(formData.get("heading")?.toString()) || null;
    const slug = parseString(formData.get("slug")?.toString()) || null;
    const weight = parseNumber(formData.get("weight")?.toString()) || 0;
    const hpc = parseNumber(formData.get("hpc")?.toString()) || null;
    const logo = parseString(formData.get("logo")?.toString()) || null;
    const altText = parseString(formData.get("altText")?.toString()) || null;
    const isActive = formData.has("isActive") ? true : false;

    // Meta information
    const metaTitle = parseString(formData.get("metaTitle")?.toString());
    const metaDescription = parseString(formData.get("metaDescription")?.toString());
    const metaUrl = parseString(formData.get("metaUrl")?.toString());
    const metaImage = parseString(formData.get("metaImage")?.toString());

    // FAQs and Info
    const faqsString = formData.get("faqs")?.toString();
    const infoString = formData.get("info")?.toString();
    const propertyIdsString = formData.get("propertyIds")?.toString();

    let faqs: any[] = [];
    let info: any[] = [];
    let propertyIds: string[] = [];

    try {
      if (faqsString) {
        faqs = JSON.parse(faqsString);
      }
      if (infoString) {
        info = JSON.parse(infoString);
      }
      if (propertyIdsString) {
        propertyIds = JSON.parse(propertyIdsString);
      }
    } catch (err) {
      console.log("Error parsing FAQs, Info, or PropertyIds:", err);
    }

    if (!name || name.length === 0) {
      return { error: "Please enter collection name." };
    }

    const meta = {
      ...(metaTitle && { metaTitle }),
      ...(metaDescription && { metaDescription }),
      ...(metaUrl && { metaUrl }),
      ...(metaImage && { metaImage }),
    };

    const data = {
      name,
      description,
      heading,
      slug,
      weight,
      hpc,
      logo,
      altText,
      isActive,
      meta: Object.keys(meta).length > 0 ? meta : undefined,
      faqs,
      info,
      propertyIds,
    };

    await collectionService.create(admin.id, data);

    revalidatePath("/admin");
    return { success: "Created new collection." };

  } catch (err) {
    console.log("Error creating collection:", err);
    if (err instanceof Error) {
      if (err.message?.includes("unique")) {
        return { error: "Collection name or slug already exists." };
      }
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const editCollection = async (
  id: string,
  formData: FormData,
): Promise<ServerActionResult> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    if (!id) {
      return { error: "Invalid id." };
    }

    const name = parseString(formData.get("name")?.toString());
    const description = parseString(formData.get("description")?.toString()) || null;
    const heading = parseString(formData.get("heading")?.toString()) || null;
    const slug = parseString(formData.get("slug")?.toString()) || null;
    const weight = parseNumber(formData.get("weight")?.toString()) || 0;
    const hpc = parseNumber(formData.get("hpc")?.toString()) || null;
    const logo = parseString(formData.get("logo")?.toString()) || null;
    const altText = parseString(formData.get("altText")?.toString()) || null;
    const isActive = formData.has("isActive") ? true : false;

    // Meta information
    const metaTitle = parseString(formData.get("metaTitle")?.toString());
    const metaDescription = parseString(formData.get("metaDescription")?.toString());
    const metaUrl = parseString(formData.get("metaUrl")?.toString());
    const metaImage = parseString(formData.get("metaImage")?.toString());

    // FAQs and Info
    const faqsString = formData.get("faqs")?.toString();
    const infoString = formData.get("info")?.toString();
    const propertyIdsString = formData.get("propertyIds")?.toString();

    let faqs: any[] = [];
    let info: any[] = [];
    let propertyIds: string[] = [];

    try {
      if (faqsString) {
        faqs = JSON.parse(faqsString);
      }
      if (infoString) {
        info = JSON.parse(infoString);
      }
      if (propertyIdsString) {
        propertyIds = JSON.parse(propertyIdsString);
      }
    } catch (err) {
      console.log("Error parsing FAQs, Info, or PropertyIds:", err);
    }

    if (!name || name.length === 0) {
      return { error: "Please enter collection name." };
    }

    const meta = {
      ...(metaTitle && { metaTitle }),
      ...(metaDescription && { metaDescription }),
      ...(metaUrl && { metaUrl }),
      ...(metaImage && { metaImage }),
    };

    const updateData = {
      name,
      weight,
      isActive,
      faqs,
      info,
      description,
      heading,
      slug,
      hpc,
      logo,
      altText,
      meta: Object.keys(meta).length > 0 ? meta : null,
      propertyIds,
    };

    await collectionService.update(admin.id, id, updateData);

    revalidatePath("/admin");
    return { success: "Collection updated." };

  } catch (err) {
    console.log("Error updating collection:", err);
    if (err instanceof Error) {
      if (err.message?.includes("unique")) {
        return { error: "Collection name or slug already exists." };
      }
      if (err.message === "Collection not found") {
        return { error: "Collection not found." };
      }
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

export const deleteCollection = async (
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

    await collectionService.delete(admin.id, id);

    revalidatePath("/admin");
    return { success: "Collection deleted." };

  } catch (err) {
    console.log("DB Error: ", err);
    if (err instanceof Error) {
      if (err.message === "Collection not found") {
        return { error: "Collection not found." };
      }
      return { error: err.message };
    } else {
      return { error: "Database error." };
    }
  }
};

// Helper function to get collection with its properties
export const getCollectionWithProperties = async (id: string) => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    return await collectionService.getById(id);

  } catch (err) {
    console.log("Error getting collection with properties:", err);
    return null;
  }
};

// NEW FUNCTION: Get properties by their IDs
export const getPropertiesByIds = async (
  propertyIds: string[]
): Promise<ServerSearchResult<any[]>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    if (!propertyIds || propertyIds.length === 0) {
      return { data: [] };
    }

    console.log("Fetching properties by IDs:", propertyIds);

    // Get properties by their IDs directly
    const properties = await Promise.all(
      propertyIds.map(async (id) => {
        try {
          const property = await PropertyService.getPropertyById(id);
          return property;
        } catch (error) {
          console.warn(`Failed to fetch property with ID ${id}:`, error);
          return null;
        }
      })
    );

    // Filter out null results and map to the expected format
    const validProperties = properties
      .filter((property) => property !== null)
      .map((property) => ({
        id: property.id,
        propertyName: property.propertyName || "",
        propertyCode: property.propertyCode || "",
      }));

    console.log(`Successfully fetched ${validProperties.length} out of ${propertyIds.length} properties`);

    return { data: validProperties };

  } catch (err: any) {
    console.log("Error fetching properties by IDs:", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};

// NEW FUNCTION: Search properties with text and optionally include specific IDs
export const searchPropertiesWithIds = async (
  formData: FormData
): Promise<ServerSearchResult<any[]>> => {
  try {
    const admin = await isAdmin();
    if (!admin) {
      throw new Error("Unauthorized");
    }

    const searchKeys = ["Property Name", "Property Code"] as const;
    const searchKey = searchKeys.find(
      (x) => x === formData.get("searchKey")?.toString(),
    );
    const searchValue = formData.get("searchValue")?.toString() || "";
    const includeIdsString = formData.get("includeIds")?.toString();
    
    let includeIds: string[] = [];
    try {
      if (includeIdsString) {
        includeIds = JSON.parse(includeIdsString);
      }
    } catch (error) {
      console.warn("Failed to parse includeIds:", error);
    }

    console.log("Search params:", { searchKey, searchValue, includeIds });

    let searchResults: any[] = [];
    let specificProperties: any[] = [];

    // Perform text search if search value is provided
    if (searchValue && searchKey) {
      if (!searchKeys.includes(searchKey as any)) {
        throw new Error("Invalid search key.");
      }

      const searchBy = searchKey === "Property Name" ? "propertyName" : "propertyCode";
      
      const result = await PropertyService.paginateProperties({
        perPage: 20,
        searchBy,
        searchKey: searchValue.toLowerCase(),
      });

      searchResults = result.data || [];
    }

    // Fetch specific properties by IDs
    if (includeIds.length > 0) {
      const propertiesById = await getPropertiesByIds(includeIds);
      if (propertiesById.data) {
        specificProperties = propertiesById.data;
      }
    }

    // Combine results and remove duplicates
    const allProperties = [...searchResults, ...specificProperties];
    const uniqueProperties = allProperties.filter((property, index, self) => 
      index === self.findIndex((p) => p.id === property.id)
    );

    console.log(`Combined results: ${searchResults.length} from search, ${specificProperties.length} by ID, ${uniqueProperties.length} unique total`);

    return { data: uniqueProperties };

  } catch (err: any) {
    console.log("Error in searchPropertiesWithIds:", err);
    if (err instanceof Error) {
      return { error: err.message };
    } else {
      return { error: "Server Error." };
    }
  }
};