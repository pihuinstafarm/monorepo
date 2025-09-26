"use client";

import { createCollection, editCollection } from "@/actions/collectionActions";
import MyButton from "@/components/MyButton";
import { Collection, _PropertyBase } from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import { Label, TextInput, Textarea, Select, Checkbox } from "flowbite-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { HiInformationCircle, HiQuestionMarkCircle, HiTag, HiPencil, HiTrash } from "react-icons/hi";
import { searchProperty } from "@/actions/propertyActions";
import { uploadImage, deleteImage } from "@/utils/imageUpload";
import { getPropertiesByIds, searchPropertiesWithIds } from "@/actions/collectionActions";

interface CollectionEditorProps {
  data?: Collection;
}

interface FAQ {
  question: string;
  answer: string;
  isActive: boolean;
  weight: number;
}

interface Info {
  title: string;
  content: string;
  sectionType?: string;
  isPublished: boolean;
}

interface PropertySelection {
  id: string;
  propertyName: string;
  propertyCode: string;
  isSelected: boolean;
}

// Add form data interface
interface FormState {
  name: string;
  description: string;
  heading: string;
  slug: string;
  weight: string;
  hpc: string;
  logo: string;
  altText: string;
  isActive: boolean;
  metaTitle: string;
  metaDescription: string;
  metaUrl: string;
  metaImage: string;
}

type TabType = "basic" | "properties" | "faqs" | "info";

