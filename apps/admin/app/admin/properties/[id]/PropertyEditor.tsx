"use client";

import { searchCancellationPlan } from "@/actions/cancellationPlanActions";
import { searchDiscountPlan } from "@/actions/discountPlanActions";
import { createProperty, editProperty } from "@/actions/propertyActions";
import { searchUser } from "@/actions/userActions";
import AreaSelector from "@/components/AreaSelector";
import LabelWrapper from "@/components/LabelWrapper";
import MyButton from "@/components/MyButton";
import TimeSelector from "@/components/TimeSelector";
import { deleteImage, uploadImage } from '@/utils/imageUpload';
import {
  _Area,
  _City,
  Activity,
  ActivityData,
  Amenity,
  AmenityData, CancellationPlan, DiscountPlan, GalleryData, Property,
  PropertyType, SafetyHygiene, SafetyHygieneData, SpecialDateData, State, User
} from "@/utils/types";
import { parseServerActionResult } from "@/utils/utils";
import {
  Button,
  Checkbox,
  Datepicker,
  Select,
  TabItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
  Tabs,
  TextInput,
  ToggleSwitch,
} from "flowbite-react";
import JSZip from 'jszip';
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { HiMinus, HiPlus } from "react-icons/hi";
import { v4 } from "uuid";
import ConfirmModal from "./ConfirmModal";
import { uploadImageAction } from "@/actions/imageActions";

interface PropertyEditorProps {
  data?: Property;
  specialDatesData?: SpecialDateData[];
  propertyTypes: PropertyType[];
  amenityData: Amenity[];
  activityData: Activity[];
  safetyHygieneData: SafetyHygiene[];
  areaData: _Area[];
  cityData: _City[];
  stateData: State[];
  ownersData?: User[];
  managersData?: User[];
  caretakersData?: User[];
  discountPlansData?: DiscountPlan[];
  cancellationPlansData?: CancellationPlan[];
  existingAmenities?: Amenity[];
  existingActivities?: Activity[];
  galleryData?: Array<{
    id: string;
    photoUrl: string;
    rawUrl: string | null;
    listingUrl: string | null;
    altText: string | null;
    caption: string | null;
    fileName: string | null;
    isFeatured: boolean | null;
    isCover: boolean | null;
    sortOrder: number | null;
    key: string;
    firebasePath: string;
    rawFirebasePath: string | null;
    listingFirebasePath: string | null;
    hasWatermark: boolean;
    createdAt: string;
    updatedAt: string;
    adminCreatedBy: string | null;
    adminUpdatedBy: string | null;
  }>;
}

const createNewSpecialDate = (): SpecialDateData => ({
  id: v4(),
  date: DateTime.now().toFormat("yyyy-LL-dd"),
  price: null,
  adultExtraGuestCharge: null,
  childExtraGuestCharge: null,
  infantExtraGuestCharge: null,
  baseGuestCount: null,
  discount: null,
});

const createNewActivity = (): ActivityData => ({
  id: "",
  weight: null,
  name: "",
  isPaid: false,
  isUSP: false,
  createdAt: DateTime.now().toISO(),
  updatedAt: DateTime.now().toISO(),
  adminCreatedBy: "",
  adminUpdatedBy: "",
});

const createNewAmenity = (): AmenityData => ({
  id: "",
  weight: null,
  name: "",
  isPaid: false,
  isUSP: false,
  createdAt: DateTime.now().toISO(),
  updatedAt: DateTime.now().toISO(),
  adminCreatedBy: "",
  adminUpdatedBy: "",
});

const createNewGallery = (): GalleryData => ({
  id: v4(),
  photoUrl: "",
  rawUrl: "",
  altText: "",
  caption: "",
  isFeatured: false,
  isCover: false,
  sortOrder: 0,
  key: "",
  firebasePath: "",
  rawFirebasePath: "",
  hasWatermark: false,
  createdAt: DateTime.now().toISO(),
  updatedAt: DateTime.now().toISO(),
  adminCreatedBy: "",
  adminUpdatedBy: "",
});

const createNewSafetyHygiene = (): SafetyHygieneData => ({
  id: v4(),
  name: "",
  safetyHygieneId: "",
  createdAt: DateTime.now().toISO(),
  updatedAt: DateTime.now().toISO(),
  adminCreatedBy: "",
  adminUpdatedBy: "",
});

