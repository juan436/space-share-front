import { useState, useRef, useCallback } from "react";
import { useSpaces } from "@/presentation/hooks/useSpaces";
import { toErrorMessage } from "@/presentation/utils/error";
import { haveImagesChanged } from "@/presentation/utils/image";
import {
  SpaceViewModel,
  NewSpaceFormData,
  SpaceStatusValue,
  calculateRecommendedPriceForUI
} from "@/presentation/types/spaces";
import { spaceToViewModel } from "@/presentation/features/dashboard/host/mappers/spaceToViewModel";

const initialFormState: NewSpaceFormData = {
  title: "",
  description: "",
  type: "storage",
  listingType: "storage",
  squareMeters: 0,
  pricePerMonth: 0,
  capacity: 1,
  climateControlled: false,
  securityCamera: false,
  privateEntrance: false,
  access247: false,
  address: "",
  city: "",
  state: "",
  country: "",
  images: [],
};

export function useHostDashboard() {
  const { spaces: rawSpaces, isLoading, create, isCreating, update, isUpdating, delete: deleteSpace, isDeleting } = useSpaces();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSpace, setNewSpace] = useState<NewSpaceFormData>(initialFormState);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const newSpaceRef = useRef(newSpace);

  // Edit state
  const [editingSpace, setEditingSpace] = useState<SpaceViewModel | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const spaces: SpaceViewModel[] = rawSpaces.map(spaceToViewModel);

  const activeSpacesCount = spaces.filter(s => s.status === "active").length;

  const updateNewSpace = useCallback((updates: Partial<NewSpaceFormData>) => {
    setNewSpace((prev) => {
      const next = { ...prev, ...updates };
      newSpaceRef.current = next;
      return next;
    });
  }, []);

  const resetForm = () => {
    setNewSpace(initialFormState);
    newSpaceRef.current = initialFormState;
  };

  const recommendedPrice = calculateRecommendedPriceForUI(newSpace.squareMeters);

  const handleAddSpace = useCallback(async () => {
    const current = newSpaceRef.current;
    try {
      const created = await create({
        title: current.title,
        description: current.description,
        type: current.type,
        listingType: current.listingType,
        squareMeters: current.squareMeters,
        pricePerMonth: current.pricePerMonth,
        capacity: current.capacity,
        amenities: {
          climateControlled: current.climateControlled,
          securityCamera: current.securityCamera,
          privateEntrance: current.privateEntrance,
          access247: current.access247,
        },
        location: {
          address: current.address,
          city: current.city,
          state: current.state,
          country: current.country,
        },
        images: current.images || [],
        category: "normal",
      });
      resetForm();
      setIsDialogOpen(false);
      if (created.status === "pending") {
        setActionNotice("Tu espacio quedó guardado. Se publica automáticamente en cuanto se apruebe tu verificación de identidad.");
      }
    } catch (error) {
      setActionError(toErrorMessage(error));
    }
  }, [create]);

  const handleEditSpace = (space: SpaceViewModel) => {
    setEditingSpace(space);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async (id: string, data: NewSpaceFormData) => {
    try {
      await update({
        id,
        input: {
          title: data.title,
          description: data.description,
          type: data.type,
          listingType: data.listingType,
          squareMeters: data.squareMeters,
          pricePerMonth: data.pricePerMonth,
          capacity: data.capacity,
          amenities: {
            climateControlled: data.climateControlled,
            securityCamera: data.securityCamera,
            privateEntrance: data.privateEntrance,
            access247: data.access247,
          },
          location: {
            address: data.address,
            city: data.city,
            state: data.state,
            country: data.country,
          },
          ...(haveImagesChanged(editingSpace?.id === id ? editingSpace.images : undefined, data.images || [])
            ? { images: data.images || [] }
            : {}),
        },
      });
      setIsEditDialogOpen(false);
      setEditingSpace(null);
    } catch (error) {
      setActionError(toErrorMessage(error));
    }
  };

  const handleUpdateStatus = async (id: string, status: SpaceStatusValue) => {
    try {
      await update({ id, input: { status } });
    } catch (error) {
      setActionError(toErrorMessage(error));
    }
  };

  const handleDeleteSpace = async (id: string) => {
    try {
      await deleteSpace(id);
    } catch (error) {
      setActionError(toErrorMessage(error));
    }
  };

  const isFormValid = Boolean(
    newSpace.title &&
    (newSpace.listingType === "lodging" || newSpace.squareMeters > 0) &&
    newSpace.pricePerMonth > 0 &&
    newSpace.address &&
    newSpace.city &&
    newSpace.country
  );

  return {
    spaces,
    activeSpacesCount,
    isLoading,
    isCreating,
    isDeleting,
    isUpdating,
    isDialogOpen,
    setIsDialogOpen,
    newSpace,
    updateNewSpace,
    handleAddSpace,
    handleDeleteSpace,
    handleUpdateStatus,
    handleEditSpace,
    handleSaveEdit,
    editingSpace,
    isEditDialogOpen,
    setIsEditDialogOpen,
    isFormValid,
    recommendedPrice,
    actionError,
    clearActionError: () => setActionError(null),
    actionNotice,
    clearActionNotice: () => setActionNotice(null),
  };
}