export default function CollectionEditor(props: CollectionEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();
  const [faqs, setFaqs] = useState<FAQ[]>(props.data?.faqs || []);
  const [infos, setInfos] = useState<Info[]>(() => {
    const initialInfos = props.data?.info;
    return Array.isArray(initialInfos) ? initialInfos : [];
  });
  const [activeTab, setActiveTab] = useState<TabType>("basic");
  const [availableProperties, setAvailableProperties] = useState<PropertySelection[]>([]);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>(props.data?.propertyIds || []);
  const [selectedPropertiesDetails, setSelectedPropertiesDetails] = useState<PropertySelection[]>([]);
  const [propertySearchTerm, setPropertySearchTerm] = useState("");
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>(props.data?.logo || "");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Add form state management
  const [formState, setFormState] = useState<FormState>({
    name: props.data?.name || "",
    description: props.data?.description || "",
    heading: props.data?.heading || "",
    slug: props.data?.slug || "",
    weight: props.data?.weight?.toString() || "0",
    hpc: props.data?.hpc?.toString() || "",
    logo: props.data?.logo || "",
    altText: props.data?.altText || "",
    isActive: props.data?.isActive ?? true,
    metaTitle: props.data?.meta?.metaTitle || "",
    metaDescription: props.data?.meta?.metaDescription || "",
    metaUrl: props.data?.meta?.metaUrl || "",
    metaImage: props.data?.meta?.metaImage || "",
  });

  // Function to update form state
  const updateFormField = (field: keyof FormState, value: string | boolean) => {
    setFormState(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Function to save current form state before switching tabs
  const saveCurrentFormState = () => {
    const formElement = document.querySelector('form');
    if (formElement) {
      const formData = new FormData(formElement);

      // Only update fields that exist in the current form
      const nameValue = formData.get("name")?.toString();
      const descriptionValue = formData.get("description")?.toString();
      const headingValue = formData.get("heading")?.toString();
      const slugValue = formData.get("slug")?.toString();
      const weightValue = formData.get("weight")?.toString();
      const hpcValue = formData.get("hpc")?.toString();
      const logoValue = formData.get("logo")?.toString();
      const altTextValue = formData.get("altText")?.toString();
      const isActiveValue = formData.has("isActive");
      const metaTitleValue = formData.get("metaTitle")?.toString();
      const metaDescriptionValue = formData.get("metaDescription")?.toString();
      const metaUrlValue = formData.get("metaUrl")?.toString();
      const metaImageValue = formData.get("metaImage")?.toString();

      setFormState(prev => ({
        ...prev,
        ...(nameValue !== undefined && { name: nameValue }),
        ...(descriptionValue !== undefined && { description: descriptionValue }),
        ...(headingValue !== undefined && { heading: headingValue }),
        ...(slugValue !== undefined && { slug: slugValue }),
        ...(weightValue !== undefined && { weight: weightValue }),
        ...(hpcValue !== undefined && { hpc: hpcValue }),
        ...(logoValue !== undefined && { logo: logoValue }),
        ...(altTextValue !== undefined && { altText: altTextValue }),
        isActive: isActiveValue,
        ...(metaTitleValue !== undefined && { metaTitle: metaTitleValue }),
        ...(metaDescriptionValue !== undefined && { metaDescription: metaDescriptionValue }),
        ...(metaUrlValue !== undefined && { metaUrl: metaUrlValue }),
        ...(metaImageValue !== undefined && { metaImage: metaImageValue }),
      }));
    }
  };

  const handleSubmit = async (formData: FormData) => {
    try {
      // Save current form state before submission
      saveCurrentFormState();

      // Use current form state for validation instead of FormData
      if (!formState.name || formState.name.length === 0) {
        toast.error("Please enter collection name.");
        return;
      }

      let logoUrl = formState.logo; // Use current logo URL as default

      // Handle logo upload if there's a new file
      if (logoFile) {
        try {
          setUploadingLogo(true);

          // Delete old logo if editing and there was a previous logo
          if (props.data?.logo && props.data.logo !== formState.logo) {
            const oldLogoPath = props.data.logo;
            await deleteImage(oldLogoPath);
          }

          const uploadResult = await uploadImage(logoFile, 'collections');
          logoUrl = uploadResult.url;

          // Update form state with new logo URL
          updateFormField("logo", logoUrl);

          setUploadingLogo(false);
        } catch (error) {
          setUploadingLogo(false);
          console.log('Error uploading logo:', error);
          toast.error('Failed to upload logo');
          return;
        }
      }

      // Create new FormData and set all values from formState
      const submissionFormData = new FormData();

      submissionFormData.set('name', formState.name);
      submissionFormData.set('description', formState.description);
      submissionFormData.set('heading', formState.heading);
      submissionFormData.set('slug', formState.slug);
      submissionFormData.set('weight', formState.weight);
      submissionFormData.set('hpc', formState.hpc);
      submissionFormData.set('logo', logoUrl); // Use the logoUrl variable
      submissionFormData.set('altText', formState.altText);
      submissionFormData.set('metaTitle', formState.metaTitle);
      submissionFormData.set('metaDescription', formState.metaDescription);
      submissionFormData.set('metaUrl', formState.metaUrl);
      submissionFormData.set('metaImage', formState.metaImage);

      // Set checkbox value correctly
      if (formState.isActive) {
        submissionFormData.set('isActive', 'true');
      }

      submissionFormData.append("faqs", JSON.stringify(faqs));
      submissionFormData.append("info", JSON.stringify(infos));
      submissionFormData.append("propertyIds", JSON.stringify(selectedPropertyIds));

      startTransition(() => {
        let promise: Promise<string>;

        if (props.data) {
          const editCollectionWithId = editCollection.bind(null, props.data.id);
          promise = parseServerActionResult(editCollectionWithId(submissionFormData));
        } else {
          promise = parseServerActionResult(createCollection(submissionFormData));
        }

        toast.promise(promise, {
          loading: "Saving Collection...",
          success: (data) => {
            if (!props.data) {
              router.push("/admin/instafarm/collection");
            }
            return data;
          },
          error: (err) => (err as Error).message,
        });
      });
    } catch (error) {
      console.error('Error in form submission:', error);
      toast.error('Failed to save collection');
    }
  };

  const addFaq = () => {
    setFaqs([...faqs, { question: "", answer: "", isActive: true, weight: 0 }]);
  };

  const updateFaq = (index: number, field: keyof FAQ, value: string | boolean | number) => {
    const updatedFaqs = [...faqs];
    updatedFaqs[index] = { ...updatedFaqs[index], [field]: value };
    setFaqs(updatedFaqs);
  };

  const deleteFaq = (index: number) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const addInfo = () => {
    const currentInfos = Array.isArray(infos) ? infos : [];
    setInfos([...currentInfos, { title: "", content: "", sectionType: "text", isPublished: true }]);
  };

  const updateInfo = (index: number, field: keyof Info, value: string | boolean) => {
    if (!Array.isArray(infos)) {
      console.error("infos is not an array:", infos);
      return;
    }

    const updatedInfos = [...infos];
    if (updatedInfos[index]) {
      updatedInfos[index] = { ...updatedInfos[index], [field]: value };
      setInfos(updatedInfos);
    }
  };

  const deleteInfo = (index: number) => {
    if (!Array.isArray(infos)) {
      console.error("infos is not an array:", infos);
      return;
    }

    setInfos(infos.filter((_, i) => i !== index));
  };

  const togglePropertySelection = (propertyId: string) => {
    const updatedIds = selectedPropertyIds.includes(propertyId)
      ? selectedPropertyIds.filter(id => id !== propertyId)
      : [...selectedPropertyIds, propertyId];

    setSelectedPropertyIds(updatedIds);

    setAvailableProperties(prev =>
      prev.map(prop => ({
        ...prop,
        isSelected: updatedIds.includes(prop.id)
      }))
    );
  };

  const removeSelectedProperty = (propertyId: string) => {
    const updatedIds = selectedPropertyIds.filter(id => id !== propertyId);
    setSelectedPropertyIds(updatedIds);

    setAvailableProperties(prev =>
      prev.map(prop => ({
        ...prop,
        isSelected: updatedIds.includes(prop.id)
      }))
    );
  };

  const selectAllVisibleProperties = () => {
    const visibleProperties = availableProperties.filter(p => !selectedPropertyIds.includes(p.id));
    const allVisibleIds = visibleProperties.map(p => p.id);
    const allAreSelected = visibleProperties.length > 0 && visibleProperties.every(p => p.isSelected);

    let newSelectedIds;

    if (allAreSelected) {
      // Deselect all visible properties by removing them from the main list
      const visibleIdsSet = new Set(allVisibleIds);
      newSelectedIds = selectedPropertyIds.filter(id => !visibleIdsSet.has(id));
    } else {
      // Select all visible properties by adding them to the main list
      newSelectedIds = [...new Set([...selectedPropertyIds, ...allVisibleIds])];
    }

    setSelectedPropertyIds(newSelectedIds);

    // Also update the local state for immediate UI feedback
    setAvailableProperties(prev =>
      prev.map(prop => ({
        ...prop,
        isSelected: newSelectedIds.includes(prop.id)
      }))
    );
  };

  // Modified tab switching handler
  const handleTabSwitch = (newTab: TabType) => {
    // Save current form state before switching
    saveCurrentFormState();
    setActiveTab(newTab);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (e.g., 5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setLogoFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const previewUrl = event.target?.result as string;
      setLogoPreview(previewUrl);
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = async () => {
    try {
      // If there's an existing logo in the database and we're editing, mark for deletion
      if (props.data?.logo && formState.logo) {
        // The actual deletion will happen in handleSubmit when a new logo is uploaded
        // or when the form is submitted without a logo
      }
    } catch (error) {
      console.error('Failed to delete logo:', error);
    }

    setLogoFile(null);
    setLogoPreview("");
    updateFormField("logo", "");
  };

  const loadAvailableProperties = async (searchTerm?: string): Promise<void> => {
    console.log("Loading properties, search term:", searchTerm);
    
    setLoadingProperties(true);

    try {
      const formData = new FormData();
      
      if (searchTerm) {
        formData.append("searchKey", "Property Name");
        formData.append("searchValue", searchTerm);
      }

      console.log("Searching with:", { searchTerm });

      const result = await searchPropertiesWithIds(formData);
      
      if (result.error) {
        throw new Error(result.error);
      }

      const properties = result.data || [];
      
      // Convert to PropertySelection array and filter out already selected properties
      const propertySelections: PropertySelection[] = properties
        .filter((property: _PropertyBase) => !selectedPropertyIds.includes(property.id))
        .map((property: _PropertyBase) => ({
          id: property.id,
          propertyName: property.propertyName || "",
          propertyCode: property.propertyCode || "",
          isSelected: false,
        }));

      console.log("Setting available properties:", propertySelections.length, "total properties");
      
      setAvailableProperties(propertySelections);

    } catch (error) {
      console.error("Error loading properties:", error);
      toast.error("Failed to load properties");
    } finally {
      setLoadingProperties(false);
    }
  };

  const loadSelectedPropertyDetails = async (): Promise<PropertySelection[]> => {
    if (selectedPropertyIds.length === 0) {
      return [];
    }

    try {
      const formData = new FormData();
      formData.append("includeIds", JSON.stringify(selectedPropertyIds));

      const result = await searchPropertiesWithIds(formData);
      
      if (result.error) {
        throw new Error(result.error);
      }

      const properties = result.data || [];
      
      return properties.map((property: _PropertyBase) => ({
        id: property.id,
        propertyName: property.propertyName || "",
        propertyCode: property.propertyCode || "",
        isSelected: true,
      }));

    } catch (error) {
      console.error("Error loading selected properties:", error);
      return [];
    }
  };

  useEffect(() => {
    if (props.data) {
      // Initialize form state from props.data
      setFormState({
        name: props.data.name || "",
        description: props.data.description || "",
        heading: props.data.heading || "",
        slug: props.data.slug || "",
        weight: props.data.weight?.toString() || "0",
        hpc: props.data.hpc?.toString() || "",
        logo: props.data.logo || "",
        altText: props.data.altText || "",
        isActive: props.data.isActive ?? true,
        metaTitle: props.data.meta?.metaTitle || "",
        metaDescription: props.data.meta?.metaDescription || "",
        metaUrl: props.data.meta?.metaUrl || "",
        metaImage: props.data.meta?.metaImage || "",
      });

      // Safely handle FAQs
      if (props.data.faqs && Array.isArray(props.data.faqs)) {
        setFaqs(props.data.faqs);
      } else {
        setFaqs([]);
      }

      // Safely handle Info sections
      if (props.data.info && Array.isArray(props.data.info)) {
        const infosWithSectionType = props.data.info.map(info => ({
          ...info,
          sectionType: info.sectionType || "text"
        }));
        setInfos(infosWithSectionType);
      } else {
        setInfos([]);
      }
    }
  }, [props.data]);

  // Load selected properties details when selectedPropertyIds changes
  useEffect(() => {
    const loadSelectedDetails = async () => {
      const details = await loadSelectedPropertyDetails();
      setSelectedPropertiesDetails(details);
    };

    if (selectedPropertyIds.length > 0) {
      loadSelectedDetails();
    } else {
      setSelectedPropertiesDetails([]);
    }
  }, [selectedPropertyIds]);

  // Load available properties when the properties tab is activated or search term changes
  useEffect(() => {
    if (activeTab !== "properties") {
      return;
    }

    // Debounce the search to avoid hitting the server on every keystroke
    const handler = setTimeout(() => {
      loadAvailableProperties(propertySearchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [activeTab, propertySearchTerm, selectedPropertyIds]);

  const tabs = [
    { id: "basic" as TabType, label: "Basic Info", icon: HiInformationCircle },
    { id: "properties" as TabType, label: "Properties", icon: HiTag },
    { id: "faqs" as TabType, label: "FAQs", icon: HiQuestionMarkCircle },
    { id: "info" as TabType, label: "Info Sections", icon: HiInformationCircle },
  ];

  const renderBasicInfo = () => (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="name">Collection Name *</Label>
          </div>
          <TextInput
            id="name"
            name="name"
            type="text"
            placeholder="Enter collection name"
            value={formState.name}
            onChange={(e) => updateFormField("name", e.target.value)}
            required
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="slug">Slug</Label>
          </div>
          <TextInput
            id="slug"
            name="slug"
            type="text"
            placeholder="collection-slug"
            value={formState.slug}
            onChange={(e) => updateFormField("slug", e.target.value)}
          />
        </div>
      </div>

      <div>
        <div className="mb-2 block">
          <Label htmlFor="description">Description</Label>
        </div>
        <Textarea
          id="description"
          name="description"
          placeholder="Enter collection description"
          rows={3}
          value={formState.description}
          onChange={(e) => updateFormField("description", e.target.value)}
        />
      </div>

      <div>
        <div className="mb-2 block">
          <Label htmlFor="heading">Heading</Label>
        </div>
        <TextInput
          id="heading"
          name="heading"
          type="text"
          placeholder="Collection heading"
          value={formState.heading}
          onChange={(e) => updateFormField("heading", e.target.value)}
        />
      </div>

      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="weight">Weight</Label>
          </div>
          <TextInput
            id="weight"
            name="weight"
            type="number"
            placeholder="0"
            value={formState.weight}
            onChange={(e) => updateFormField("weight", e.target.value)}
          />
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="hpc">HPC</Label>
          </div>
          <TextInput
            id="hpc"
            name="hpc"
            type="number"
            placeholder="Enter HPC value"
            value={formState.hpc}
            onChange={(e) => updateFormField("hpc", e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 mt-8">
          <Checkbox
            id="isActive"
            name="isActive"
            checked={formState.isActive}
            onChange={(e) => updateFormField("isActive", e.target.checked)}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>
      </div>

      {/* Media */}
      <div className="space-y-4">
        <div>
          <div className="mb-2 block">
            <Label htmlFor="logo">Logo</Label>
          </div>

          {/* Logo Preview */}
          {(logoPreview || formState.logo) && (
            <div className="mb-4 relative inline-block">
              <img
                src={logoPreview || formState.logo}
                alt="Logo preview"
                className="w-32 h-32 object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={removeLogo}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                disabled={uploadingLogo}
              >
                ×
              </button>
            </div>
          )}

          {/* File Input */}
          <input
            type="file"
            id="logo"
            accept="image/*"
            onChange={handleLogoUpload}
            disabled={uploadingLogo}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
          />
          <p className="text-xs text-gray-500 mt-1">
            Upload an image file (max 5MB). Supported formats: JPG, PNG, GIF, WebP
            {uploadingLogo && " - Uploading..."}
          </p>
        </div>

        <div>
          <div className="mb-2 block">
            <Label htmlFor="altText">Alt Text</Label>
          </div>
          <TextInput
            id="altText"
            name="altText"
            type="text"
            placeholder="Image alt text"
            value={formState.altText}
            onChange={(e) => updateFormField("altText", e.target.value)}
          />
        </div>
      </div>

      {/* Meta Information */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          SEO Meta Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <div className="mb-2 block">
              <Label htmlFor="metaTitle">Meta Title</Label>
            </div>
            <TextInput
              id="metaTitle"
              name="metaTitle"
              type="text"
              placeholder="SEO title"
              value={formState.metaTitle}
              onChange={(e) => updateFormField("metaTitle", e.target.value)}
            />
          </div>

          <div>
            <div className="mb-2 block">
              <Label htmlFor="metaUrl">Meta URL</Label>
            </div>
            <TextInput
              id="metaUrl"
              name="metaUrl"
              type="text"
              placeholder="https://example.com/collection"
              value={formState.metaUrl}
              onChange={(e) => updateFormField("metaUrl", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <div className="mb-2 block">
              <Label htmlFor="metaDescription">Meta Description</Label>
            </div>
            <Textarea
              id="metaDescription"
              name="metaDescription"
              placeholder="SEO description"
              rows={2}
              value={formState.metaDescription}
              onChange={(e) => updateFormField("metaDescription", e.target.value)}
            />
          </div>

          <div>
            <div className="mb-2 block">
              <Label htmlFor="metaImage">Meta Image URL</Label>
            </div>
            <TextInput
              id="metaImage"
              name="metaImage"
              type="text"
              placeholder="https://example.com/meta-image.jpg"
              value={formState.metaImage}
              onChange={(e) => updateFormField("metaImage", e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderProperties = () => {
    const selectedCount = selectedPropertyIds.length;

    const visibleNotSelectedProperties = availableProperties.filter(p => !selectedPropertyIds.includes(p.id));
    const allVisibleSelected = visibleNotSelectedProperties.length > 0 && visibleNotSelectedProperties.every(p => p.isSelected);

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              Collection Properties
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {selectedCount} properties selected
            </p>
          </div>
        </div>

        {/* Currently Selected Properties */}
        {selectedCount > 0 && (
          <div className="w-full bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                Selected Properties ({selectedCount})
              </h4>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    <th scope="col" className="px-6 py-3">S. No.</th>
                    <th scope="col" className="px-6 py-3">Property Name</th>
                    <th scope="col" className="px-6 py-3">Code</th>
                    <th scope="col" className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {selectedPropertiesDetails.map((property, index) => (
                    <tr key={property.id} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={`/admin/properties/${property.id}`}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {property.propertyName}
                        </a>
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                        {property.propertyCode}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-row items-center gap-3">
                          <a 
                            href={`/admin/properties/${property.id}`} 
                            className="w-fit"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <div className="rounded-md bg-blue-600 p-1">
                              <HiPencil size={20} className="text-white" />
                            </div>
                          </a>
                          <button
                            type="button"
                            onClick={() => removeSelectedProperty(property.id)}
                            className="w-fit"
                          >
                            <div className="rounded-md bg-red-600 p-1">
                              <HiTrash size={20} className="text-white" />
                            </div>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Search and Add More Properties */}
        <div className="w-full bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
          <div className="p-5 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Add More Properties
            </h4>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <TextInput
                  placeholder="Search properties by name or code..."
                  value={propertySearchTerm}
                  onChange={(e) => setPropertySearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <MyButton
                  type="button"
                  onClick={selectAllVisibleProperties}
                  size="sm"
                  disabled={visibleNotSelectedProperties.length === 0}
                >
                  {allVisibleSelected ? "Deselect All" : "Select All"}
                  {propertySearchTerm && ` (${visibleNotSelectedProperties.length})`}
                </MyButton>
              </div>
            </div>
          </div>

          {/* Available Properties List */}
          {loadingProperties ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600 dark:text-gray-400">
                Loading properties...
              </span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              {visibleNotSelectedProperties.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  {propertySearchTerm
                    ? "No properties found matching your search."
                    : selectedPropertyIds.length === 0 
                      ? "Type in the search box to find properties to add."
                      : "All matching properties are already selected. Try searching for other properties."}
                </div>
              ) : (
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                      <th scope="col" className="px-6 py-3">
                        <Checkbox
                          checked={allVisibleSelected}
                          onChange={selectAllVisibleProperties}
                          disabled={visibleNotSelectedProperties.length === 0}
                        />
                      </th>
                      <th scope="col" className="px-6 py-3">Property Name</th>
                      <th scope="col" className="px-6 py-3">Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {visibleNotSelectedProperties.map((property) => (
                      <tr
                        key={property.id}
                        className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-6 py-4">
                          <Checkbox
                            checked={property.isSelected}
                            onChange={() => togglePropertySelection(property.id)}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <a
                            href={`/admin/properties/${property.id}`}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {property.propertyName}
                          </a>
                        </td>
                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                          {property.propertyCode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderFAQs = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          Frequently Asked Questions
        </h3>
        <MyButton type="button" onClick={addFaq}>
          New
        </MyButton>
      </div>

      {faqs.length === 0 && (
        <div className="w-full bg-slate-100 dark:bg-gray-900 p-8 rounded-xl text-center">
          <p className="text-gray-600 dark:text-gray-400">No FAQs added yet. Click "New" to get started.</p>
        </div>
      )}

      {faqs.map((faq, index) => (
        <div key={index} className="w-full bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700 p-5">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">FAQ #{index + 1}</h4>
            <button
              type="button"
              onClick={() => deleteFaq(index)}
              className="rounded-md bg-red-600 p-1"
            >
              <HiTrash size={20} className="text-white" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor={`faq-question-${index}`}>Question *</Label>
              <TextInput
                id={`faq-question-${index}`}
                type="text"
                placeholder="Enter question"
                value={faq.question}
                onChange={(e) => updateFaq(index, "question", e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor={`faq-answer-${index}`}>Answer *</Label>
              <Textarea
                id={`faq-answer-${index}`}
                placeholder="Enter answer"
                value={faq.answer}
                onChange={(e) => updateFaq(index, "answer", e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`faq-weight-${index}`}>Weight</Label>
                <TextInput
                  id={`faq-weight-${index}`}
                  type="number"
                  placeholder="0"
                  value={faq.weight}
                  onChange={(e) => updateFaq(index, "weight", parseInt(e.target.value) || 0)}
                />
              </div>

              <div className="flex items-center gap-2 mt-6">
                <Checkbox
                  id={`faq-active-${index}`}
                  checked={faq.isActive}
                  onChange={(e) => updateFaq(index, "isActive", e.target.checked)}
                />
                <Label htmlFor={`faq-active-${index}`}>Active</Label>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderInfoSections = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          Information Sections
        </h3>
        <MyButton type="button" onClick={addInfo}>
          New
        </MyButton>
      </div>

      {(!infos || !Array.isArray(infos) || infos.length === 0) && (
        <div className="w-full bg-slate-100 dark:bg-gray-900 p-8 rounded-xl text-center">
          <p className="text-gray-600 dark:text-gray-400">No info sections added yet. Click "New" to get started.</p>
        </div>
      )}

      {infos && Array.isArray(infos) && infos.map((info, index) => (
        <div key={index} className="w-full bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700 p-5">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Info Section #{index + 1}</h4>
            <button
              type="button"
              onClick={() => deleteInfo(index)}
              className="rounded-md bg-red-600 p-1"
            >
              <HiTrash size={20} className="text-white" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor={`info-title-${index}`}>Title *</Label>
              <TextInput
                id={`info-title-${index}`}
                type="text"
                placeholder="Enter section title"
                value={info.title || ""}
                onChange={(e) => updateInfo(index, "title", e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor={`info-content-${index}`}>Content *</Label>
              <Textarea
                id={`info-content-${index}`}
                placeholder="Enter section content"
                value={info.content || ""}
                onChange={(e) => updateInfo(index, "content", e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`info-section-type-${index}`}>Section Type</Label>
                <Select
                  id={`info-section-type-${index}`}
                  value={info.sectionType || "text"}
                  onChange={(e) => updateInfo(index, "sectionType", e.target.value)}
                >
                  <option value="text">Text</option>
                  <option value="html">HTML</option>
                  <option value="markdown">Markdown</option>
                </Select>
              </div>

              <div className="flex items-center gap-2 mt-6">
                <Checkbox
                  id={`info-published-${index}`}
                  checked={info.isPublished ?? true}
                  onChange={(e) => updateInfo(index, "isPublished", e.target.checked)}
                />
                <Label htmlFor={`info-published-${index}`}>Published</Label>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "basic":
        return renderBasicInfo();
      case "properties":
        return renderProperties();
      case "faqs":
        return renderFAQs();
      case "info":
        return renderInfoSections();
      default:
        return renderBasicInfo();
    }
  };

  return (
    <div className="flex w-full flex-col">
      <div className="w-full bg-white rounded-xl border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <form action={handleSubmit} className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
          {/* Custom Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabSwitch(tab.id)}
                    className={`
                      group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm
                      ${activeTab === tab.id
                        ? "border-blue-500 text-blue-600 dark:text-blue-400"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                      }
                    `}
                  >
                    <Icon
                      className={`
                        -ml-0.5 mr-2 h-5 w-5
                        ${activeTab === tab.id
                          ? "text-blue-500 dark:text-blue-400"
                          : "text-gray-400 group-hover:text-gray-500 dark:text-gray-500"
                        }
                      `}
                    />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="py-4">
            {renderTabContent()}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <MyButton type="submit" loading={loading || uploadingLogo}>
              {uploadingLogo ? "Uploading..." : "Submit"}
            </MyButton>
          </div>
        </form>
      </div>
    </div>
  );
}