export default function PropertyEditor(props: PropertyEditorProps) {
  const [loading, startTransition] = useTransition();
  const router = useRouter();
  const [daywisePrice, setDaywisePrice] = useState<boolean>(
    (props.data && props.data.daywisePrice) || false,
  );
  const [checkinTime, setCheckinTime] = useState<string | null>(
    props.data ? props.data.checkinTime : null,
  );
  const [checkoutTime, setCheckoutTime] = useState<string | null>(
    props.data ? props.data.checkoutTime : null,
  );
  const [specialDateData, setSpecialDateData] = useState<SpecialDateData[]>(
    props.specialDatesData?.length ? props.specialDatesData : [],
  );
  const [amenities, setAmenities] = useState<AmenityData[]>(
    props.existingAmenities ? props.existingAmenities.map(a => ({
      id: a.id,
      weight: a.weight,
      name: a.name,
      isPaid: a.isPaid,
      isUSP: a.isUSP,
      createdAt: DateTime.now().toISO(),
      updatedAt: DateTime.now().toISO(),
      adminCreatedBy: "",
      adminUpdatedBy: "",
    })) : []
  );

  const [activities, setActivities] = useState<ActivityData[]>(
    props.existingActivities ? props.existingActivities.map(a => ({
      id: a.id,
      weight: a.weight,
      name: a.name,
      isPaid: a.isPaid,
      isUSP: a.isUSP,
      createdAt: DateTime.now().toISO(),
      updatedAt: DateTime.now().toISO(),
      adminCreatedBy: "",
      adminUpdatedBy: "",
    })) : []
  );

const [galleries, setGalleries] = useState<GalleryData[]>(() => {
  if (!props.galleryData || props.galleryData.length === 0) {
    return [];
  }

  const initializedGalleries = props.galleryData.map((g, index) => {
    const galleryItem: GalleryData = {
      id: g.id,
      photoUrl: g.photoUrl || '',
      rawUrl: g.rawUrl,
      listingUrl: g.listingUrl,
      altText: g.altText || "",
      caption: g.caption || "",
      fileName: g.fileName || g.caption || "",
      isFeatured: g.isFeatured || false,
      isCover: g.isCover || false,
      sortOrder: g.sortOrder !== null ? g.sortOrder : index,
      key: g.key || 'outdoors',
      firebasePath: g.firebasePath || g.photoUrl || '',
      rawFirebasePath: g.rawFirebasePath,
      listingFirebasePath: g.listingFirebasePath,
      hasWatermark: g.hasWatermark || false,
      createdAt: g.createdAt,
      updatedAt: g.updatedAt,
      adminCreatedBy: g.adminCreatedBy || "",
      adminUpdatedBy: g.adminUpdatedBy || "",
    };

    return galleryItem;
  });

  return initializedGalleries;
});

  const [safetyHygiene, setSafetyHygiene] = useState<SafetyHygieneData[]>(
    props.data?.safetyHygiene ? props.data.safetyHygiene : []
  );
  const [owners, setOwners] = useState<User[]>(
    props.ownersData ? props.ownersData : []
  );
  const [managers, setManagers] = useState<User[]>(
    props.managersData ? props.managersData : []
  );
  const [caretakers, setCaretakers] = useState<User[]>(
    props.caretakersData ? props.caretakersData : []
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [discountPlans, setDiscountPlans] = useState<DiscountPlan[]>(
    props.discountPlansData || []
  );
  const [cancellationPlans, setCancellationPlans] = useState<CancellationPlan[]>(
    props.cancellationPlansData || []
  );
  const [discountSearchQuery, setDiscountSearchQuery] = useState<string>("");
  const [cancellationSearchQuery, setCancellationSearchQuery] = useState<string>("");
  const [discountSearchResults, setDiscountSearchResults] = useState<DiscountPlan[]>([]);
  const [cancellationSearchResults, setCancellationSearchResults] = useState<CancellationPlan[]>([]);
  const [globalWatermark, setGlobalWatermark] = useState<boolean>(false);

  const addActivity = () => {
    setActivities([...activities, createNewActivity()]);
  };

  const removeActivity = (id: string) => {
    setActivities(activities.filter((x) => x.id !== id));
  };

  const addAmenity = () => {
    setAmenities([...amenities, createNewAmenity()]);
  };

  const removeAmenity = (id: string) => {
    setAmenities(amenities.filter((x) => x.id !== id));
  };

  const removeSpecialDate = (id: string) => {
    setSpecialDateData([...specialDateData.filter((sd) => sd.id !== id)]);
  };

  const updateSpecialDate = (data: SpecialDateData) => {
    setSpecialDateData(
      specialDateData.map((sd) => (sd.id === data.id ? data : sd)),
    );
  };

  const addSpecialDate = () => {
    setSpecialDateData([...specialDateData, createNewSpecialDate()]);
  };

  const addSafetyHygiene = () => {
    setSafetyHygiene([...safetyHygiene, createNewSafetyHygiene()]);
  };

  const removeSafetyHygiene = (id: string) => {
    setSafetyHygiene(safetyHygiene.filter((x) => x.id !== id));
  };

  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("searchKey", "Name");
      formData.append("searchValue", query);

      const result = await searchUser(formData);
      if (result.data) {
        setSearchResults(result.data);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    }
  };

  const addOwner = (user: User) => {
    if (!owners.find(o => o.id === user.id)) {
      setOwners([...owners, user]);
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  const removeOwner = (userId: string) => {
    setOwners(owners.filter(o => o.id !== userId));
  };

  const addManager = (user: User) => {
    if (!managers.find(m => m.id === user.id)) {
      setManagers([...managers, user]);
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  const removeManager = (userId: string) => {
    setManagers(managers.filter(m => m.id !== userId));
  };

  const addCaretaker = (user: User) => {
    if (!caretakers.find(c => c.id === user.id)) {
      setCaretakers([...caretakers, user]);
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  const removeCaretaker = (userId: string) => {
    setCaretakers(caretakers.filter(c => c.id !== userId));
  };

  const updateSafetyHygiene = (id: string, updates: Partial<SafetyHygieneData>) => {
    setSafetyHygiene(safetyHygiene.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const searchDiscountPlans = async (query: string) => {
    if (!query.trim()) {
      setDiscountSearchResults([]);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("searchKey", "Name");
      formData.append("searchValue", query);

      const result = await searchDiscountPlan(formData);
      if (result.data) {
        setDiscountSearchResults(result.data);
      } else {
        setDiscountSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setDiscountSearchResults([]);
    }
  };

  const searchCancellationPlans = async (query: string) => {
    if (!query.trim()) {
      setCancellationSearchResults([]);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("searchKey", "Name");
      formData.append("searchValue", query);

      const result = await searchCancellationPlan(formData);
      if (result.data) {
        setCancellationSearchResults(result.data);
      } else {
        setCancellationSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setCancellationSearchResults([]);
    }
  };

  const addDiscountPlan = (plan: DiscountPlan) => {
    if (!discountPlans.find(p => p.id === plan.id)) {
      setDiscountPlans([...discountPlans, plan]);
    }
    setDiscountSearchQuery("");
    setDiscountSearchResults([]);
  };

  const removeDiscountPlan = (planId: string) => {
    setDiscountPlans(discountPlans.filter(p => p.id !== planId));
  };

  const addCancellationPlan = (plan: CancellationPlan) => {
    if (!cancellationPlans.find(p => p.id === plan.id)) {
      setCancellationPlans([...cancellationPlans, plan]);
    }
    setCancellationSearchQuery("");
    setCancellationSearchResults([]);
  };

  const removeCancellationPlan = (planId: string) => {
    setCancellationPlans(cancellationPlans.filter(p => p.id !== planId));
  };

const handleSubmit = async () => {
  const formEl = document.getElementById("propertyForm") as HTMLFormElement | null;
  if (!formEl) {
    return toast.error("Error");
  }

  // Show loading state during image uploads
  toast.loading("Processing images...");

  try {
    console.log('Starting handleSubmit process...');
    console.log('Galleries to process:', galleries.length);
    console.log('Global watermark setting:', globalWatermark);

    // Process galleries with file uploads before submitting
    const processedGalleries = await Promise.all(
      galleries.map(async (gallery, index) => {
        console.log(`Processing gallery ${index + 1}:`, {
          hasFile: !!gallery.selectedFile,
          fileName: gallery.selectedFile?.name,
          hasWatermark: gallery.hasWatermark,
          key: gallery.key
        });

        // If this gallery has a selected file, upload it now
        if (gallery.selectedFile) {
          try {
            console.log('Processing gallery upload:', {
              fileName: gallery.selectedFile.name,
              hasWatermark: gallery.hasWatermark,
              globalWatermark: globalWatermark,
              finalWatermark: gallery.hasWatermark || globalWatermark
            });

            // Use the gallery's hasWatermark setting OR globalWatermark
            const shouldWatermark = gallery.hasWatermark || globalWatermark;

            console.log('Calling uploadImage with watermark:', shouldWatermark);

            // Create FormData for upload
            const uploadFormData = new FormData();
            uploadFormData.append('file', gallery.selectedFile);
            uploadFormData.append('folder', 'properties');
            uploadFormData.append('withWatermark', shouldWatermark.toString());

            // Single upload call - the server action handles original + both watermarked versions
            const uploadResult = await uploadImageAction(uploadFormData);

            if (uploadResult.error) {
              console.error('Upload error:', uploadResult.error);
              throw new Error(uploadResult.error);
            }

            if (!uploadResult.success) {
              throw new Error('Upload failed without specific error');
            }

            console.log('Upload result:', uploadResult.success);

            const processedGallery = {
              ...gallery,
              photoUrl: uploadResult.success.url, // Will be instafarm watermarked version if requested, otherwise original
              rawUrl: uploadResult.success.rawUrl || uploadResult.success.url, // Original version
              listingUrl: uploadResult.success.listingUrl || uploadResult.success.url, // Listing watermarked version
              firebasePath: uploadResult.success.path,
              rawFirebasePath: uploadResult.success.rawPath || uploadResult.success.path,
              listingFirebasePath: uploadResult.success.listingPath || uploadResult.success.path,
              selectedFile: undefined, // Remove file object before JSON.stringify
              previewUrl: undefined, // Remove preview URL
              fileName: gallery.selectedFile.name,
              hasWatermark: shouldWatermark // Ensure this is preserved
            };

            console.log('Gallery processed successfully:', {
              hasWatermark: processedGallery.hasWatermark,
              photoUrl: processedGallery.photoUrl,
              rawUrl: processedGallery.rawUrl,
              listingUrl: processedGallery.listingUrl
            });

            return processedGallery;
          } catch (error) {
            console.error('Error uploading image:', error);
            toast.error(`Failed to upload ${gallery.selectedFile.name}`);
            throw error;
          }
        }

        // For existing galleries without new files, keep as is but clean up
        console.log(`Gallery ${index + 1} has no new file, keeping existing data`);
        return {
          ...gallery,
          selectedFile: undefined, // Remove any file objects
          previewUrl: undefined, // Remove preview URLs
        };
      })
    );

    console.log('All galleries processed:', processedGalleries.length);
    toast.dismiss(); // Remove loading toast

    const formData = new FormData(formEl);
    
    // Set form data
    formData.set("daywisePrice", daywisePrice ? "true" : "false");
    formData.set("checkinTime", checkinTime ? checkinTime : "");
    formData.set("checkoutTime", checkoutTime ? checkoutTime : "");
    formData.set("owners", JSON.stringify(owners));
    formData.set("managers", JSON.stringify(managers));
    formData.set("caretakers", JSON.stringify(caretakers));
    formData.set("galleries", JSON.stringify(processedGalleries)); // Use processed galleries with 3 URLs
    formData.set("discountPlans", JSON.stringify(discountPlans));
    formData.set("cancellationPlans", JSON.stringify(cancellationPlans));

    // Process safety hygiene
    const validSafetyHygiene = safetyHygiene
      .filter(item => item.safetyHygieneId && item.safetyHygieneId.trim() !== "")
      .map(item => ({ id: item.safetyHygieneId }));
    formData.set("safetyHygiene", JSON.stringify(validSafetyHygiene));
    
    // Process amenities and activities
    formData.set("amenities", JSON.stringify(amenities));
    formData.set("activities", JSON.stringify(activities));
    formData.set("specialDates", JSON.stringify(specialDateData));

    console.log('FormData prepared, starting property submission...');

    startTransition(() => {
      let promise: Promise<string>;
      if (props.data) {
        console.log('Updating existing property:', props.data.id);
        const editPropertyWithId = editProperty.bind(null, props.data.id);
        promise = parseServerActionResult(editPropertyWithId(formData));
      } else {
        console.log('Creating new property');
        promise = parseServerActionResult(createProperty(formData));
      }

      toast.promise(promise, {
        loading: "Saving property...",
        success: (data) => {
          console.log('Property saved successfully:', data);
          if (!props.data) {
            router.push("/admin/properties");
          }
          return data;
        },
        error: (err) => {
          console.error('Property save error:', err);
          return (err as Error).message;
        },
      });
    });
  } catch (error) {
    console.error('Submit error:', error);
    toast.dismiss();
    toast.error("Failed to process images");
  }
};

  useEffect(() => {
    // Fill the form with loaded data on render
    if (props.data) {
      (document.getElementById("propertyName") as HTMLInputElement).value =
        props.data.propertyName || "";
      (document.getElementById("propertyCode") as HTMLInputElement).value =
        props.data.propertyCode || "";
      (document.getElementById("propertyTypeId") as HTMLSelectElement).value =
        props.data.propertyTypeId || "";
      (document.getElementById("isDisabled") as HTMLSelectElement).value = props
        .data.isDisabled
        ? "true"
        : "false";
      (document.getElementById("bedroomCount") as HTMLInputElement).value =
        props.data.bedroomCount?.toString() || "";
      (document.getElementById("bathroomCount") as HTMLInputElement).value =
        props.data.bathroomCount?.toString() || "";
      (document.getElementById("doubleBedCount") as HTMLInputElement).value =
        props.data.doubleBedCount?.toString() || "";
      (document.getElementById("singleBedCount") as HTMLInputElement).value =
        props.data.singleBedCount?.toString() || "";
      (document.getElementById("mattressCount") as HTMLInputElement).value =
        props.data.mattressCount?.toString() || "";
      (document.getElementById("baseGuestCount") as HTMLInputElement).value =
        props.data.baseGuestCount?.toString() || "";
      (document.getElementById("maxGuestCount") as HTMLInputElement).value =
        props.data.maxGuestCount?.toString() || "";
      (document.getElementById("bookingType") as HTMLSelectElement).value =
        props.data.bookingType || "";

      const prefixes = [
        "weekday",
        "weekend",
        "weekendSaturday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ] as const;

      setDaywisePrice(props.data.daywisePrice ? true : false);
      prefixes.forEach((prefix) => {
        if (props.data) {
          (
            document.getElementById(`${prefix}Price`) as HTMLInputElement
          ).value = props.data[`${prefix}Price`]?.toString() || "";
          (
            document.getElementById(
              `${prefix}AdultExtraGuestCharge`,
            ) as HTMLInputElement
          ).value =
            props.data[`${prefix}AdultExtraGuestCharge`]?.toString() || "";
          (
            document.getElementById(
              `${prefix}ChildExtraGuestCharge`,
            ) as HTMLInputElement
          ).value =
            props.data[`${prefix}ChildExtraGuestCharge`]?.toString() || "";
          (
            document.getElementById(
              `${prefix}InfantExtraGuestCharge`,
            ) as HTMLInputElement
          ).value =
            props.data[`${prefix}InfantExtraGuestCharge`]?.toString() || "";
          (
            document.getElementById(
              `${prefix}BaseGuestCount`,
            ) as HTMLInputElement
          ).value = props.data[`${prefix}BaseGuestCount`]?.toString() || "";
          (
            document.getElementById(`${prefix}Discount`) as HTMLInputElement
          ).value = props.data[`${prefix}Discount`]?.toString() || "";
        }
      });

      (document.getElementById("address") as HTMLInputElement).value =
        props.data.address || "";

      (document.getElementById("latitude") as HTMLInputElement).value =
        props.data.latitude || "";
      (document.getElementById("longitude") as HTMLInputElement).value =
        props.data.longitude || "";
      (document.getElementById("mapLink") as HTMLInputElement).value =
        props.data.mapLink || "";

      props.data?.amenities?.forEach((am) => {
        let el = document.getElementById(
          `amenity-weight-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.value = am.weight?.toString() || "";
        }
        el = document.getElementById(
          `amenity-isPaid-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.checked = am.isPaid || false;
        }
        el = document.getElementById(
          `amenity-isUSP-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.checked = am.isUSP || false;
        }
        const el2 = document.getElementById(
          `amenity-title-${am.id}`,
        ) as HTMLSelectElement | null;
        if (el2) {
          el2.value = am.name;
        }
      });

      props.data?.activities?.forEach((am) => {
        let el = document.getElementById(
          `activity-weight-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.value = am.weight?.toString() || "";
        }
        el = document.getElementById(
          `activity-isPaid-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.checked = am.isPaid || false;
        }
        el = document.getElementById(
          `activity-isUSP-${am.id}`,
        ) as HTMLInputElement | null;
        if (el) {
          el.checked = am.isUSP || false;
        }
        const el2 = document.getElementById(
          `activity-title-${am.id}`,
        ) as HTMLSelectElement | null;
        if (el2) {
          el2.value = am.name;
        }
      });
    }
    if (props.data?.safetyHygiene) {
      props.data.safetyHygiene.forEach((item) => {
        const selectEl = document.getElementById(
          `safetyHygiene-${item.id}`,
        ) as HTMLSelectElement | null;
        if (selectEl) {
          selectEl.value = item.safetyHygieneId || "";
        }
      });
    }
  }, [props.data]);

  return (
    <form id="propertyForm" className="flex flex-col gap-4">
      <Tabs className="">
        <TabItem title="Detail" className="align-center flex flex-col">
          <div className="mx-auto grid max-w-[1000px] grid-cols-2 gap-5">
            <LabelWrapper label="Property Name">
              <TextInput
                id="propertyName"
                name="propertyName"
                type="text"
                placeholder="Enter Property Name"
                required
              />
            </LabelWrapper>
            <LabelWrapper label="Property Code">
              <TextInput
                id="propertyCode"
                name="propertyCode"
                type="text"
                placeholder="Enter Property Code"
              />
            </LabelWrapper>
            <LabelWrapper label="Property Type">
              <Select id="propertyTypeId" name="propertyTypeId">
                <option value="">Select Property Type</option>
                {props.propertyTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </Select>
            </LabelWrapper>
            <LabelWrapper label="Property Status">
              <Select id="isDisabled" name="isDisabled">
                <option value="false">Live</option>
                <option value="true">Disabled</option>
              </Select>
            </LabelWrapper>
            <div className="col-span-2 grid grid-cols-4 gap-5">
              <LabelWrapper label="Bedroom Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="bedroomCount"
                  name="bedroomCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Bathroom Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="bathroomCount"
                  name="bathroomCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Double Bed Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="doubleBedCount"
                  name="doubleBedCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Single Bed Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="singleBedCount"
                  name="singleBedCount"
                ></TextInput>
              </LabelWrapper>
            </div>
            <div className="col-span-2 grid grid-cols-4 gap-5">
              <LabelWrapper label="Mattress Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="mattressCount"
                  name="mattressCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Base Guest Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="baseGuestCount"
                  name="baseGuestCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Max Guest Count">
                <TextInput
                  type="numeric"
                  inputMode="numeric"
                  id="maxGuestCount"
                  name="maxGuestCount"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Booking Type">
                <Select id="bookingType" name="bookingType">
                  <option value="">Select booking type</option>
                  <option value="Online">Online</option>
                  <option value="Call">Call</option>
                  <option value="Enquiry">Enquiry</option>
                </Select>
              </LabelWrapper>
            </div>
            <LabelWrapper label="Check-in Time [HH:MM]">
              <TimeSelector timestamp={checkinTime} update={setCheckinTime} />
            </LabelWrapper>
            <LabelWrapper label="Check-out Time [HH:MM]">
              <TimeSelector timestamp={checkoutTime} update={setCheckoutTime} />
            </LabelWrapper>
          </div>
        </TabItem>
        <TabItem title="Day wise Variables">
          <div className="mx-auto flex flex-col gap-5">
            <ToggleSwitch
              checked={daywisePrice}
              onChange={setDaywisePrice}
              id="daywisePrice"
              name="daywisePrice"
              label="Enable Day wise Pricing"
            />
            <div className="flex flex-row text-sm">
              <div className="flex flex-grow flex-col">
                <p>
                  <span className="font-bold italic">Adult: </span>13 years and
                  older
                </p>
                <p>
                  <span className="font-bold italic">Child: </span>2 to 12 years
                  old
                </p>
                <p>
                  <span className="font-bold italic">Adult: </span>0 to 1 year
                  old
                </p>
              </div>
              {!daywisePrice && (
                <div className="flex flex-grow flex-col">
                  <p>
                    <span className="font-bold italic">Weekdays: </span>Monday,
                    Tuesday, Wednesday, Thursday
                  </p>
                  <p>
                    <span className="font-bold italic">Weekends: </span>Friday,
                    Sunday
                  </p>
                  <p>
                    <span className="font-bold italic">Saturdays: </span>
                    Saturday
                  </p>
                </div>
              )}
            </div>
            <table className="mt-5 table-fixed border-separate border-spacing-5">
              <thead>
                <tr>
                  <th className="text-left">Day</th>
                  <th>Base Price</th>
                  <th>Extra Guest Price(Adult-Child-Infant)</th>
                  <th>Base Guest Count</th>
                  <th>Discount</th>
                </tr>
              </thead>
              <tbody>
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="monday"
                  title="Monday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="tuesday"
                  title="Tuesday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="wednesday"
                  title="Wednesday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="thursday"
                  title="Thursday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="friday"
                  title="Friday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="saturday"
                  title="Saturday"
                />
                <PricingRow
                  className={daywisePrice ? "" : "hidden"}
                  suffix="sunday"
                  title="Sunday"
                />

                <PricingRow
                  className={!daywisePrice ? "" : "hidden"}
                  suffix="weekday"
                  title="Weekdays"
                />
                <PricingRow
                  className={!daywisePrice ? "" : "hidden"}
                  suffix="weekend"
                  title="Weekends"
                />
                <PricingRow
                  className={!daywisePrice ? "" : "hidden"}
                  suffix="weekendSaturday"
                  title="Saturdays"
                />
              </tbody>
            </table>
          </div>
        </TabItem>
        <TabItem title="Address">
          <div className="mx-auto grid max-w-[1000px] grid-cols-2 gap-5">
            <div className="col-span-2">
              <LabelWrapper label="Address">
                <TextInput
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Enter Address"
                />
              </LabelWrapper>
            </div>

            <div className="col-span-2 grid grid-cols-3 gap-5">
              <AreaSelector
                data={props.data}
                areaData={props.areaData}
                cityData={props.cityData}
                stateData={props.stateData}
              />
            </div>

            <div className="col-span-2 grid grid-cols-3 gap-5">
              <LabelWrapper label="Latitude">
                <TextInput
                  type="text"
                  inputMode="text"
                  id="latitude"
                  name="latitude"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Longtitude">
                <TextInput
                  type="text"
                  inputMode="text"
                  id="longitude"
                  name="longitude"
                ></TextInput>
              </LabelWrapper>
              <LabelWrapper label="Map Link">
                <TextInput
                  type="text"
                  inputMode="text"
                  id="mapLink"
                  name="mapLink"
                ></TextInput>
              </LabelWrapper>
            </div>
          </div>
        </TabItem>
        <TabItem title="Special Dates">
          <div className="flex flex-row text-sm">
            <div className="flex flex-grow flex-col">
              <p>
                <span className="font-bold italic">Adult: </span>13 years and
                older
              </p>
              <p>
                <span className="font-bold italic">Child: </span>2 to 12 years
                old
              </p>
              <p>
                <span className="font-bold italic">Adult: </span>0 to 1 year old
              </p>
            </div>
          </div>
          {specialDateData.length === 0 ? (
            <div className="my-5">
              <Button
                onClick={() => setSpecialDateData([createNewSpecialDate()])}
              >
                Create Special Date
              </Button>
            </div>
          ) : (
            <table className="mx-auto mt-5 w-full border-separate border-spacing-5">
              <thead>
                <tr>
                  <th className="text-left">Date</th>
                  <th>Base Price</th>
                  <th>Extra Guest Price(Adult-Child-Infant)</th>
                  <th>Base Guest Count</th>
                  <th>Discount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {specialDateData.map((sd, index) => (
                  <SpecialDateRow
                    data={sd}
                    setData={updateSpecialDate}
                    key={sd.id}
                    showPlusButton={specialDateData.length === index + 1}
                    addSpecialDate={addSpecialDate}
                    removeSpecialDate={() => removeSpecialDate(sd.id)}
                  />
                ))}
              </tbody>
            </table>
          )}
        </TabItem>
        <TabItem title="Amenities">
          {amenities.length === 0 ? (
            <div className="my-5">
              <Button onClick={addAmenity}>Create Amenity</Button>
            </div>
          ) : (
            <table className="mx-auto mt-5 w-full border-separate border-spacing-5">
              <thead>
                <tr>
                  <th className="text-left">Amenity Name</th>
                  <th>Weight</th>
                  <th>isPaid</th>
                  <th>isUSP</th>
                  <th className="text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {amenities.map((amenity, index) => (
                  <AmenityRow
                    data={amenity}
                    amenityOptions={props.amenityData}
                    key={amenity.id}
                    showPlusButton={amenities.length === index + 1}
                    createAmenity={addAmenity}
                    removeAmenity={removeAmenity}
                  />
                ))}
              </tbody>
            </table>
          )}
        </TabItem>
        <TabItem title="Activities">
          {activities.length === 0 ? (
            <div className="my-5">
              <Button onClick={addActivity}>Create Activity</Button>
            </div>
          ) : (
            <table className="mx-auto mt-5 w-full border-separate border-spacing-5">
              <thead>
                <tr>
                  <th className="text-left">Activity Name</th>
                  <th>Weight</th>
                  <th>isPaid</th>
                  <th>isUSP</th>
                  <th className="text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity, index) => (
                  <ActivityRow
                    data={activity}
                    activityOptions={props.activityData}
                    key={activity.id}
                    showPlusButton={activities.length === index + 1}
                    createActivity={addActivity}
                    removeActivity={removeActivity}
                  />
                ))}
              </tbody>
            </table>
          )}
        </TabItem>
        <TabItem title="Gallery">
          <Tabs>
            <TabItem title="Outdoors">
              <GallerySection
                galleries={galleries.filter(g => g.key === "outdoors")}
                galleryKey="outdoors"
                setGalleries={setGalleries}
                allGalleries={galleries}
                globalWatermark={globalWatermark}
                setGlobalWatermark={setGlobalWatermark}
              />
            </TabItem>

            <TabItem title="Indoors">
              <GallerySection
                galleries={galleries.filter(g => g.key === "indoors")}
                galleryKey="indoors"
                setGalleries={setGalleries}
                allGalleries={galleries}
                globalWatermark={globalWatermark}
                setGlobalWatermark={setGlobalWatermark}
              />
            </TabItem>

            <TabItem title="Bed & Bath">
              <GallerySection
                galleries={galleries.filter(g => g.key === "bed-bath")}
                galleryKey="bed-bath"
                setGalleries={setGalleries}
                allGalleries={galleries}
                globalWatermark={globalWatermark}
                setGlobalWatermark={setGlobalWatermark}
              />
            </TabItem>

            <TabItem title="Amenities">
              <GallerySection
                galleries={galleries.filter(g => g.key === "amenities")}
                galleryKey="amenities"
                setGalleries={setGalleries}
                allGalleries={galleries}
                globalWatermark={globalWatermark}
                setGlobalWatermark={setGlobalWatermark}
              />
            </TabItem>

            <TabItem title="Cover Images">
              <GallerySection
                galleries={galleries.filter(g => g.key === "cover")}
                galleryKey="cover"
                setGalleries={setGalleries}
                allGalleries={galleries}
                globalWatermark={globalWatermark}
                setGlobalWatermark={setGlobalWatermark}
                isEditMode={!!props.data}
              />
            </TabItem>
          </Tabs>
        </TabItem>
        <TabItem title="Safety/Hygiene">
          {safetyHygiene.length === 0 ? (
            <div className="my-5">
              <Button onClick={addSafetyHygiene}>Add Safety/Hygiene</Button>
            </div>
          ) : (
            <table className="mx-auto mt-5 w-full border-separate border-spacing-5">
              <thead>
                <tr>
                  <th className="text-left">Safety/Hygiene Item</th>
                  <th className="text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {safetyHygiene.map((item, index) => (
                  <SafetyHygieneRow
                    data={item}
                    safetyHygieneOptions={props.safetyHygieneData}
                    key={item.id}
                    showPlusButton={safetyHygiene.length === index + 1}
                    createSafetyHygiene={addSafetyHygiene}
                    removeSafetyHygiene={removeSafetyHygiene}
                    updateSafetyHygiene={updateSafetyHygiene}
                  />
                ))}
              </tbody>
            </table>
          )}
        </TabItem>
        <TabItem title="Owners">
          <UserManagementTab
            users={owners}
            userType="Owners"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            searchUsers={searchUsers}
            addUser={addOwner}
            removeUser={removeOwner}
          />
        </TabItem>

// For Managers Tab:
        <TabItem title="Managers">
          <UserManagementTab
            users={managers}
            userType="Managers"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            searchUsers={searchUsers}
            addUser={addManager}
            removeUser={removeManager}
          />
        </TabItem>

// For Caretakers Tab:
        <TabItem title="Caretakers">
          <UserManagementTab
            users={caretakers}
            userType="Caretakers"
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            searchUsers={searchUsers}
            addUser={addCaretaker}
            removeUser={removeCaretaker}
          />
        </TabItem>
        <TabItem title="Plans">
          <div className="space-y-8">
            {/* Discount Plans Section */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Discount Plans</h4>
              <div className="mb-4">
                <div className="flex gap-2 mb-2">
                  <div className="relative flex-1">
                    <TextInput
                      type="text"
                      placeholder="Search discount plans..."
                      value={discountSearchQuery}
                      onChange={(e) => {
                        setDiscountSearchQuery(e.target.value);
                        searchDiscountPlans(e.target.value);
                      }}
                    />
                    {discountSearchResults.length > 0 && (
                      <div className="absolute z-10 w-full rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto">
                        {discountSearchResults.map((plan) => (
                          <div
                            key={plan.id}
                            className="p-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                            onClick={() => addDiscountPlan(plan)}
                          >
                            <div className="font-medium text-gray-900">{plan.name}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {discountPlans.length > 0 && (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeadCell>Plan Name</TableHeadCell>
                      <TableHeadCell>Actions</TableHeadCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {discountPlans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="text-gray-900">{plan.name}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            color="red"
                            onClick={() => removeDiscountPlan(plan.id)}
                          >
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            {/* Cancellation Plans Section */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Cancellation Plans</h4>
              <div className="mb-4">
                <div className="flex gap-2 mb-2">
                  <div className="relative flex-1">
                    <TextInput
                      type="text"
                      placeholder="Search cancellation plans..."
                      value={cancellationSearchQuery}
                      onChange={(e) => {
                        setCancellationSearchQuery(e.target.value);
                        searchCancellationPlans(e.target.value);
                      }}
                    />
                    {cancellationSearchResults.length > 0 && (
                      <div className="absolute z-10 w-full rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto bg-gray-900">
                        {cancellationSearchResults.map((plan) => (
                          <div
                            key={plan.id}
                            className="p-2 cursor-pointer border-b last:border-b-0"
                            onClick={() => addCancellationPlan(plan)}
                          >
                            <div className="font-medium">{plan.name}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {cancellationPlans.length > 0 && (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeadCell>Plan Name</TableHeadCell>
                      <TableHeadCell>Actions</TableHeadCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cancellationPlans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell>{plan.name}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            color="red"
                            onClick={() => removeCancellationPlan(plan.id)}
                          >
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        </TabItem>
      </Tabs>
      <div className="flex justify-end">
        <MyButton onClick={handleSubmit} loading={loading}>
          Submit
        </MyButton>
      </div>
    </form>
  );
}

function PricingRow({
  suffix,
  title,
  className,
}: {
  suffix: string;
  title: string;
  className?: string;
}) {
  return (
    <tr className={className}>
      <td className="font-bold">{title}</td>
      <td className="justify-center align-middle">
        <div className="align-center flex flex-row justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}Price`}
            name={`${suffix}Price`}
            placeholder="Base Price"
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="align-center flex flex-row justify-center gap-2">
          <TextInput
            className="inline max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}AdultExtraGuestCharge`}
            name={`${suffix}AdultExtraGuestCharge`}
            placeholder="Adult"
          />
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}ChildExtraGuestCharge`}
            name={`${suffix}ChildExtraGuestCharge`}
            placeholder="Child"
          />
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}InfantExtraGuestCharge`}
            name={`${suffix}InfantExtraGuestCharge`}
            placeholder="Infant"
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}BaseGuestCount`}
            name={`${suffix}BaseGuestCount`}
            placeholder="Guest Count"
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`${suffix}Discount`}
            name={`${suffix}Discount`}
            placeholder="Discount"
          />
        </div>
      </td>
    </tr>
  );
}

function SpecialDateRow({
  data,
  setData,
  className,
  showPlusButton,
  addSpecialDate,
  removeSpecialDate,
}: {
  data: SpecialDateData;
  setData: (d: SpecialDateData) => void;
  className?: string;
  showPlusButton: boolean;
  addSpecialDate: () => void;
  removeSpecialDate: () => void;
}) {
  const dt = DateTime.fromSQL(data.date).toJSDate();

  useEffect(() => {
    let el: HTMLInputElement;
    el = document.getElementById(
      `special-price-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.price?.toString() || "";
    }
    el = document.getElementById(
      `special-adultExtraGuestCharge-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.adultExtraGuestCharge?.toString() || "";
    }
    el = document.getElementById(
      `special-childExtraGuestCharge-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.childExtraGuestCharge?.toString() || "";
    }
    el = document.getElementById(
      `special-infantExtraGuestCharge-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.infantExtraGuestCharge?.toString() || "";
    }
    el = document.getElementById(
      `special-baseGuestCount-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.baseGuestCount?.toString() || "";
    }
    el = document.getElementById(
      `special-discount-${data.id}`,
    ) as HTMLInputElement;
    if (el) {
      el.value = data.discount?.toString() || "";
    }
  }, []);

  return (
    <tr className={className}>
      <td className="font-bold">
        <Datepicker
          id={`special-date-${data.id}`}
          name={`special-date-${data.id}`}
          value={dt}
          onChange={(d) =>
            d &&
            setData({
              ...data,
              id: v4(),
              date: DateTime.fromJSDate(d).toFormat("yyyy-LL-dd"),
            })
          }
        />
      </td>
      <td className="justify-center align-middle">
        <div className="align-center flex flex-row justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`special-price-${data.id}`}
            name={`special-price-${data.id}`}
            placeholder="Base Price"
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="align-center flex flex-row justify-center gap-2">
          <TextInput
            className="inline max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`special-adultExtraGuestCharge-${data.id}`}
            name={`special-adultExtraGuestCharge-${data.id}`}
            placeholder="Adult"
          />
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`special-childExtraGuestCharge-${data.id}`}
            name={`special-childExtraGuestCharge-${data.id}`}
            placeholder="Child"
          />
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`special-infantExtraGuestCharge-${data.id}`}
            name={`special-infantExtraGuestCharge-${data.id}`}
            placeholder="Infant"
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <TextInput
          className="max-w-36"
          type="numeric"
          inputMode="numeric"
          id={`special-baseGuestCount-${data.id}`}
          name={`special-baseGuestCount-${data.id}`}
          placeholder="Base Guest Count"
        />
      </td>
      <td className="align-center justify-center">
        <TextInput
          className="max-w-36"
          type="numeric"
          inputMode="numeric"
          id={`special-discount-${data.id}`}
          name={`special-discount-${data.id}`}
          placeholder="Discount"
        />
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-start gap-5">
          <Button
            className="bg-primary-500 aspect-square p-2"
            onClick={removeSpecialDate}
          >
            <HiMinus className="" />
          </Button>
          {showPlusButton && (
            <Button
              className="bg-primary-500 aspect-square p-2"
              onClick={addSpecialDate}
            >
              <HiPlus />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function AmenityRow({
  amenityOptions,
  data,
  showPlusButton,
  createAmenity,
  removeAmenity,
  className,
}: {
  data: AmenityData;
  amenityOptions: Amenity[];
  removeAmenity: (id: string) => void;
  createAmenity: () => void;
  className?: string;
  showPlusButton: boolean;
}) {
  const [selectedAmenity, setSelectedAmenity] = useState(data.name || "");
  const [weight, setWeight] = useState(data.weight?.toString() || "");
  const [isPaid, setIsPaid] = useState(data.isPaid || false);
  const [isUSP, setIsUSP] = useState(data.isUSP || false);

  const handleAmenityChange = (name: string) => {
    setSelectedAmenity(name);
    // Find the amenity by name and update the data
    const amenity = amenityOptions.find(a => a.name === name);
    if (amenity) {
      data.id = amenity.id;
      data.name = name;
    }
  };

  return (
    <tr className={className}>
      <td className="">
        <Select
          id={`amenity-title-${data.id}`}
          name={`amenity-title-${data.id}`}
          value={selectedAmenity}
          onChange={(e) => handleAmenityChange(e.target.value)}
        >
          <option value="">Select Amenity</option>
          {amenityOptions.map((x) => (
            <option key={x.id} value={x.name}>
              {x.name}
            </option>
          ))}
        </Select>
      </td>
      <td className="justify-center align-middle">
        <div className="align-center flex flex-row justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`amenity-weight-${data.id}`}
            name={`amenity-weight-${data.id}`}
            placeholder="Weight"
            value={weight}
            onChange={(e) => {
              setWeight(e.target.value);
              data.weight = parseInt(e.target.value) || null;
            }}
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center gap-5">
          <Checkbox
            id={`amenity-isPaid-${data.id}`}
            name={`amenity-isPaid-${data.id}`}
            value="true"
            checked={isPaid}
            onChange={(e) => {
              setIsPaid(e.target.checked);
              data.isPaid = e.target.checked;
            }}
          />
          <span className="font-bold">isPaid</span>
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center gap-5">
          <Checkbox
            id={`amenity-isUSP-${data.id}`}
            name={`amenity-isUSP-${data.id}`}
            value="true"
            checked={isUSP}
            onChange={(e) => {
              setIsUSP(e.target.checked);
              data.isUSP = e.target.checked;
            }}
          />
          <span className="font-bold">isUSP</span>
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-start gap-5">
          <Button
            className="bg-primary-500 aspect-square p-2"
            onClick={() => removeAmenity(data.id)}
          >
            <HiMinus className="" />
          </Button>
          {showPlusButton && (
            <Button
              className="bg-primary-500 aspect-square p-2"
              onClick={createAmenity}
            >
              <HiPlus />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function ActivityRow({
  activityOptions,
  data,
  showPlusButton,
  createActivity,
  removeActivity,
  className,
}: {
  data: ActivityData;
  activityOptions: Activity[];
  removeActivity: (id: string) => void;
  createActivity: () => void;
  className?: string;
  showPlusButton: boolean;
}) {
  const [selectedActivity, setSelectedActivity] = useState(data.name || "");
  const [weight, setWeight] = useState(data.weight?.toString() || "");
  const [isPaid, setIsPaid] = useState(data.isPaid || false);
  const [isUSP, setIsUSP] = useState(data.isUSP || false);

  const handleActivityChange = (name: string) => {
    setSelectedActivity(name);
    // Find the activity by name and update the data
    const activity = activityOptions.find(a => a.name === name);
    if (activity) {
      data.id = activity.id;
      data.name = name;
    }
  };

  return (
    <tr className={className}>
      <td className="">
        <Select
          id={`activity-title-${data.id}`}
          name={`activity-title-${data.id}`}
          value={selectedActivity}
          onChange={(e) => handleActivityChange(e.target.value)}
        >
          <option value="">Select Activity</option>
          {activityOptions.map((x) => (
            <option key={x.id} value={x.name}>
              {x.name}
            </option>
          ))}
        </Select>
      </td>
      <td className="justify-center align-middle">
        <div className="align-center flex flex-row justify-center">
          <TextInput
            className="max-w-36"
            type="numeric"
            inputMode="numeric"
            id={`activity-weight-${data.id}`}
            name={`activity-weight-${data.id}`}
            placeholder="Weight"
            value={weight}
            onChange={(e) => {
              setWeight(e.target.value);
              data.weight = parseInt(e.target.value) || null;
            }}
          />
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center gap-5">
          <Checkbox
            id={`activity-isPaid-${data.id}`}
            name={`activity-isPaid-${data.id}`}
            value="true"
            checked={isPaid}
            onChange={(e) => {
              setIsPaid(e.target.checked);
              data.isPaid = e.target.checked;
            }}
          />
          <span className="font-bold">isPaid</span>
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center justify-center gap-5">
          <Checkbox
            id={`activity-isUSP-${data.id}`}
            name={`activity-isUSP-${data.id}`}
            value="true"
            checked={isUSP}
            onChange={(e) => {
              setIsUSP(e.target.checked);
              data.isUSP = e.target.checked;
            }}
          />
          <span className="font-bold">isUSP</span>
        </div>
      </td>
      <td className="align-center justify-center">
        <div className="flex flex-row items-center gap-5">
          <Button
            className="bg-primary-500 aspect-square p-2"
            onClick={() => removeActivity(data.id)}
          >
            <HiMinus className="" />
          </Button>
          {showPlusButton && (
            <Button
              className="bg-primary-500 aspect-square p-2"
              onClick={createActivity}
            >
              <HiPlus />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function GallerySection({
  galleries,
  galleryKey,
  setGalleries,
  allGalleries,
  globalWatermark,
  setGlobalWatermark,
  isEditMode = false,
}: {
  galleries: GalleryData[];
  galleryKey: string;
  setGalleries: (galleries: GalleryData[]) => void;
  allGalleries: GalleryData[];
  globalWatermark: boolean;
  setGlobalWatermark: (watermark: boolean) => void;
  isEditMode?: boolean;
}) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [showDownloadSection, setShowDownloadSection] = useState<boolean>(false);
  const [showUploadAltSection, setShowUploadAltSection] = useState<boolean>(false);

  const addGalleryItem = () => {
    const newGallery = createNewGallery();
    newGallery.key = galleryKey;
    newGallery.sortOrder = galleries.length;
    newGallery.hasWatermark = globalWatermark;
    setGalleries([...allGalleries, newGallery]);
  };

  const removeGalleryItem = (id: string) => {
    const galleryToDelete = allGalleries.find(g => g.id === id);
    if (galleryToDelete && galleryToDelete.firebasePath) {
      deleteImage(galleryToDelete.firebasePath, galleryToDelete.rawFirebasePath)
        .catch(error => console.error('Error deleting image from Firebase:', error));
    }
    setGalleries(allGalleries.filter((x) => x.id !== id));
  };

  const updateGalleryItem = (id: string, updates: Partial<GalleryData>) => {
    setGalleries(allGalleries.map(g =>
      g.id === id ? { ...g, ...updates } : g
    ));
  };

  const deleteAllImages = async () => {
    for (const gallery of galleries) {
      if (gallery.firebasePath) {
        try {
          await deleteImage(gallery.firebasePath, gallery.rawFirebasePath);
        } catch (error) {
          console.error('Error deleting image:', error);
        }
      }
    }

    const galleryIds = galleries.map(g => g.id);
    setGalleries(allGalleries.filter(g => !galleryIds.includes(g.id)));
    toast.success('All images deleted successfully');
    setShowDeleteModal(false);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const reorderedGalleries = [...galleries];
    const draggedItem = reorderedGalleries[draggedIndex];

    reorderedGalleries.splice(draggedIndex, 1);
    reorderedGalleries.splice(dropIndex, 0, draggedItem);

    const updatedGalleries = reorderedGalleries.map((item, index) => ({
      ...item,
      sortOrder: index
    }));

    const otherGalleries = allGalleries.filter(g => g.key !== galleryKey);
    setGalleries([...otherGalleries, ...updatedGalleries]);

    setDraggedIndex(null);
  };

  const getDisplayUrl = (gallery: GalleryData) => {
    if (gallery.previewUrl) {
      return gallery.previewUrl;
    }
    const displayUrl = gallery.rawUrl || gallery.photoUrl || '';
    return displayUrl;
  };

  const handleGlobalWatermarkChange = (checked: boolean) => {
    setGlobalWatermark(checked);
    // Update all galleries in current section to use global watermark setting
    const updatedGalleries = allGalleries.map(g =>
      g.key === galleryKey ? { ...g, hasWatermark: checked } : g
    );
    setGalleries(updatedGalleries);
  };

  return (
    <div className="space-y-4">
      {/* Global Watermark Control */}
      <div className="flex items-center gap-3 p-4">
        <Checkbox
          id={`global-watermark-${galleryKey}`}
          checked={globalWatermark}
          onChange={(e) => handleGlobalWatermarkChange(e.target.checked)}
        />
        <label htmlFor={`global-watermark-${galleryKey}`} className="font-medium">
          Add Watermark
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-between">
        <div className="flex gap-2">
          <Button
            size="sm"
            color="blue"
            onClick={() => setShowDownloadSection(!showDownloadSection)}
          >
            {showDownloadSection ? 'Hide' : 'Show'} Download Options
          </Button>
          <Button
            size="sm"
            color="purple"
            onClick={() => setShowUploadAltSection(!showUploadAltSection)}
          >
            {showUploadAltSection ? 'Hide' : 'Show'} Upload Alt Tags
          </Button>
        </div>
        {galleries.length > 0 && (
          <Button size="sm" color="red" onClick={() => setShowDeleteModal(true)}>
            Delete All Images
          </Button>
        )}
      </div>

      {/* Download Section */}
      {showDownloadSection && (
        <div className="p-4">
          <DownloadAllImages galleries={galleries} />
        </div>
      )}

      {/* Upload Alt Tags Section */}
      {showUploadAltSection && (
        <div className="p-4">
          <UploadAltTags
            galleries={galleries}
            setGalleries={setGalleries}
            allGalleries={allGalleries}
            updateGalleryItem={updateGalleryItem}
          />
        </div>
      )}

      {/* Gallery Items */}
      {galleries.length === 0 ? (
        <Button onClick={addGalleryItem} color="green">
          Add Image
        </Button>
      ) : (
        <div className="space-y-4">
          {galleries.map((gallery, index) => (
            <div key={gallery.id} className="flex items-start gap-4 p-4">
              {/* Image Display - removed border styling */}
              <div
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                className={`w-80 h-64 flex-shrink-0 cursor-move ${draggedIndex === index ? 'opacity-50' : ''}`}
              >
                {getDisplayUrl(gallery) ? (
                  <div className="relative w-full h-full">
                    <img
                      src={getDisplayUrl(gallery)}
                      alt={gallery.altText || "Gallery image"}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center rounded-lg bg-gray-100">
                    <span className="text-gray-500 text-sm">No Image</span>
                  </div>
                )}
              </div>

              <GalleryRow
                data={gallery}
                showPlusButton={index === galleries.length - 1}
                addGallery={addGalleryItem}
                removeGallery={removeGalleryItem}
                updateGallery={updateGalleryItem}
                isEditMode={isEditMode}
              />
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        showModal={showDeleteModal}
        confirmationText="Are you sure you want to delete all images in this gallery?"
        acceptCallback={deleteAllImages}
        closeCallback={() => setShowDeleteModal(false)}
      />
    </div>
  );
}

function GalleryRow({
  data,
  showPlusButton,
  addGallery,
  removeGallery,
  updateGallery,
  isEditMode = false,
}: {
  data: GalleryData;
  showPlusButton: boolean;
  addGallery: () => void;
  removeGallery: (id: string) => void;
  updateGallery: (id: string, updates: Partial<GalleryData>) => void;
  isEditMode?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setSelectedFile(file);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    // Extract filename without extension
    const fileNameWithoutExtension = file.name.split('.').slice(0, -1).join('.');

    if (data.id) {
      updateGallery(data.id, {
        selectedFile: file,
        altText: data.altText || '', // Keep existing alt text
        fileName: fileNameWithoutExtension, // Save without extension
        previewUrl: objectUrl,
      });
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="flex-1 space-y-3">
      <div className="flex gap-2 items-center">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/*"
          className="hidden"
        />
        <Button
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          {data.photoUrl || data.rawUrl ? 'Replace Image' : 'Select Image'}
        </Button>
      </div>

      {/* Name and Alt Text fields in same row */}
      <div className="grid grid-cols-2 gap-2">
        <TextInput
          className="text-sm"
          placeholder="Image name"
          value={data.fileName || ''}
          onChange={(e) => data.id && updateGallery(data.id, { fileName: e.target.value })}
        />
        <TextInput
          className="text-sm"
          placeholder="Alt text"
          value={data.altText || ''}
          onChange={(e) => data.id && updateGallery(data.id, { altText: e.target.value })}
        />
      </div>

      <div className="flex gap-2">
        <Button
          className="bg-primary-500 aspect-square p-2"
          onClick={() => data.id && removeGallery(data.id)}
        >
          <HiMinus className="w-4 h-4" />
        </Button>
        {showPlusButton && (
          <Button
            className="bg-primary-500 aspect-square p-2"
            onClick={addGallery}
          >
            <HiPlus className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

function UploadAltTags({
  galleries,
  setGalleries,
  allGalleries,
  updateGalleryItem
}: {
  galleries: GalleryData[];
  setGalleries: (galleries: GalleryData[]) => void;
  allGalleries: GalleryData[];
  updateGalleryItem: (id: string, updates: Partial<GalleryData>) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setUploading(true);

    try {
      const text = await file.text();
      const lines = text.split('\n');

      if (lines.length < 2) {
        toast.error('CSV file must have at least a header and one data row');
        setUploading(false);
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const imageNameIndex = headers.findIndex(h => h === 'image name');
      const altTagIndex = headers.findIndex(h => h === 'image alt tag');

      if (imageNameIndex === -1 || altTagIndex === -1) {
        toast.error('CSV must have "Image name" and "Image alt tag" columns');
        setUploading(false);
        return;
      }

      const altTagData: { [key: string]: string } = {};

      // Parse CSV data
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(',');
        if (values.length > Math.max(imageNameIndex, altTagIndex)) {
          const imageName = values[imageNameIndex]?.trim().replace(/"/g, ''); // Remove quotes
          const altTag = values[altTagIndex]?.trim().replace(/"/g, ''); // Remove quotes

          if (imageName && altTag) {
            // Store mapping for exact filename and also for filename without extension
            altTagData[imageName] = altTag;
            const nameWithoutExt = imageName.split('.')[0];
            altTagData[nameWithoutExt] = altTag;
          }
        }
      }

      // Update galleries with matching image names
      let updatedCount = 0;
      const updatedGalleries = allGalleries.map(gallery => {
        // Check for exact filename match first
        if (gallery.fileName && altTagData[gallery.fileName]) {
          updatedCount++;
          return {
            ...gallery,
            altText: altTagData[gallery.fileName]
          };
        }

        // Then check for filename without extension (already stored as fileName)
        if (gallery.fileName && altTagData[gallery.fileName]) {
          updatedCount++;
          return {
            ...gallery,
            altText: altTagData[gallery.fileName]
          };
        }

        // Also check selectedFile name for new uploads
        if (gallery.selectedFile) {
          const fileName = gallery.selectedFile.name;
          const nameWithoutExt = fileName.split('.')[0]; // Extract without extension

          if (altTagData[nameWithoutExt]) {
            updatedCount++;
            return {
              ...gallery,
              altText: altTagData[nameWithoutExt]
            };
          }

          if (altTagData[fileName]) {
            updatedCount++;
            return {
              ...gallery,
              altText: altTagData[fileName]
            };
          }
        }

        return gallery;
      });

      setGalleries(updatedGalleries);
      toast.success(`Updated alt tags for ${updatedCount} images`);

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Error processing CSV:', error);
      toast.error('Error processing CSV file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-lg">Upload Alt Tags</h4>

      <div className="flex gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".csv"
          className="hidden"
        />

        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          color="purple"
        >
          {uploading ? 'Processing...' : 'Upload CSV'}
        </Button>
      </div>
    </div>
  );
}

function DownloadAllImages({ galleries }: { galleries: GalleryData[] }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadNonWatermark, setDownloadNonWatermark] = useState(true);
  const [downloadWatermark, setDownloadWatermark] = useState(true);
  const [downloadUrls, setDownloadUrls] = useState(false);

  const downloadAllImages = async () => {
    if (galleries.length === 0) {
      toast.error('No images to download');
      return;
    }

    if (!downloadNonWatermark && !downloadWatermark && !downloadUrls) {
      toast.error('Please select at least one download option');
      return;
    }

    setDownloading(true);
    try {
      const zip = new JSZip();

      // Download non-watermarked images (rawUrl)
      if (downloadNonWatermark) {
        const nonWatermarkFolder = zip.folder("non-watermarked");
        for (const gallery of galleries) {
          if (gallery.rawUrl) {
            try {
              const response = await fetch(gallery.rawUrl);
              const blob = await response.blob();
              const fileName = `${gallery.key}_${gallery.id}.jpg`;
              nonWatermarkFolder?.file(fileName, blob);
            } catch (error) {
              console.error(`Error downloading non-watermarked image ${gallery.id}:`, error);
            }
          }
        }
      }

      // Download watermarked images (photoUrl where hasWatermark is true)
      if (downloadWatermark) {
        const watermarkFolder = zip.folder("watermarked");
        for (const gallery of galleries) {
          if (gallery.photoUrl && gallery.hasWatermark) {
            try {
              const response = await fetch(gallery.photoUrl);
              const blob = await response.blob();
              const fileName = `${gallery.key}_${gallery.id}.jpg`;
              watermarkFolder?.file(fileName, blob);
            } catch (error) {
              console.error(`Error downloading watermarked image ${gallery.id}:`, error);
            }
          }
        }
      }

      // Create URLs file
      if (downloadUrls) {
        const urlsContent = galleries
          .filter(g => g.photoUrl)
          .map(g => `${g.key}_${g.id}: ${g.photoUrl}`)
          .join('\n');
        zip.file('image-urls.txt', urlsContent);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'gallery-images.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Images downloaded successfully');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download images');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 justify-center">
            <Checkbox
              id="download-non-watermark"
              checked={downloadNonWatermark}
              onChange={(e) => setDownloadNonWatermark(e.target.checked)}
            />
            <label htmlFor="download-non-watermark" className="text-sm">
              Non Watermarked Images
            </label>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <Checkbox
              id="download-watermark"
              checked={downloadWatermark}
              onChange={(e) => setDownloadWatermark(e.target.checked)}
            />
            <label htmlFor="download-watermark" className="text-sm">
              Watermarked Images
            </label>
          </div>

          <div className="flex items-center gap-2 justify-center">
            <Checkbox
              id="download-urls"
              checked={downloadUrls}
              onChange={(e) => setDownloadUrls(e.target.checked)}
            />
            <label htmlFor="download-urls" className="text-sm">
              URLs of the images on the website
            </label>
          </div>
        </div>

        <Button
          onClick={downloadAllImages}
          disabled={downloading || galleries.length === 0}
          color="blue"
        >
          {downloading ? 'Preparing Download...' : 'Download'}
        </Button>
      </div>
    </div>
  );
}

function SafetyHygieneRow({
  data,
  safetyHygieneOptions,
  showPlusButton,
  createSafetyHygiene,
  removeSafetyHygiene,
  updateSafetyHygiene,
}: {
  data: SafetyHygieneData;
  safetyHygieneOptions: SafetyHygiene[];
  showPlusButton: boolean;
  createSafetyHygiene: () => void;
  removeSafetyHygiene: (id: string) => void;
  updateSafetyHygiene: (id: string, updates: Partial<SafetyHygieneData>) => void;
}) {
  const [selectedSafetyHygiene, setSelectedSafetyHygiene] = useState<string>(
    data.safetyHygieneId || ""
  );

  const handleSafetyHygieneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedSafetyHygiene(value);
    updateSafetyHygiene(data.id, { safetyHygieneId: value });
  };

  return (
    <tr>
      <td>
        <Select
          id={`safetyHygiene-${data.id}`}
          value={selectedSafetyHygiene}
          onChange={handleSafetyHygieneChange}
          required
        >
          <option value="">Select Safety/Hygiene Item</option>
          {safetyHygieneOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </td>
      <td>
        <div className="flex gap-2">
          <Button
            className="bg-primary-500 aspect-square p-2"
            onClick={() => removeSafetyHygiene(data.id)}
          >
            <HiMinus />
          </Button>
          {showPlusButton && (
            <Button
              className="bg-primary-500 aspect-square p-2"
              onClick={createSafetyHygiene}
            >
              <HiPlus />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function UserManagementTab({
  users,
  userType,
  searchQuery,
  setSearchQuery,
  searchResults,
  searchUsers,
  addUser,
  removeUser
}: {
  users: User[];
  userType: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: User[];
  searchUsers: (query: string) => void;
  addUser: (user: User) => void;
  removeUser: (userId: string) => void;
}) {
  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <div className="flex flex-col gap-4">
        <LabelWrapper label={`Search and Add ${userType}`}>
          <div className="relative">
            <TextInput
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                searchUsers(e.target.value);
              }}
            />
            {searchResults.length > 0 && (
              <div className="absolute z-10 w-full rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="p-3 cursor-pointer bg-gray-900"
                    onClick={() => addUser(user)}
                  >
                    <div className="font-medium">{user.firstName} {user.lastName}</div>
                    <div className="text-sm">{user.email}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </LabelWrapper>
      </div>

      <div className="rounded-xl overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeadCell>Name</TableHeadCell>
              <TableHeadCell>Email</TableHeadCell>
              <TableHeadCell>Phone</TableHeadCell>
              <TableHeadCell>Actions</TableHeadCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} >
                <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
                <TableCell >{user.email}</TableCell>
                <TableCell >{user.mobileNumber}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    color="red"
                    onClick={() => removeUser(user.id)}
                  >
                    Remove
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-gray-500">
                  No {userType.toLowerCase()} added yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}