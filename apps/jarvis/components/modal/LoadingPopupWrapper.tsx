import React, { useState } from "react";
import SuccessPopup from "./SuccessPopup";
import ErrorPopup from "./ErrorPopup";
import LoadingPopup from "./LoadingPopup";
import ConfirmActionPopup from "./ConfirmActionPopup";

interface LoadingPopupWrapperProps {
  children: React.ReactNode;
}

const LoadingPopupWrapper = ({ children }: LoadingPopupWrapperProps) => {
  return (
    <>
      {children}
      <LoadingPopup />
      <SuccessPopup />
      <ErrorPopup />
      <ConfirmActionPopup />
    </>
  );
};

export default LoadingPopupWrapper;
