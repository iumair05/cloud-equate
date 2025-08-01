
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import UploadReports from "./Upload-reports";
import LoadTemplate from "pages/load-template-page/loadTemplate";

interface FirstStepProps {
  repoLoading: boolean;
  systemInfo: string[];
  setSystemInfo: Dispatch<SetStateAction<string[]>>;
  handlePreviousStep: () => void;
  getFullConfigLoadTemp?: any;
  setHasGeneratedReport:Dispatch<SetStateAction<boolean>>;
  hasGeneratedReport:boolean;
  setShowLoadTemplate:React.Dispatch<SetStateAction<boolean>>;
}
export const FirstStep = ({
  setShowLoadTemplate,
  systemInfo,
  setSystemInfo,
  repoLoading,
  getFullConfigLoadTemp,
  setHasGeneratedReport,
  hasGeneratedReport,
}: FirstStepProps) => {
  const { id } = useParams();


  useEffect(() => {
    const storedData = localStorage.getItem('reportGenerationState');
    if (storedData) {
      const { hasGeneratedReport, cid } = JSON.parse(storedData);
      if (cid === id) {
        setHasGeneratedReport(hasGeneratedReport);
      }
      else {
        localStorage.removeItem('reportGenerationState');
        setHasGeneratedReport(false); 
      }
    }
  }, [id]);

  const handleReportGeneration = (success: boolean) => {
    const storageData = {
      hasGeneratedReport: success,
      cid: id,
    };
    localStorage.setItem('reportGenerationState', JSON.stringify(storageData));
    setHasGeneratedReport(success);
  };
  
  
  return (
    <>
      {!hasGeneratedReport ? (
        <LoadTemplate
        setShowLoadTemplate={setShowLoadTemplate}
          systemInfo={systemInfo}
          setSystemInfo={setSystemInfo}
          repoLoading={repoLoading}
         handleReportGenration={handleReportGeneration}
          getFullConfigLoadTemp={getFullConfigLoadTemp}
        />
      ) : (
        <UploadReports
        setShowLoadTemplate={setShowLoadTemplate}
          systemInfo={systemInfo}
          setSystemInfo={setSystemInfo}
          repoLoading={repoLoading}
          handleReportGenration={handleReportGeneration}
        />
      )}
    </>
  );
};
