/* eslint-disable no-mixed-operators */
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { toast } from "react-toastify";
import { CustomButton, DeleteModal } from "components";
import { Stepper } from "components/ui-elements/stepper";
import AdditionalInfrastructure from "./additional-infrastructure";
import {
  ApplicationServerSize,
  CloudVendor,
  InstanceTenancyAWS,
  OperatingSystem,
  OsLicenseModel,
  PaymentOptionAWS,
  PaymentOptionAzure,
  PurchaseOptionAWS,
  PurchaseOptionAzure,
  ReservationTerm,
  TierOptionsAzure,
  GcpOperatingSystem,
} from "entities/enums";
import { AzureInputModel, InstanceModel } from "entities/models";
import { CloudOptionsModel } from "entities/models/cloud-options.model";
import { AwsInputModel } from "entities/models/quotation";
import { Region } from "entities/models/report";
import {
  COPY_DB,
  ADD_SIZING_CONFIGURATION_STEP_THREE,
  ADD_SIZING_CONFIGURATION_STEP_TWO,
  CREATE_BULK_REPORT,
  DEFAULT_CONFIGURATION,
  DELETE_SID,
  DETAIL_INPUT,
  COPY_SID,
  DELETE_TIER,
  UPDATED_STEP,
  STEP4_FILTRATION,
  UPDATE_BULK_REPORT,
  DELETE_APP,
  FIX_RIGION,
  DELETE_SERVER_INSTANCE
} from "graphql/mutations";
import { useCallback, useEffect, useState } from "react";
import {
  CONTAINER_REPORT,
  GET_Conatiner_Name,
  GET_Container_SID,
  GET_FULL_CONFIG,
  GET_FULL_SERVER_CONFIG,
  GET_TIER,
  SID_VALIDATION,
} from "graphql/queries";
import { Button, Tab, Tabs } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import CloudPlatformSelection, {
  ICloudPlatFormProps,
} from "./cloud-platform-selection";
import DbServerSelection from "./db-server-selection";
import QuotationDisplay from "./quotation-display";
import ServerInstances from "./server-instance";
import {
  APPLICATION_INSTANCE_RECOMENDATION,
  GET_REPORT_CONFIGURATIONS,
  INSTANCE,
} from "graphql/queries";
import { StorageHelper, ToasterHelper, UserHelper } from "utils";
import React from "react";
import { Yup, useFormWithYup } from "hooks";
import { LinuxTypeModel } from "entities/enums/gcp-os-license-model.enum";
import { CommitmentUsage } from "entities/enums/commitment-usage.enum";
import { useLocation } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import { DELETE_DBSERVER_INSTANCE } from "graphql/mutations";
import {
  faPlus,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import MultipleApplicationServer from "components/ui-elements/sizing-report-upload/multiple-application-server";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Form, Modal } from "react-bootstrap";
import { CustomInput } from "components/ui-elements";

import ManualAddSID from "components/modal/manual-Input/manual-add-sid";
import Sidebar from "components/layouts/main-layout/SideBar";
import {
  IDBServerDelete,
  IDBServer,
  IgcpServer,
  IDBServerChang,
  IDBCopyApp,
  Option,
  IDBCopy,
  IDBCopySid,
  IDBDeleteCopy,
  IDBDeleteApp,
  IAppServer,
  IAppgcpServer,
  AppReportErrors,
} from "entities/models/edit-report.model";

import { FirstStep } from "./first-step";

const EditReportPage = () => {
  const { t } = useTranslation();
  const location = useLocation();

  var isCompleted = location?.state?.isCompleted;
  const { ReportContainerData } = location?.state;
  // GET ID REPORT ID FROM THE PARAMS
  const { id } = useParams();

  const [isComplete, setisCompleted] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  // STATE FOR SID
  const [reportDetails, setReportDetails] = useState<any>(null);
  // GET REGIONS DATA FROM LOCAL STORAGE
  const reportsData = UserHelper.getRegions();
  // CLOUD VENDOR STATES
  const [options, setOptions] = useState<CloudOptionsModel>({
    includeHA: true,
    includeDR: true,
    cleanup: true,
    shadowInstance: true,
  });

  // STATE FOR STEP 1
  const [systemInfo, setSystemInfo] = useState<string[]>([]);
  const [hasGeneratedReport, setHasGeneratedReport] = useState<boolean>(false);
  const [showLoadTemplate, setShowLoadTemplate] = useState<boolean>(false);

  const [cloudVendor, setCloudVendor] = useState<CloudVendor | null>(
    CloudVendor.GCP
  );
  const [getCloudVendor, setCloudVendorSave] = useState<CloudVendor | null>(
    null
  );
  const [primaryRegion, setPrimaryRegion] = useState<Region | null>(null);
  const [backupRegion, setBackupRegion] = useState<Region | null>(null);
  const [dialog, setDialog] = useState<boolean>(false);
  const [backdialog, setBackDialog] = useState<boolean>(false);
  const [applicationServerSize, setApplicationServerSize] = useState<
    ApplicationServerSize | undefined
  >(undefined);
  const [region, setRegion] = useState<[] | null>([]);
  const [fetchedRecommendations, setFetchedRecommendations] = useState<
    string[]
  >([]);
  const [recoveryRegion, setRecoveryRegion] = useState([]);
  const [RepoName, setRepoName] = useState("");
  const [OSSystem, setOSSystem] = useState<Option | string>("");
  const [dbOSSystem, setDBOSSystem] = useState<Option | string>(
    "SUSE Linux Enterprise Server"
  );
  const [manualNeedRecommendation, setManualNeedRecommendation] =
    useState(false);
  const [inclLincense, setInclLincense] = useState(true);
  const [inclappLincense, setInclAppLincense] = useState(true);

  // const [systemInfoTiers, setSystemInfoTiers] = useState<{ id: number; tierName: string }[]>([]);

  const [systemInfoTiers, setSystemInfoTiers] = useState<any>([]);

  const { data: reportData, refetch: refetchReport } = useQuery(
    GET_FULL_SERVER_CONFIG,
    {
      variables: {
        cid: id,
      },
      fetchPolicy: "no-cache",
    }
  );

  console.log("reportData in edit report-v2--", reportData);

  useEffect(() => {
    if (reportData) {
      setSystemInfoTiers(
        reportData.fullServersConfig.containerConfig.selectedTiers
      );
      // console.log("Selected Tiers Array---", systemInfoTiers);
    }
  }, [reportData]);

  const [detailConfig, setDetailConfig] = useState([]);

  const [detailReportId, setDetailReportId] = useState([]);
  const [detailConfigs, setDetailConfigs] = useState();
  const [copySID, setCopySID] = useState({ tiername: "", sid: "" });
  const [copysSID, setCopysSID] = useState({ tiername: "", sid: "", id: "" });
  // Primary server selection states
  const [primaryDBServerInstance, setPrimaryDBServerInstance] =
    useState<InstanceModel | null>(null);
  const [backupDBServerInstance, setBackupDBServerInstance] =
    useState<InstanceModel | null>(null);

  const [
    showAdditionalButtonsapplication,
    setShowAdditionalButtonsApplication,
  ] = useState(false);
  const [storgaeWarning, setStorageWarning] = useState(false);
  const [recommendationId, setRecommendationId] = useState("");
  const [allowcopysid, setAllowCopySID] = useState(false);

  const [error, setError] = useState("");
  const [addbulk, setAddBulk] = useState(false);
  const [updateBulk, setUpdateBulk] = useState(false);
  const [counterror, setCountError] = useState("");
  const [allowgetConfiguration, setAllowgetConfiguration] = useState(false);
  const sizingReportIdsArray =
    ReportContainerData?.map((report: any) => report.id) || [];
  const firstSizingReportId = sizingReportIdsArray[0];
  const [firstSizingRpeort, setFirstSizingReport] =
    useState(firstSizingReportId);
  const [dbHaCount, setdbHaCount] = useState<number>(1);
  const [errorShown, setErrorShown] = useState(false);
  const [errorShowns, setErrorShowns] = useState(false);
  const [cardLoadingStates, setCardLoadingStates] = useState<
    Record<number, boolean>
  >({});
  const [landscape, setLandScape] = useState(false);
  const [showManualInputModal, setShowManualInputModal] = useState(false);
  const [detailInput, setDetailInput] = useState<string[]>([]);
  const [containerConfig, setContainerConfig] = useState(null);
  const [containerData, setContainerData] = useState(null);
  const [containerConfigVal, setContainerConfigVal] = useState(false);
  const [containerallow, setContainerAllow] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("Repository");
  const [commitmentUsage, setcommitmentUsage] = useState<string | null>(null);
  const [purchaseOptions, setPurchaseOption] = useState<string | null>(null);
  const [paymentOption, setPaymentOption] = useState(null);
  const [reservationTerm, setReservationTerm] = useState(null);
  const [gcppaymentOption, setGCPPaymentOption] = useState<string | null>(
    "ALL_UPFRONT"
  );
  const [azurepurchaseOption, setAzurePurchaseOption] = useState<string | null>(
    null
  );
  const [azureTier, setAzureTier] = useState<string | null>(null);
  const [isQueryTriggered, setIsQueryTriggered] = useState(false);
  const [azurePayementOption, setAzurePayementOption] = useState<string | null>(
    null
  );
  const [detailValue, setDetailValue] = useState(null);
  const [filtervalue, setFiltervalue] = useState(false);
  const [loadingFilter, setLoadingFilter] = useState(false);

  const [activeInnerTab, setActiveInnerTab] = useState({ id: "", label: "" });

  const [allowActive, setAllowActive] = useState(false);
  const [allowPrimary, setAllowPrimary] = useState(false);
  const [step3loader, setStep3Loader] = useState(false);
  const [Loadingapp, setLoadingApp] = useState("");

  useEffect(() => {
    if (allowActive === true) {
      if (detailConfig && detailConfig?.length > 0) {
        setActiveTab((detailConfig as any[])[0]?.tierName || "Repository");

        if (detailConfig?.length > 0) {
          const firstServer = (detailConfig as any[])[0]?.serversLabels?.[0];
          if (firstServer) {
            setActiveInnerTab(firstServer);
          }
        }

        // if (
        //   (detailConfig as any[])[0]?.serversLabels &&
        //   (detailConfig as any[])[0]?.serversLabels?.length > 0
        // ) {
        //   setActiveInnerTab((detailConfig as any[])[0]?.serversLabels?.[0]);
        // }
      }
    }

    setAllowActive(false);
  }, [detailConfig]);

  useEffect(() => {
    // Update activeInnerTab when activeTab changes
    const firstSizingReportSid = (detailConfig as any[])?.find(
      (gcpserver: any) => gcpserver?.tierName === activeTab
    )?.serversLabels?.[0];

    setActiveInnerTab(firstSizingReportSid);
  }, [activeTab]);

  const toggleOptionsapplication = () => {
    setShowAdditionalButtonsApplication(!showAdditionalButtonsapplication);
  };
  const [dbServers, setDBServers] = useState<IDBServer[]>([]);
  const [gcpserver, setgcpServer] = useState<IgcpServer[]>([]);
  const [hasAppServerConfigurations, setHasAppServerConfigurations] =
    useState(false);
  const [showReportNamemodal, setShowReportNamemodal] =
    useState<boolean>(false);
  const [reportName, setReportName] = useState<any>("");
  const [idFromMutation, setIdFromMutation] = useState(null);

  const [UpdatedStep, { loading: updatedStep }] = useMutation(UPDATED_STEP, {
    onError: async (error) => {
      console.log(error);
    },
  });

  const [addSizingReportClone, { loading: cloneReportLoading }] = useMutation(
    COPY_DB,
    {
      onCompleted: async (data) => {
        const clonedReportId = data.copySizingReport.id;
        setReportName(null);
        setShowReportNamemodal(false);
        {
          cloudVendor === "GCP"
            ? setgcpServer((prev) => {
                const lastDbServerInstance = prev[prev?.length - 1];
                const newUniqueId = lastDbServerInstance.id + 1;
                const newdDBServerInstances = [
                  ...prev,
                  {
                    id: newUniqueId,
                    sizingReport: clonedReportId,
                    primaryDBServerInstance:
                      lastDbServerInstance?.primaryDBServerInstance,
                    gcpserverInstance: {
                      ...lastDbServerInstance.gcpserverInstance,
                    },
                  },
                ];
                return newdDBServerInstances;
              })
            : setDBServers((prev) => {
                const lastDbServerInstance = prev[prev?.length - 1];
                const newUniqueId = lastDbServerInstance.id + 1;
                const newdDBServerInstances = [
                  ...prev,
                  {
                    id: newUniqueId,
                    sizingReport: clonedReportId,
                    primaryDBServerInstance:
                      lastDbServerInstance.primaryDBServerInstance,
                    dbserverInstance: {
                      ...lastDbServerInstance.dbserverInstance,
                    },
                  },
                ];
                return newdDBServerInstances;
              });
        }
        // Navigate to report pag
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const [addStep4, { loading: filterLoading }] = useMutation(STEP4_FILTRATION, {
    onCompleted: async (data) => {
      const {
        step,
        appOperatingSystem,
        dbOperatingSystem,
        ...newContainerConfig
      } = data?.addStepFourFilters?.containerConfig;
      const updatedInput = {
        ...data?.addStepFourFilters,
        containerConfig: newContainerConfig,
      };
      setDetailValue(updatedInput);
      setFiltervalue(true);
      setLoadingFilter(false);
    },
    onError: async (error: any) => {
      console.log(error);
      setLoadingFilter(false);
    },
  });

  const handlePriceFiltration = () => {
    if (cloudVendor === "AWS") {
      setLoadingFilter(true);
      addStep4({
        variables: {
          filtersSettings: {
            containerId: id,
            awsConfiguration: {
              paymentOption:
                purchaseOptions === "ON_DEMAND" ? null : paymentOption,
              purchaseOption: purchaseOptions,
              reservationTerm:
                purchaseOptions === "ON_DEMAND"
                  ? null
                  : Number(reservationTerm),
              tenancy: "Shared",
            },
          },
        },
      });
    }
    if (cloudVendor === "GCP") {
      setLoadingFilter(true);
      addStep4({
        variables: {
          filtersSettings: {
            containerId: id,
            gcpConfiguration: {
              committedUsage: Number(commitmentUsage),
              paymentOption: gcppaymentOption,
            },
          },
        },
      });
    }
    if (cloudVendor === "AZURE") {
      setLoadingFilter(true);
      addStep4({
        variables: {
          filtersSettings: {
            containerId: id,
            azureConfiguration: {
              tier: azureTier,
              purchaseOption: azurepurchaseOption,
              paymentOption:
                azurepurchaseOption === "PAY_AS_YOU_GO"
                  ? null
                  : azurePayementOption,
            },
          },
        },
      });
    }
  };

  const [deleteDbServerInstance] = useMutation(DELETE_DBSERVER_INSTANCE, {
    onCompleted: async ({ delete: { success } }) => {
      ToasterHelper.success(t("pages.reports.pricingReport.message.reportdel"));
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const [deleteSIDInstance, { loading: delLoading }] = useMutation(DELETE_SID, {
    onCompleted: async ({ deleteSystemLabel: { success } }) => {},
    onError: async (error) => {
      console.log(error);
    },
  });
  const [deleteAppInstance, { loading: delLoadings }] = useMutation(
    DELETE_APP,
    {
      onCompleted: async ({}) => {},
      onError: async (error) => {
        console.log(error);
      },
    }
  );
  const handleDelete = async (data: IDBServerDelete) => {
    try {
      const response = await deleteDbServerInstance({
        variables: { sizingReportId: data?.sizingReportId },
      });
      if (response?.data?.delete?.success) {
        if (cloudVendor === "GCP") {
          const updatedDBServers = gcpserver.filter(
            (server: any) => server.id !== data.id
          );
          setgcpServer(updatedDBServers);
          const updatedAppServers = appgcpServers.filter(
            (server) => server.sizingReport !== data.sizingReportId
          );
          setAppGcpServers(updatedAppServers);
        } else {
          const updatedDBServers = dbServers.filter(
            (server) => server.id !== data.id
          );
          setDBServers(updatedDBServers);
          const updatedAppServers = appServers.filter(
            (server) => server.sizingReport !== data.sizingReportId
          );
          setAppServers(updatedAppServers);
        }
      }
    } catch (error) {
      console.error("Error during deletion:", error);
    }
  };

  const handleCopyAPPServer = (data: IDBCopyApp) => {
    console.log("data", data);
    setDetailConfig((prevLandscapes: any) => {
      const newLandscapes = prevLandscapes.map((landscape: any) => {
        if (landscape?.tierName === data?.landscapeId) {
          const updatedLandscape = { ...landscape };

          let defaultStorageCode = "";
          const vendor = cloudVendor; // Make sure dbinstancedata includes vendor information
          if (vendor === "GCP") {
            defaultStorageCode = "Balanced provisioned";
          } else if (vendor === "AWS") {
            defaultStorageCode = "gp2";
          } else if (vendor === "AZURE") {
            defaultStorageCode = "P4 LRS";
          }
          if (updatedLandscape.serversLabels?.length > 0) {
            updatedLandscape.serversLabels = updatedLandscape.serversLabels.map(
              (report: any) => {
                console.log("report", report);
                if (report.label === data.label && report.serverInstances) {
                  const newServerInstances = {
                    
                        purpose: null,
                        instanceCode: null,
                        cpu: "",
                        ram: "",
                        os: "", // Default value, adjust as needed
                        licenseModel: "", // Default value, adjust as needed
                        enableDR: options?.includeDR,
                        storageType: null,
                        storageCode: null,
                        storageSpace: null,
                        storageCost: null,
                        instanceCost: null,
                        totalCost: null                   
                      
                  };
                  return {
                    ...report,
                    serverInstances: [
                      ...(report.serverInstances || []),
                      newServerInstances
                    ],
                  };
                }
                return report;
              }
            );
          }
          return updatedLandscape;
        }

        return landscape;
      });

      return newLandscapes;
    });
  };

  const [selectedInstance, setSelectedInstance] = useState<InstanceModel>();
  const [isAppServerInstance, setIsAppServerInstance] =
    useState<InstanceModel | null>(null);
  const [isSelectionValid, setIsSelectionValid] = useState(true);
  const [reportErrors, setReportErrors] = useState({});
  const [appReportErrors, setAppReportErrors] = useState({});
  const [selectedCount, setSelectedCount] = useState(1);

  const [dbHaCountErrors, setDbHaCountErrors] = useState({});
  const [appCountErrors, setAppCountErrors] = useState({});
  const [isAppServerInstanceValid, setIsAppServerInstanceValid] =
    useState(true);
  const [appServerErrors, setAppServerErrors] = useState(true);
  const [isInstanceValid, setIsInstanceValid] = useState(true);
  const [isCountValid, setIsCountValid] = useState(true);
  const [selectedAppDRCount, setSelectedAppDRCount] = useState(1);
  const [isAppCountValid, setIsAppCountValid] = useState(true);
  const [isAppCountDRValid, setIsAppCountDRValid] = useState<boolean>(true);

  const handleChangeDBServer = (data: IDBServerChang) => {
    setDetailConfig((prevLandscapes: any) => {
      return prevLandscapes.map((landscape: any) => {
        if (landscape?.tierName === data.landscapeId) {
          const updatedLandscape = { ...landscape };
          if (updatedLandscape.serversLabels?.length > 0) {
            updatedLandscape.serversLabels = updatedLandscape.serversLabels.map((serverLabel: any) => {
              if (serverLabel?.label === data?.label) {
                const updatedServerInstances = serverLabel.serverInstances.map((instance: any, index: number) => {
                  if (index === data.id) {
                    let updatedInstance = { ...instance };
                    debugger;
                    switch (data.key) {
                      case "instanceCode":
                        const isError = data.value === null;
                        setReportErrors((prevErrors: any) => ({
                          ...prevErrors,
                          [data.label]: isError,
                        }));
                        setSelectedInstance(data.value);
                        setIsSelectionValid(true);
                        updatedInstance = {
                          ...updatedInstance,
                          instanceCode: data.value?.code,
                          cpu: data.value?.vcpu?.toString(),
                          ram: data.value?.memory?.toString(),
                        };
                        break;
                      case "storageType":
                      case "storageCode":
                        const [storageType, storageCode] = data.value.split(",");
                        updatedInstance = {
                          ...updatedInstance,
                          storageType,
                          storageCode,
                        };
                        break;
                      case "storageSpace":
                        updatedInstance = {
                          ...updatedInstance,
                          storageSpace: Number(data.value),
                        };
                        break;
                      default:
                        updatedInstance = {
                          ...updatedInstance,
                          [data.key]: data.value,
                        };
                    }
  
                    return updatedInstance;
                  }
                  return instance;
                });
  
                return {
                  ...serverLabel,
                  serverInstances: updatedServerInstances,
                };
              }
              return serverLabel;
            });
          }
          return updatedLandscape;
        }
        return landscape;
      });
    });
  };

  // const handleChangeDBServer = (data: IDBServerChang) => {
  //   debugger;
  //   {
  //     setDetailConfig((prevLandscapes: any) => {
  //       const newLandscapes = prevLandscapes.map((landscape: any) => {
  //         if (landscape?.tierName === data.landscapeId) {
  //           const updatedLandscape = { ...landscape };

  //           console.log("updatedLandscape--", updatedLandscape)

  //           if (updatedLandscape.serversLabels?.length > 0) {
  //             updatedLandscape.serversLabels =
  //               updatedLandscape.serversLabels.map((report: any) => {
  //                 debugger;
  //                 if (report?.label === data?.label) {
  //                   if (
  //                     data.key === "dbHaCount" ||
  //                     data.key === "dbHaCountDR"
  //                   ) {
  //                     const trimmedValue = data.value.trim();
  //                     let numericValue = trimmedValue; // Keep as string if empty
  //                     const isValueEmpty = trimmedValue === "";
  //                     let isValueInvalid = isValueEmpty;

  //                     // Convert to a number if not empty, and validate
  //                     if (!isValueEmpty) {
  //                       numericValue = Number(trimmedValue);
  //                       isValueInvalid =
  //                         numericValue === 0 || isNaN(numericValue);
  //                     }

  //                     // Update error states
  //                     setDbHaCountErrors((prevErrors) => ({
  //                       ...prevErrors,
  //                       [data.label]: isValueInvalid,
  //                     }));

  //                     // Update the validity and selection state for the count
  //                     setSelectedCount(data.value);
  //                     setIsCountValid(!isValueInvalid);

  //                     // Ensure both dbHaCount and dbHaCountDR are updated
  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         dbHaCount: numericValue,
  //                         dbHaCountDR: numericValue,
  //                       },
  //                     };
  //                   } 
                    
  //                   // else if (data.key === "backupDBServerInstance") {
  //                   //   return {
  //                   //     ...report,
  //                   //     DbandAppsConfig: {
  //                   //       ...report.DbandAppsConfig,
  //                   //       backupDBServerInstance: data.value,
  //                   //       cpu: data?.value?.vcpu?.toString(),
  //                   //       ram: data?.value?.memory?.toString(),
  //                   //     },
  //                   //   };
  //                   // }
                    
  //                   else if (data.key === "instanceCode") {
  //                     debugger;
  //                     const isError = data.value === null;

  //                     setReportErrors((prevErrors: any) => ({
  //                       ...prevErrors,
  //                       [data.label]: isError,
  //                     }));

  //                     setSelectedInstance(data.value);
  //                     setIsSelectionValid(true);

  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         [data.key]: data?.value,
  //                         backupDBServerInstance: data.value,
  //                         cpu: data?.value?.vcpu?.toString(),
  //                         ram: data?.value?.memory?.toString(),
  //                         // storageSpace: +data?.value?.memory
  //                         //   ? +data?.value?.memory + 10
  //                         //   : 0,
  //                       },
  //                     };
  //                   } 
  //                   else if (data.key === "dbstorageCode") {
  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         storageCode: data.value,
  //                       },
  //                     };
  //                   } else if (data.key === "dbstorageSpace") {
  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         storageSpace: Number(data.value),
  //                       },
  //                     };
  //                   } else if (data.key === "dbstorageType") {
  //                     const [storageType, storageCode] = data.value.split(",");

  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         storageType: storageType,
  //                         storageCode: storageCode,
  //                       },
  //                     };
  //                   } else if (
  //                     data.key === "primaryAppServerInstance" ||
  //                     data.key === "appServerCount" ||
  //                     data.key === "backupAppServerInstance" ||
  //                     data.key === "appOperatingSystem" ||
  //                     data.key === "storageCode" ||
  //                     data.key === "storageType" ||
  //                     data.key === "storageSpace" ||
  //                     data.key === "appDRServerCount" ||
  //                     data.key === "appDROperatingSystem" ||
  //                     data.key === "storageTypeDR" ||
  //                     data.key === "storageCodeDR" ||
  //                     data.key === "storageSpaceDR"
  //                   ) {
  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         AppServerConfigurations:
  //                           report.DbandAppsConfig.AppServerConfigurations.map(
  //                             (appConfig: any, index: number) => {
  //                               if (index === data.id) {
  //                                 if (data.key === "appServerCount") {
  //                                   const trimmedValue = data.value.trim(); // Trim the value to handle any leading/trailing spaces
  //                                   const isValueEmpty = trimmedValue === "";

  //                                   let numericValue;
  //                                   let isValueInvalid = isValueEmpty; // Start with checking if the value is empty

  //                                   // Only convert to a number and check if it is zero if the value is not empty
  //                                   if (!isValueEmpty) {
  //                                     numericValue = Number(trimmedValue);
  //                                     isValueInvalid = numericValue === 0; // Update isValueInvalid based on the numeric conversion
  //                                   }
  //                                   // Update the error state based on the validity of the value
  //                                   setAppCountErrors((prevErrors) => ({
  //                                     ...prevErrors,
  //                                     [data.label]: isValueInvalid,
  //                                   }));

  //                                   return {
  //                                     ...appConfig,
  //                                     [data.key]: isValueEmpty
  //                                       ? trimmedValue
  //                                       : numericValue,
  //                                   };
  //                                 } else if (data.key === "storageType") {
  //                                   const [storageType, storageCode] =
  //                                     data.value.split(",");

  //                                   return {
  //                                     ...appConfig,
  //                                     storageType: storageType,
  //                                     storageCode: storageCode,
  //                                   };
  //                                 } else if (data.key === "storageTypeDR") {
  //                                   const [storageType, storageCode] =
  //                                     data.value.split(",");

  //                                   return {
  //                                     ...appConfig,
  //                                     storageTypeDR: storageType,
  //                                     storageCodeDR: storageCode,
  //                                   };
  //                                 } else if (data.key === "appDRServerCount") {
  //                                   const trimmedValue = data.value.trim(); // Trim the value to handle any leading/trailing spaces
  //                                   const isValueEmpty = trimmedValue === "";

  //                                   let isValueInvalid = isValueEmpty; // Start with checking if the value is empty

  //                                   if (!isValueEmpty) {
  //                                     const numericValue = Number(trimmedValue);
  //                                     if (isNaN(numericValue)) {
  //                                       isValueInvalid = true; // Mark as invalid if it's not a number
  //                                     } else {
  //                                       // Check against the primary app server count
  //                                       const primaryCount =
  //                                         appConfig?.appDRServerCount;
  //                                       isValueInvalid =
  //                                         numericValue === 0 ||
  //                                         numericValue > primaryCount;
  //                                     }
  //                                   }
  //                                   // Only convert to a number and check if it is zero if the value is not empty

  //                                   let numericValue = Number(data.value);
  //                                   const app = appConfig?.appServerCount;
  //                                   if (app < numericValue) {
  //                                     setErrorShowns(true);

  //                                     setAppCountErrors((prevErrors) => ({
  //                                       ...prevErrors,
  //                                       [data.label]: !isValueInvalid,
  //                                     }));
  //                                     setSelectedAppDRCount(data.value);
  //                                     setIsAppCountDRValid(!isValueInvalid);
  //                                     return {
  //                                       ...appConfig,
  //                                       [data.key]: Number(data.value),
  //                                     };
  //                                   } else {
  //                                     return {
  //                                       ...appConfig,
  //                                       [data.key]: Number(data.value),
  //                                     };
  //                                   }
  //                                 } else if (
  //                                   data.key === "storageSpace"
  //                                   // && data.value !== ""
  //                                 ) {
  //                                   return {
  //                                     ...appConfig,
  //                                     storageSpace: Number(data.value),
  //                                   };
  //                                 } else if (
  //                                   data.key === "storageSpaceDR"
  //                                   // && data.value !== ""
  //                                 ) {
  //                                   return {
  //                                     ...appConfig,
  //                                     storageSpaceDR: Number(data.value),
  //                                   };
  //                                 } else if (
  //                                   data.key === "primaryAppServerInstance"
  //                                 ) {
  //                                   const isErrors =
  //                                     data.value === null || data.value === "";

  //                                   // Update validity state based on the above condition

  //                                   setIsAppServerInstance(data.value);
  //                                   setIsAppServerInstanceValid(true);

  //                                   setAppReportErrors((prevErrors) => ({
  //                                     ...prevErrors,
  //                                     [`${data.label}-AppServer-${index}`]:
  //                                       isErrors,
  //                                   }));

  //                                   if (
  //                                     appConfig?.backupAppServerInstance ===
  //                                       null ||
  //                                     appConfig.backupApplicationServerCount ===
  //                                       ""
  //                                   )
  //                                     return {
  //                                       ...appConfig,
  //                                       [data.key]: data.value,

  //                                       cpu: data?.value?.vcpu?.toString(),
  //                                       ram: data?.value?.memory?.toString(),
  //                                       backupAppServerInstance: data.value,
  //                                       cpuDR: data?.value?.vcpu?.toString(),
  //                                       ramDR: data?.value?.memory?.toString(),
  //                                     };
  //                                   else {
  //                                     return {
  //                                       ...appConfig,
  //                                       [data.key]: data.value,

  //                                       cpu: data?.value?.vcpu?.toString(),
  //                                       ram: data?.value?.memory?.toString(),
  //                                     };
  //                                   }
  //                                 } else if (
  //                                   data.key === "backupAppServerInstance"
  //                                 ) {
  //                                   return {
  //                                     ...appConfig,
  //                                     backupAppServerInstance: data.value,
  //                                     cpuDR: data?.value?.vcpu?.toString(),
  //                                     ramDR: data?.value?.memory?.toString(),
  //                                   };
  //                                 } else {
  //                                   return {
  //                                     ...appConfig,
  //                                     [data.key]: data.value,
  //                                   };
  //                                 }
  //                               }
  //                               return appConfig;
  //                             }
  //                           ),
  //                       },
  //                     };
  //                   } else {
  //                     return {
  //                       ...report,
  //                       DbandAppsConfig: {
  //                         ...report.DbandAppsConfig,
  //                         [data.key]: data.value,
  //                       },
  //                     };
  //                   }
  //                 }

  //                 return report;
  //               });
  //           }

  //           return updatedLandscape;
  //         }

  //         return landscape;
  //       });

  //       return newLandscapes;
  //     });
  //   }
  // };

  // Primary server selection states
  const [primaryAppServerInstance, setPrimaryAppServerInstance] = useState<
    InstanceModel | null | undefined
  >(null);
  const [backupAppServerInstance, setBackupAppServerInstance] = useState<
    InstanceModel | null | undefined
  >(null);

  const [shouldFetchReportConfigurations, setShouldFetchReportConfigurations] =
    useState(false);
  const [serverInstance, setServerInstance] = useState<AwsInputModel>({
    osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
    //operatingSystem: OperatingSystem.LINUX,
    operatingSystem: OperatingSystem.WINDOWS,
    //operatingSystem: OperatingSystem.SUSE,
    tenancy: InstanceTenancyAWS.SHARED,
    // purchaseOption: PurchaseOptionAWS.COMPUTE_SAVINGS_PLAN,
    purchaseOption: PurchaseOptionAWS.ON_DEMAND,
    reservationTerm: ReservationTerm.ONE_YEAR,
    paymentOption: PaymentOptionAWS.ALL_UPFRONT,
  });
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);
  const [dbserverInstance, setDBServerInstance] = useState<any>({
    operatingSystem: OperatingSystem.WINDOWS,
    osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
  });
  const [gcpserverInstance, setgcpServerInstance] = useState<any>({
    operatingSystem: GcpOperatingSystem.WINDOWS_SERVER_2008,
    // operatingSystem: GcpOperatingSystem.SLES,
    osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
  });

  const [resetApplicationServer, setResetApplicationServer] =
    useState<boolean>(false);
  // APPLICATION INSTANCE API CALL
  const { data: ReportDataConfig } = useQuery(GET_Container_SID, {
    variables: { cid: id },
    fetchPolicy: "no-cache",
    skip: !primaryRegion || activeStep !== 2,
  });
  const {
    loading: repoLoading,
    data,
    refetch: refetchrepo,
  } = useQuery(CONTAINER_REPORT, {
    variables: { cid: id },
    fetchPolicy: "no-cache",
    skip: activeStep !== 0,
    onCompleted: async (data) => {
      const updatedData = data?.getContainerReports.map((report: any) => ({
        ...report,
        updated: false,
      }));
      setSystemInfo(updatedData);
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const sizingReportconfigArray =
    ReportDataConfig?.getContainerReports?.map(
      (report: any) => report.sizingReportConfigId
    ) || [];
  const firstSizingReportConfigId = sizingReportconfigArray[0];
  //Array for step 2
  const [appServers, setAppServers] = useState<IAppServer[]>([
    {
      id: 1,
      sizingReportConfigId: firstSizingReportConfigId,
      sizingReport: firstSizingReportId,
      primaryAppServerInstance: null,
      backupApplicationServerCount: 1,
      backupAppServerInstance: null,
      applicationServerCount: 1,
      applicationServerSize: undefined,
      showLoading: false,
      appserverInstance: {
        operatingSystem: OperatingSystem.WINDOWS,
        osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
      },
    },
  ]);
  useEffect(() => {
    if (hasAppServerConfigurations === true) {
    } else {
      setAppServers([
        {
          id: 1,
          sizingReportConfigId: firstSizingReportConfigId,
          sizingReport: firstSizingReportId,
          primaryAppServerInstance: null,
          backupApplicationServerCount: 1,
          backupAppServerInstance: null,
          applicationServerCount: 1,
          applicationServerSize: undefined,
          showLoading: false,
          appserverInstance: {
            operatingSystem: OperatingSystem.WINDOWS,
            osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
          },
        },
      ]);
      setAppGcpServers([
        {
          id: 1,
          sizingReport: firstSizingReportId,
          sizingReportConfigId: firstSizingReportConfigId,
          primaryAppServerInstance: null,
          backupApplicationServerCount: 1,
          backupAppServerInstance: null,
          applicationServerCount: 1,
          applicationServerSize: undefined,
          showLoading: false,
          gcpappserverInstance: {
            operatingSystem: GcpOperatingSystem.WINDOWS_SERVER_2008,
            // operatingSystem: GcpOperatingSystem.SLES,
            osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
          },
        },
      ]);
    }
  }, [firstSizingReportConfigId]); // Watch for changes in resetApplicationServer and firstSizingReportConfigId

  const [appgcpServers, setAppGcpServers] = useState<IAppgcpServer[]>([
    {
      id: 1,
      sizingReport: firstSizingReportId,
      sizingReportConfigId: firstSizingReportConfigId,
      primaryAppServerInstance: null,
      backupApplicationServerCount: 1,
      backupAppServerInstance: null,
      applicationServerCount: 1,
      applicationServerSize: undefined,
      showLoading: false,
      gcpappserverInstance: {
        operatingSystem: GcpOperatingSystem.WINDOWS_SERVER_2008,
        // operatingSystem: GcpOperatingSystem.SLES,
        osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
      },
    },
  ]);

  const onAppServerCopy = () => {
    {
      cloudVendor === "GCP"
        ? setAppGcpServers((prev) => {
            const lastAppServerInstance = prev[prev?.length - 1];
            const newUniqueId = lastAppServerInstance.id + 1;
            const newAppServerInstances = [
              ...prev,
              {
                id: newUniqueId,
                sizingReport: lastAppServerInstance.sizingReport,
                sizingReportConfigId:
                  lastAppServerInstance.sizingReportConfigId,
                applicationServerSize:
                  lastAppServerInstance.applicationServerSize,
                primaryAppServerInstance:
                  lastAppServerInstance.primaryAppServerInstance,
                backupApplicationServerCount:
                  lastAppServerInstance.backupApplicationServerCount,
                backupAppServerInstance:
                  lastAppServerInstance.backupAppServerInstance,
                applicationServerCount:
                  lastAppServerInstance.applicationServerCount,
                showLoading: false,
                gcpappserverInstance: {
                  ...lastAppServerInstance.gcpappserverInstance,
                },
              },
            ];
            return newAppServerInstances;
          })
        : setAppServers((prev) => {
            const lastAppServerInstance = prev[prev?.length - 1];
            const newUniqueId = lastAppServerInstance.id + 1;
            const newAppServerInstances = [
              ...prev,
              {
                id: newUniqueId,
                sizingReport: lastAppServerInstance.sizingReport,
                sizingReportConfigId:
                  lastAppServerInstance.sizingReportConfigId,
                applicationServerSize:
                  lastAppServerInstance.applicationServerSize,
                primaryAppServerInstance:
                  lastAppServerInstance.primaryAppServerInstance,
                backupApplicationServerCount:
                  lastAppServerInstance.backupApplicationServerCount,
                backupAppServerInstance:
                  lastAppServerInstance.backupAppServerInstance,
                applicationServerCount:
                  lastAppServerInstance.applicationServerCount,
                showLoading: false,
                appserverInstance: {
                  ...lastAppServerInstance.appserverInstance,
                },
              },
            ];
            return newAppServerInstances;
          });
    }
  };
  const [configData, setConfigData] = useState(null);

  const onAppServerSIDCopy = (Id: string, configId: string) => {
    {
      cloudVendor === "GCP"
        ? setAppGcpServers((prev) => {
            const lastAppServerInstance = prev[prev?.length - 1];
            const newUniqueId = lastAppServerInstance.id + 1;
            const newAppServerInstances = [
              ...prev,
              {
                id: newUniqueId,
                sizingReport: Id,
                sizingReportConfigId: configId,
                applicationServerSize:
                  lastAppServerInstance.applicationServerSize,
                primaryAppServerInstance:
                  lastAppServerInstance.primaryAppServerInstance,
                backupApplicationServerCount:
                  lastAppServerInstance.backupApplicationServerCount,
                backupAppServerInstance:
                  lastAppServerInstance.backupAppServerInstance,
                applicationServerCount:
                  lastAppServerInstance.applicationServerCount,
                showLoading: false,
                gcpappserverInstance: {
                  ...lastAppServerInstance.gcpappserverInstance,
                },
              },
            ];
            return newAppServerInstances;
          })
        : setAppServers((prev) => {
            const lastAppServerInstance = prev[prev?.length - 1];
            const newUniqueId = lastAppServerInstance.id + 1;
            const newAppServerInstances = [
              ...prev,
              {
                id: newUniqueId,
                sizingReport: Id,
                sizingReportConfigId: configId,
                applicationServerSize:
                  lastAppServerInstance.applicationServerSize,
                primaryAppServerInstance:
                  lastAppServerInstance.primaryAppServerInstance,
                backupApplicationServerCount:
                  lastAppServerInstance.backupApplicationServerCount,
                backupAppServerInstance:
                  lastAppServerInstance.backupAppServerInstance,
                applicationServerCount:
                  lastAppServerInstance.applicationServerCount,
                showLoading: false,
                appserverInstance: {
                  ...lastAppServerInstance.appserverInstance,
                },
              },
            ];
            return newAppServerInstances;
          });
    }
  };

  useEffect(() => {
    const initialLoaders: Record<number, boolean> = {};
    appServers.forEach((server) => {
      initialLoaders[server.id] = true;
    });
    setCardLoadingStates(initialLoaders);
  }, [appServers]);

  const [serverInstanceAzure, setServerInstanceAzure] =
    useState<AzureInputModel>({
      operatingSystem: OperatingSystem.SUSE,
      tierOptions: TierOptionsAzure.BASIC,
      purchaseOption: PurchaseOptionAzure.PAY_AS_YOU_GO,
      paymentOption: PaymentOptionAzure.UPFRONT,
    });

  const [serverInstanceGcp, setServerInstanceGcp] = useState<any>({
    osType: LinuxTypeModel.LINUX_OS,

    operatingSystem: OperatingSystem.SUSE,
    osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
    committedUsage: CommitmentUsage.NONE,
    paymentOption: PaymentOptionAzure.MONTHLY,
  });

  // STATE TO SEND PAYLOAD OF REPORT
  const [payload, setPayload] = useState<any>([]);
  const [payloads, setPayloads] = useState<any>([]);

  type FormErrors = {
    applicationServerCount?: string;
    backupApplicationServerCount?: string;
  };

  // STEPS TITLES
  const steps = [
    t("pages.reports.editReport.cloudVendor"),
    t("pages.reports.editReport.dbServerSelection"),
    t("pages.reports.editReport.applicationServerSelection"),
    // t("pages.reports.instanceSelection.cloudOptions"),
  ];
  // ON CLICK NEXT FUNCTION
  const handleNext = () => {
    console.log("activeStep", activeStep + 1);
    setActiveStep(activeStep + 1);
  };

  const {
    loading: pageloading,
    data: containername,
    refetch: containRefetch,
  } = useQuery(GET_Conatiner_Name, {
    variables: { containerId: id },
    fetchPolicy: "no-cache",
  });
  // INSTANCE API CALL
  const { data: instanceData, loading: instanceLoading } = useQuery(INSTANCE, {
    variables: {
      regionId: primaryRegion?.id ? primaryRegion?.id : primaryRegion,
      vendor: cloudVendor,
    },
    skip: !primaryRegion?.id && !primaryRegion,
  });

  const {
    data: reportConfigurationsData,
    refetch,
    loading: configLoading,
  } = useQuery(GET_FULL_SERVER_CONFIG, {
    variables: {
      cid: id,
    },
    fetchPolicy: "no-cache",
    skip: configData !== null,
  });

  const getAppServerSize = (
    cardId: number | null
  ): ApplicationServerSize | undefined => {
    if (cloudVendor === "GCP") {
      const selectedCard = appgcpServers.find((server) => server.id === cardId);
      return selectedCard?.applicationServerSize;
    } else {
      const selectedCard = appServers.find((server) => server.id === cardId);
      return selectedCard?.applicationServerSize;
    }
  };
  // APPLICATION INSTANCE API CALL
  const { data: applicationInstanceData, loading: applicationLoader } =
    useQuery(APPLICATION_INSTANCE_RECOMENDATION, {
      variables: {
        input: {
          primaryRegionId: primaryRegion?.id,
          backupRegionId: backupRegion?.id,

          size: getAppServerSize(selectedCardId ?? 1),
          vendor: cloudVendor,
        },
      },
      fetchPolicy: "no-cache",

      skip:
        !primaryRegion ||
        activeStep === 1 ||
        (activeStep === 2 && cloudVendor !== "GCP"
          ? appServers.some((server) => !server.applicationServerSize)
          : appgcpServers.some((server) => !server.applicationServerSize)) ||
        (cloudVendor !== "GCP"
          ? appServers.some((server) => !server.applicationServerSize)
          : appgcpServers.some((server) => !server.applicationServerSize)) ||
        (activeStep === 2 && cloudVendor !== "GCP"
          ? !appServers[0]?.applicationServerSize
          : !appgcpServers[0]?.applicationServerSize) ||
        (cloudVendor !== "GCP"
          ? !appServers[0]?.applicationServerSize
          : !appgcpServers[0]?.applicationServerSize),
      onCompleted: () => {
        setCardLoadingStates((prev) => ({
          ...prev,
          [selectedCardId ?? 0]: false,
        }));
      },
    });

  useEffect(() => {}, [primaryRegion, backupRegion]);

  const handleCopySID = (data: IDBCopySid) => {
    setCopysSID({
      tiername: data.tiername,
      sid: data.sid,
      id: data?.id,
    });
    setShowReportNamemodal(true);
  };

  const handleAddSID = (data: IDBCopy) => {
    setCopySID({
      tiername: data.tiername,
      sid: data.sid,
    });
    setShowManualInputModal(true);
    if (data?.sid === "") {
      setShowManualInputModal(true);
    } else {
      setShowManualInputModal(true);
    }
  };

  const [deleteServerInstance] = useMutation(DELETE_SERVER_INSTANCE, {
    onCompleted: (data) => {
      if (data.deleteServerInstance) {
        ToasterHelper.success("Server instance deleted successfully");
      }
    },
    onError: (error) => {
      console.error("Error deleting server instance:", error);
      ToasterHelper.error("Failed to delete server instance");
    }
  });

  const handleDeleteAPPServer = async (data: IDBDeleteApp) => {
    debugger
    setLoadingApp(data?.id);
    try {
      if (data?.id) {
        // If we have an ID, it's an existing server instance that needs to be deleted from the backend
        const response = await deleteServerInstance({
          variables: { serverInstanceId: data.id },
        });
  
        if (response?.data?.deleteServerInstance) {
          updateStateAfterDeletion(data);
        }
      } else {
        // If there's no ID, it's a new instance that only exists in the local state
        updateStateAfterDeletion(data);
      }
    } catch (error) {
      console.error("Error during deletion:", error);
      ToasterHelper.error("Failed to delete server instance");
    } finally {
      setLoadingApp("");
    }
  };

  const updateStateAfterDeletion = (data: IDBDeleteApp) => {
    setDetailConfig((prevLandscapes: any) => {
      return prevLandscapes.map((landscape: any) => {
        if (landscape?.tierName === data?.tiername) {
          const updatedLandscape = { ...landscape };
          if (updatedLandscape.serversLabels?.length > 0) {
            updatedLandscape.serversLabels = updatedLandscape.serversLabels.map((serverLabel: any) => {
              if (serverLabel.label === data?.label) {
                return {
                  ...serverLabel,
                  serverInstances: serverLabel.serverInstances.filter((instance: any, index: number) => 
                    data.id ? instance.id !== data.id : index !== data.appindex
                  )
                };
              }
              return serverLabel;
            });
          }
          return updatedLandscape;
        }
        return landscape;
      });
    });
  };

  const handleDeleteSID = async (data: IDBDeleteCopy) => {
    try {
      const response = await deleteSIDInstance({
        variables: { labelId: data.sizingReportId },
      });
  
      if (response?.data?.deleteSystemLabel?.success === true) {
        setDetailConfig((prevLandscapes: any) => {
          return prevLandscapes.map((landscape: any) => {
            if (landscape?.tierName === data?.tiername) {
              return {
                ...landscape,
                serversLabels: landscape.serversLabels.filter(
                  (label: any) => label.id !== data.sizingReportId
                )
              };
            }
            return landscape;
          });
        });
  
        // Update active tabs after deletion
        setDetailConfig((updatedLandscapes: any) => {
          const currentTier = updatedLandscapes.find((l: any) => l.tierName === data.tiername);
          if (currentTier && currentTier.serversLabels.length > 0) {
            setActiveTab(currentTier.tierName);
            setActiveInnerTab(currentTier.serversLabels[0]);
          } else if (updatedLandscapes.length > 0) {
            const firstTierWithLabels = updatedLandscapes.find((l: any) => l.serversLabels.length > 0);
            if (firstTierWithLabels) {
              setActiveTab(firstTierWithLabels.tierName);
              setActiveInnerTab(firstTierWithLabels.serversLabels[0]);
            } else {
              setActiveTab("Repository");
              setActiveInnerTab({ id: "", label: "" });
            }
          } else {
            setActiveTab("Repository");
            setActiveInnerTab({ id: "", label: "" });
          }
          return updatedLandscapes;
        });
  
        ToasterHelper.success("System label deleted successfully");
      }
    } catch (error) {
      console.error("Error during deletion:", error);
      ToasterHelper.error("Failed to delete system label");
    } finally {
      setLoadingApp("");
    }
  };

  const [deleteTier, { loading: delTier }] = useMutation(DELETE_TIER, {
    onCompleted: async ({ deleteTier: { success } }) => {
      if (success) {
        ToasterHelper.success(t("pages.manualInput.message.success.Deleted"));
      } else {
        ToasterHelper.error("Failed to delete tier.");
      }
    },
    onError: async (error) => {
      console.error("Error during deletion:", error);
      ToasterHelper.error("Error deleting tier: " + error.message);
    },
  });

  const { data: tierData } = useQuery(GET_TIER, {
    fetchPolicy: "no-cache",
  });

  const [showDeleteTierModal, setShowDeleteTierModal] = useState(false);
  const [delTierRecord, setDelTierRecord] = useState(false);

  //Delete Tier Name
  const requestedDeleteTiername = (item: any) => {
    setDelTierRecord(item);
    setShowDeleteTierModal(true);
  };
  const handleDeleteTiername = async (data: any) => {
    try {
      const response = await deleteTier({
        variables: {
          tierId:
            tierData?.getTiers.find(
              (tier: any) => tier?.tierName === data.tiername
            )?.id || "",
          containerId: id,
        },
      });

      if (response?.data?.deleteTier?.success === true) {
        setDetailConfig((prevLandscapes: any) => {
          const newLandscapes = prevLandscapes.filter((landscape: any) => {
            return landscape?.tierName !== data?.tiername;
          });

          if (newLandscapes?.length > 0) {
            setActiveTab(newLandscapes[0]?.tierName || "Repository");
            if (
              newLandscapes[0]?.serversLabels &&
              newLandscapes[0]?.serversLabels?.length > 0
            ) {
              setActiveInnerTab(
                newLandscapes[0]?.serversLabels[0] || "Repository"
              );
            }
          } else {
            setActiveTab("Repository");
          }

          return newLandscapes;
        });
      }
    } catch (error) {
      console.error("Error during deletion:", error);
    }
  };
  const [allowPreviousStep, setAllowPreviousStep] = useState(false);
  const handlePreviousStep = async () => {
    setAllowPreviousStep(true);

    await refetch();

    setActiveStep(activeStep - 1);
  };

  const [lastUpdatedSidId, setLastUpdatedSidId] = useState(null);

  const handleSidUpdate = useCallback((id: any, newSid: any) => {
    //@ts-ignore
    setDetailConfig((currentConfig: any) => {
      const result = currentConfig.map((server: any) => {
        return {
          ...server,
          SizingReports: server?.SizingReports?.map((item: any) => {
            return item.id === id ? { ...item, sid: newSid } : item;
          }),
        };
      });
      setLastUpdatedSidId(id);

      return result;
    });
  }, []);
  useEffect(() => {
    const currentTier = detailConfig?.find(
      (tier: any) => tier?.tierName === activeTab
    );
    //@ts-ignore
    const currentSizingReports = currentTier?.SizingReports ?? [];

    if (currentSizingReports?.length > 0) {
      const activeReport = currentSizingReports.find(
        (report: any) => report.id === lastUpdatedSidId
      );

      // Only update if a matching report is found; otherwise, do not change the active tab
      if (activeReport) {
        setActiveInnerTab(activeReport);
      }
    }
  }, [detailConfig, activeTab, lastUpdatedSidId]);

  const hasErrors = (sid: any) => {
    const errorKeysForSID = Object.keys(appReportErrors).filter((key) =>
      key.startsWith(sid)
    );
    //@ts-ignore
    return errorKeysForSID.some(
      (key) =>
        //@ts-ignore
        appReportErrors[key].instanceError ||
        //@ts-ignore
        appReportErrors[key].countError ||
        //@ts-ignore
        appReportErrors[key].drCountError ||
        //@ts-ignore
        appReportErrors[key].backupInstanceError
    );
  };
  const calculateNeedsRecommendation = () => {
    return detailConfig.some(
      (tier) =>
        //@ts-ignore
        // prettier-ignore

        tier.SizingReports && tier.SizingReports.some(report => report.needRecommendation)
    );
  };

  console.log("step2 fullServerConfig data---", detailConfig);

  // FUNCTION TO SWITCH COMPONENTS TO RENDER BY STEPS IN STEPPER
  function getSectionComponent(): JSX.Element | null {
    switch (activeStep) {
      case 0:
        const cloudPlatformProps: ICloudPlatFormProps = {
          isValidRepoName,
          isValidPrimaryRegion,
          isValidBackupRegion,
          isValidAppOperatingSystem,
          activeStep,
          primaryRegion,
          setPrimaryRegion,
          backupRegion,
          setBackupRegion,
          options,
          setOptions,
          cloudVendor,
          setCloudVendor,
          region,
          setRegion,
          setRecoveryRegion,
          setPrimaryDBServerInstance,
          RepoName,
          setRepoName,
          OSSystem,
          dbOSSystem,
          inclLincense,
          setInclLincense,
          inclappLincense,
          setInclAppLincense,
          id,
          setFetchedRecommendations,
          setIsValidRepoName,
          setIsValidAppOperatingSystem,
          setIsValidBackupRegion,
          setIsValidPrimaryRegion,
          systemInfo,
          setSystemInfo,
          systemInfoTiers,
          setSystemInfoTiers,
        };
        return (
          <CloudPlatformSelection
            {...(cloudPlatformProps as ICloudPlatFormProps)}
          />
        );

      case 1:
        return (
          <div>
            <React.Fragment>
              {detailConfig && detailConfig?.length > 0 ? (
                <div
                  style={{
                    height: "auto",
                    padding: "10px",
                  }}
                >
                  <Tabs
                    activeKey={activeTab}
                    id="tabs"
                    onSelect={(key: string | null) =>
                      key !== null && setActiveTab(key)
                    }
                  >
                    {detailConfig?.map((gcpserver: any, index: number) => (
                      <Tab
                        key={index}
                        eventKey={gcpserver?.tierName}
                        //title={gcpserver?.tierName}
                        title={
                          <span
                            style={{
                              color: gcpserver?.serverInstances?.some(
                                (server: any) =>
                                  //@ts-ignore
                                  reportErrors[server.sid] ||
                                  hasErrors(server.sid) ||
                                  //@ts-ignore
                                  dbHaCountErrors[server.sid] ||
                                  //@ts-ignore
                                  appCountErrors[server.sid]
                              )
                                ? "red"
                                : "",
                            }}
                          >
                            {gcpserver?.tierName}
                          </span>
                        }
                      >
                        <div
                          className="tab-container"
                          style={{
                            backgroundColor: "white",
                            border: "1px solid #ececec",
                          }}
                        >
                          <div className="tabs-box">
                            {
                              // gcpserver.tierName === "Other Infrastructure" ? (
                              //   <AdditionalInfrastructure
                              //     primaryRegion={primaryRegion}
                              //     cloudVendor={cloudVendor}
                              //     instanceData={instanceData}
                              //     detailConfig={detailConfig}
                              //     setDetailConfig={setDetailConfig}
                              //   />

                              // ) :
                              gcpserver?.serversLabels &&
                              gcpserver.serversLabels?.length === 0 ? (
                                <>
                                  <div
                                    style={{
                                      backgroundColor: "#f6f7f8",
                                      padding: "40px",
                                      textAlign: "center",
                                    }}
                                  >
                                    <h5>
                                      {" "}
                                      {t("SizingReportUploadModal.NoSIDExist")}
                                    </h5>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "flex-end",
                                      marginTop: "10px",
                                    }}
                                  >
                                    <CustomButton
                                      variant="primary"
                                      type="button"
                                      className="button-spacing"
                                      style={{ backgroundColor: "#0d61bb" }}
                                      onClick={() =>
                                        handleAddSID({
                                          tiername: gcpserver.tierName,
                                          sid: "",
                                        })
                                      }
                                    >
                                      <FontAwesomeIcon
                                        icon={faPlus}
                                        className="icon-text"
                                      />
                                      <span className="button-text hide-text-small">
                                        {t(
                                          "pages.reports.dbServerSelection.addSid"
                                        )}
                                      </span>
                                    </CustomButton>
                                  </div>
                                </>
                              ) : (
                                <Tabs
                                  activeKey={activeInnerTab?.label}
                                  id="repoTabs"
                                  onSelect={(key: string | null) => {
                                    if (key !== null) {
                                      const selectedServer =
                                        gcpserver?.serversLabels.find(
                                          (server: any) => server?.label === key
                                        );
                                      setActiveInnerTab(
                                        selectedServer || { id: "", label: "" }
                                      );
                                    }
                                  }}
                                >
                                  {gcpserver?.serversLabels?.map(
                                    (server: any, index: number) => (
                                      <Tab
                                        key={`${server.id}-${index}`}
                                        eventKey={
                                          server?.label ||
                                          `Unnamed System-${index}`
                                        }
                                        title={
                                          <span
                                            style={{
                                              color: (reportErrors as {[key: string]: boolean})[server.sid] 
                                                ? "red"
                                                : "",
                                                borderBottom: (reportErrors as {[key: string]: boolean})[server.sid]
                                                ? "2px solid red"
                                                : "",
                                            }}
                                          >
                                            {server?.label ||
                                              `Unnamed System-${index}`}
                                          </span>
                                        }
                                      >
                                        {/* Content for the tab */}
                                        <DbServerSelection
                                          setSelectedInstance={
                                            setSelectedInstance
                                          }
                                          handlePreviousStep={
                                            handlePreviousStep
                                          }
                                          selectedInstance={selectedInstance}
                                          isAppServerInstanceValid={
                                            isAppServerInstanceValid
                                          }
                                          appReportErrors={appReportErrors}
                                          appServerErrors={appServerErrors}
                                          dbHaCountErrors={dbHaCountErrors}
                                          appCountErrors={appCountErrors}
                                          reportErrors={reportErrors}
                                          isInstanceValid={isInstanceValid}
                                          isAppCountDRValid={isAppCountDRValid}
                                          handleSaveStep={handleSaveStep}
                                          onUpdateSid={handleSidUpdate}
                                          key={server.id}
                                          server={server}
                                          fetchedRecommendations={
                                            fetchedRecommendations
                                          }
                                          setFetchedRecommendations={
                                            setFetchedRecommendations
                                          }
                                          id={server}
                                          containerId={id}
                                          tierId={copySID}
                                          setDetailConfig={setDetailConfig}
                                          detailConfigs={detailConfigs}
                                          gcpserver={server}
                                          appServerInstanceData={instanceData}
                                          handleChangeDBServer={
                                            handleChangeDBServer
                                          }
                                          handleCopyAPPServer={
                                            handleCopyAPPServer
                                          }
                                          onDBServerCopy={onDBServerCopy}
                                          handleDelete={handleDelete}
                                          instanceData={instanceData}
                                          activeInnerTab={activeInnerTab}
                                          recommendationId={recommendationId}
                                          dbHaCount={dbHaCount}
                                          setdbHaCount={setdbHaCount}
                                          sizingReportId={server?.id}
                                          cloudVendor={cloudVendor}
                                          landscapeId={gcpserver?.tierName}
                                          optionss={options}
                                          primaryRegion={primaryRegion}
                                          backupRegion={backupRegion}
                                          counterror={counterror}
                                          primaryDBServerInstance={
                                            primaryDBServerInstance
                                          }
                                          setPrimaryDBServerInstance={
                                            setPrimaryDBServerInstance
                                          }
                                          dbServer={
                                            cloudVendor === "GCP"
                                              ? gcpserver
                                              : dbServers
                                          }
                                          setBackupDBServerInstance={
                                            setBackupDBServerInstance
                                          }
                                          gcpserverInstance={gcpserverInstance}
                                          setgcpServerInstance={
                                            setgcpServerInstance
                                          }
                                          dbserverInstance={dbserverInstance}
                                          setDBServerInstance={
                                            setDBServerInstance
                                          }
                                          setReportDetails={setReportDetails}
                                          showManualInputModal={
                                            showManualInputModal
                                          }
                                          setShowReportNamemodal={
                                            setShowReportNamemodal
                                          }
                                          handleCopySID={handleCopySID}
                                          handleAddSID={handleAddSID}
                                          handleDeleteSID={handleDeleteSID}
                                          handleDeleteAPPServer={
                                            handleDeleteAPPServer
                                          }
                                          Loadingapp={Loadingapp}
                                          delLoadings={delLoadings}
                                          delLoading={delLoading}
                                          handleAddSIDStep={(id, sid) =>
                                            handleAddSIDStep(id, sid)
                                          }
                                        />
                                      </Tab>
                                    )
                                  )}
                                </Tabs>
                              )
                            }
                          </div>

                          {/* {gcpserver.tierName !== "Other Infrastructure" && (
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                marginTop: "10px",
                              }}
                            >
                              <CustomButton
                                variant="outline-danger"
                                className="button-spacing pricing-report-button"
                                type="button"
                                isLoading={delTier}
                                style={{ fontWeight: 600 }}
                                onClick={() =>
                                  requestedDeleteTiername({
                                    tiername: gcpserver.tierName,
                                  })
                                }
                              >
                                {t("pages.reports.editReport.deleteTier")}
                              </CustomButton>
                            </div>
                          )} */}
                        </div>
                      </Tab>
                    ))}
                  </Tabs>
                  <DeleteModal
                    title={t("pages.manualInput.form.tier")}
                    handleDelete={async () => {
                      await handleDeleteTiername(delTierRecord);
                      setShowDeleteTierModal(false);
                    }}
                    showModal={showDeleteTierModal}
                    closeModal={() => {
                      setShowDeleteTierModal(false);
                    }}
                    loading={delTier}
                  />
                </div>
              ) : (
                <div
                  className="border rounded-2 p-10"
                  style={{
                    textAlign: "center",
                    backgroundColor: "white",
                    padding: "40px",
                  }}
                >
                  <div style={{ backgroundColor: "#f6f7f8", padding: "40px" }}>
                    <h5>No Tier Exist</h5>
                  </div>
                </div>
              )}
            </React.Fragment>
          </div>
        );

      case 2:
        return (
          <QuotationDisplay
            sid={id}
            setFetchedRecommendations={setFetchedRecommendations}
            handlePreviousStep={handlePreviousStep}
            sidName={containername?.reportContainer?.containerName}
            step={activeStep}
            payload={payload}
            handlePriceFiltration={handlePriceFiltration}
            commitmentUsage={commitmentUsage}
            setcommitmentUsage={setcommitmentUsage}
            purchaseOptions={purchaseOptions}
            setPurchaseOption={setPurchaseOption}
            paymentOption={paymentOption}
            setPaymentOption={setPaymentOption}
            reservationTerm={reservationTerm}
            setReservationTerm={setReservationTerm}
            gcppaymentOption={gcppaymentOption}
            setGCPPaymentOption={setGCPPaymentOption}
            azurepurchaseOption={azurepurchaseOption}
            setAzurePurchaseOption={setAzurePurchaseOption}
            azureTier={azureTier}
            setAzureTier={setAzureTier}
            azurePayementOption={azurePayementOption}
            setAzurePayementOption={setAzurePayementOption}
            loadingFilter={loadingFilter}
            setLoadingFilter={setLoadingFilter}
            input={containerData}
            primaryRegion={primaryRegion}
            backupRegion={backupRegion}
            primaryDBServerInstance={primaryDBServerInstance}
            backupDBServerInstance={backupDBServerInstance}
            primaryAppServerInstance={primaryAppServerInstance}
            backupAppServerInstance={backupAppServerInstance}
            handleClose={handleClose}
            show={dialog}
            setShowReport={setDialog}
            setBackDialog={setBackDialog}
            backdialog={backdialog}
            handleReportMethod={handleReportMethod}
            setActiveStep={setActiveStep}
            activeStep={activeStep}
            cloudVendor={cloudVendor}
            serverInstance={serverInstance}
            serverInstanceAzure={serverInstanceAzure}
            serverInstanceGcp={serverInstanceGcp}
          />
        );
      default:
        return null;
    }
  }

  // RESET STATES WHEN INCLUDE DR IS FALSE
  useEffect(() => {
    if (!options.includeDR) {
      setBackupRegion(null);
      setBackupAppServerInstance(null);
      setBackupDBServerInstance(null);
    }
  }, [options]);

  // HANDLE CLOSE REPORT MODAL
  const handleClose = () => setDialog(false);

  const { data: ReportDataConfigId } = useQuery(GET_Container_SID, {
    variables: { cid: id },
    fetchPolicy: "no-cache",
    skip: !primaryRegion || activeStep !== 3,
  });
  const sizingReportIdArray =
    ReportDataConfigId?.getContainerReports?.map((report: any) => report.id) ||
    [];

  const [addBulkReport, { loading }] = useMutation(CREATE_BULK_REPORT, {
    onCompleted: async () => {
      UpdatedStep({
        variables: {
          step: 1,
          containerId: id,
        },
      });
      if (addbulk === true && updateBulk === true) {
        handleNext();
        setAddBulk(false);
        setUpdateBulk(false);
      } else if (addbulk === true && updateBulk === false) {
        handleNext();
        setAddBulk(false);
        setUpdateBulk(false);
      }
    },
    onError: async (error: any) => {
      console.log(error);
    },
  });
  const [updateBulkReport, { loading: update }] = useMutation(
    UPDATE_BULK_REPORT,
    {
      onCompleted: async () => {
        UpdatedStep({
          variables: {
            step: 1,
            containerId: id,
          },
        });
        console.log(updateBulkReport);
        if (addbulk === false && updateBulk === true) {
          handleNext();
          setAddBulk(false);
          setUpdateBulk(false);
        }
      },
      onError: async (error: any) => {
        console.log(error);
      },
    }
  );

  // STEP TWO API FUNCTION
  const [addSizingReportTwo, { loading: loadingStepTwo }] = useMutation(
    ADD_SIZING_CONFIGURATION_STEP_TWO,
    {
      onCompleted: async () => {
        handleNext();
      },
      onError: async (error: any) => {
        console.log(error);
      },
    }
  );
  useEffect(() => {
    //@ts-ignore
    setDetailConfig((prevLandscapes: any) => {
      // const otherInfrastructureExists = prevLandscapes.some(
      //   (landscape: any) => landscape.tierName === "Other Infrastructure"
      // );

      // if (!otherInfrastructureExists) {
      //   prevLandscapes.push({
      //     id: 500,
      //     tierName: "Other Infrastructure",
      //     additionalInfrastructure: [
      //       {
      //         cpu: "",
      //         serverInstance: "",
      //         storageCode: null, //"",
      //         storageSpace: null, //"",
      //         storageType: null, //"",
      //         operatingSystem: "",
      //         ram: "",
      //       },
      //     ],
      //   });
      // }

      const reportIds = prevLandscapes
        .flatMap((landscape: any) => {
          if (landscape.SizingReports && landscape.SizingReports?.length > 0) {
            return landscape.SizingReports.filter(
              (report: any) =>
                report.DbandAppsConfig?.primaryDBServerInstance === null
            ).map((report: any) => report.id);
          }
        })
        .filter(Boolean); // Filter out falsy values

      setDetailReportId(reportIds);

      const newLandscapes = prevLandscapes.map((landscapeItem: any) => {
        const getUpdateLandscape = { ...landscapeItem };

        if (
          getUpdateLandscape?.SizingReports &&
          getUpdateLandscape?.SizingReports?.length > 0
        ) {
          getUpdateLandscape.SizingReports =
            getUpdateLandscape.SizingReports.map((report: any) => {
              if (report?.DbandAppsConfig === null) {
                report.DbandAppsConfig = {
                  primaryDBServerInstance: null,
                  backupDBServerInstance: null,
                  dbHaCount: dbHaCount,
                  storageSpace: null, //1,
                  dbOperatingSystem: "SUSE",
                  storageCode: null, //"gp2",
                  storageType: null, // "size",
                  enableDR: options?.includeDR,
                  cpu: "",
                  ram: "",
                  dbHaCountDR: 1,
                  AppServerConfigurations: [
                    {
                      primaryAppServerInstance: null,
                      backupAppServerInstance: null,
                      //@ts-ignore
                      appOperatingSystem:
                        cloudVendor === "GCP"
                          ? //@ts-ignore
                            detailConfigs?.appOperatingSystem ===
                            "WINDOWS_SERVER_2008"
                            ? "Windows Server 2008" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2012"
                            ? "Windows Server 2012" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2016"
                            ? "Windows Server 2016" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2019"
                            ? "Windows Server 2019" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2022"
                            ? "Windows Server 2022" //@ts-ignore
                            : detailConfigs?.appOperatingSystem === "LINUX"
                            ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
                            : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
                            ? "Ubuntu Pro" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                            ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "SLES_12_SAP"
                            ? "SLES 12 for SAP" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "SLES_15_SAP"
                            ? "SLES 15 for SAP" //@ts-ignore
                            : detailConfigs?.appOperatingSystem
                          : //@ts-ignore
                          detailConfigs?.appOperatingSystem === "SUSE"
                          ? "SUSE Linux Enterprise Server" //@ts-ignore
                          : detailConfigs?.appOperatingSystem,

                      appServerCount: 1,
                      appDRServerCount: 1,
                      //@ts-ignore
                      appDROperatingSystem:
                        cloudVendor === "GCP"
                          ? //@ts-ignore
                            detailConfigs?.appOperatingSystem ===
                            "WINDOWS_SERVER_2008"
                            ? "Windows Server 2008" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2012"
                            ? "Windows Server 2012" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2016"
                            ? "Windows Server 2016" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2019"
                            ? "Windows Server 2019" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "WINDOWS_SERVER_2022"
                            ? "Windows Server 2022" //@ts-ignore
                            : detailConfigs?.appOperatingSystem === "LINUX"
                            ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
                            : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
                            ? "Ubuntu Pro" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                            ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "SLES_12_SAP"
                            ? "SLES 12 for SAP" //@ts-ignore
                            : detailConfigs?.appOperatingSystem ===
                              "SLES_15_SAP"
                            ? "SLES 15 for SAP" //@ts-ignore
                            : detailConfigs?.appOperatingSystem
                          : //@ts-ignore
                          detailConfigs?.appOperatingSystem === "SUSE"
                          ? "SUSE Linux Enterprise Server" //@ts-ignore
                          : detailConfigs?.appOperatingSystem,
                      storageCode: null, // "gp2",
                      storageType: null, //"size",
                      enableDR: options?.includeDR,
                      cpu: "",
                      storageSpace: null, //10,
                      ram: "",
                      storageCodeDR: null, //"gp2",
                      storageTypeDR: null, //"size",
                      cpuDR: "",
                      storageSpaceDR: null, //10,
                      ramDR: "",
                    },
                  ],
                };
              } else if (report.DbandAppsConfig !== null) {
                report.DbandAppsConfig.AppServerConfigurations = (
                  report.DbandAppsConfig.AppServerConfigurations || []
                ).map((appServerConfig: any) => {
                  return {
                    ...appServerConfig,
                    appOperatingSystem:
                      cloudVendor === "GCP"
                        ? appServerConfig?.appOperatingSystem ===
                          "WINDOWS_SERVER_2008"
                          ? "Windows Server 2008" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2012"
                          ? "Windows Server 2012" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2016"
                          ? "Windows Server 2016" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2019"
                          ? "Windows Server 2019" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2022"
                          ? "Windows Server 2022" //@ts-ignore
                          : appServerConfig?.appOperatingSystem === "LINUX"
                          ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
                          : appServerConfig?.appOperatingSystem === "UBUNTU_PRO"
                          ? "Ubuntu Pro" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                          ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "SLES_12_SAP"
                          ? "SLES 12 for SAP" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "SLES_15_SAP"
                          ? "SLES 15 for SAP" //@ts-ignore
                          : appServerConfig?.appOperatingSystem
                        : appServerConfig?.appOperatingSystem === "SUSE"
                        ? "SUSE Linux Enterprise Server" //@ts-ignore
                        : appServerConfig?.appOperatingSystem,
                    appDROperatingSystem:
                      cloudVendor === "GCP"
                        ? appServerConfig?.appOperatingSystem ===
                          "WINDOWS_SERVER_2008"
                          ? "Windows Server 2008" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2012"
                          ? "Windows Server 2012" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2016"
                          ? "Windows Server 2016" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2019"
                          ? "Windows Server 2019" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "WINDOWS_SERVER_2022"
                          ? "Windows Server 2022" //@ts-ignore
                          : appServerConfig?.appOperatingSystem === "LINUX"
                          ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
                          : appServerConfig?.appOperatingSystem === "UBUNTU_PRO"
                          ? "Ubuntu Pro" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                          ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "SLES_12_SAP"
                          ? "SLES 12 for SAP" //@ts-ignore
                          : appServerConfig?.appOperatingSystem ===
                            "SLES_15_SAP"
                          ? "SLES 15 for SAP" //@ts-ignore
                          : appServerConfig?.appOperatingSystem
                        : appServerConfig?.appOperatingSystem === "SUSE"
                        ? "SUSE Linux Enterprise Server" //@ts-ignore
                        : appServerConfig?.appOperatingSystem,
                  };
                });
              }
              return report;
            });
        }

        return getUpdateLandscape;
      });

      return newLandscapes;
    });

    setLandScape(false);
  }, [landscape === true]);

  function removeTypename(obj: any) {
    if (obj !== null && typeof obj === "object") {
      if ("__typename" in obj) {
        delete obj["__typename"];
      }
      for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
          obj[key] = removeTypename(obj[key]);
        }
      }
    }

    return obj;
  }

  useEffect(() => {
    const extractedData = detailConfig
      ?.map((element: any) => {
        return (
          element?.SizingReports &&
          element.SizingReports.map((report: any) => {
            if (!report.DbandAppsConfig) {
            } else {
              const { __typename, id, ...restReport } = report.DbandAppsConfig;

              return {
                id: report.id,
                DbandAppsConfig: {
                  ...restReport,

                  primaryDBServerInstance: report.DbandAppsConfig
                    ?.primaryDBServerInstance?.code
                    ? report.DbandAppsConfig?.primaryDBServerInstance?.code
                    : report.DbandAppsConfig?.primaryDBServerInstance || null,

                  backupDBServerInstance:
                    options?.includeDR === true &&
                    element.tierName === "Production"
                      ? report.DbandAppsConfig?.primaryDBServerInstance?.code
                        ? report.DbandAppsConfig?.primaryDBServerInstance?.code
                        : report.DbandAppsConfig?.primaryDBServerInstance
                      : null,
                  enableDR:
                    options?.includeDR === true &&
                    element.tierName === "Production"
                      ? true
                      : false,
                  AppServerConfigurations: (
                    report.DbandAppsConfig?.AppServerConfigurations || []
                  ).map((appServerConfig: any) => {
                    const { __typename, id, ...restAppServerConfig } =
                      appServerConfig;
                    return {
                      ...restAppServerConfig,
                      enableDR:
                        options?.includeDR === true &&
                        element.tierName === "Production"
                          ? true
                          : false,
                      primaryAppServerInstance: appServerConfig
                        .primaryAppServerInstance?.code
                        ? appServerConfig.primaryAppServerInstance?.code
                        : appServerConfig.primaryAppServerInstance || null,
                      backupAppServerInstance:
                        options?.includeDR === true &&
                        element.tierName === "Production"
                          ? appServerConfig.backupAppServerInstance?.code
                            ? appServerConfig.backupAppServerInstance?.code
                            : appServerConfig.backupAppServerInstance
                          : null,
                      cpuDR:
                        options?.includeDR === true &&
                        element.tierName === "Production"
                          ? appServerConfig.cpuDR?.code
                            ? appServerConfig.cpuDR?.code
                            : appServerConfig.cpuDR
                          : null,
                      ramDR:
                        options?.includeDR === true &&
                        element.tierName === "Production"
                          ? appServerConfig.ramDR?.code
                            ? appServerConfig.ramDR?.code
                            : appServerConfig.ramDR
                          : null,
                      appOperatingSystem:
                        cloudVendor === "GCP"
                          ? appServerConfig?.appOperatingSystem ===
                            "Windows Server 2008"
                            ? "WINDOWS_SERVER_2008"
                            : appServerConfig?.appOperatingSystem ===
                              "Windows Server 2012"
                            ? "WINDOWS_SERVER_2012"
                            : appServerConfig?.appOperatingSystem ===
                              "Windows Server 2016"
                            ? "WINDOWS_SERVER_2016"
                            : appServerConfig?.appOperatingSystem ===
                              "Windows Server 2019"
                            ? "WINDOWS_SERVER_2019"
                            : appServerConfig?.appOperatingSystem ===
                              "Windows Server 2022"
                            ? "WINDOWS_SERVER_2022"
                            : appServerConfig?.appOperatingSystem ===
                              "CentOS, CoreOS, Debian, Ubuntu"
                            ? "LINUX"
                            : appServerConfig?.appOperatingSystem ===
                              "Ubuntu Pro"
                            ? "UBUNTU_PRO"
                            : appServerConfig?.appOperatingSystem ===
                              "RHEL for SAP With HA & Updates Services "
                            ? "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                            : appServerConfig?.appOperatingSystem ===
                              "SLES 12 for SAP"
                            ? "SLES_12_SAP"
                            : appServerConfig?.appOperatingSystem ===
                              "SLES 15 for SAP"
                            ? "SLES_15_SAP"
                            : appServerConfig?.appOperatingSystem
                          : appServerConfig?.appOperatingSystem ===
                            "SUSE Linux Enterprise Server"
                          ? "SUSE"
                          : appServerConfig?.appOperatingSystem === ""
                          ? "Windows"
                          : appServerConfig?.appOperatingSystem === null
                          ? "Windows"
                          : appServerConfig?.appOperatingSystem,

                      appDROperatingSystem:
                        cloudVendor === "GCP"
                          ? appServerConfig?.appDROperatingSystem ===
                            "Windows Server 2008"
                            ? "WINDOWS_SERVER_2008"
                            : appServerConfig?.appDROperatingSystem ===
                              "Windows Server 2012"
                            ? "WINDOWS_SERVER_2012"
                            : appServerConfig?.appDROperatingSystem ===
                              "Windows Server 2016"
                            ? "WINDOWS_SERVER_2016"
                            : appServerConfig?.appDROperatingSystem ===
                              "Windows Server 2019"
                            ? "WINDOWS_SERVER_2019"
                            : appServerConfig?.appDROperatingSystem ===
                              "Windows Server 2022"
                            ? "WINDOWS_SERVER_2022"
                            : appServerConfig?.appDROperatingSystem ===
                              "CentOS, CoreOS, Debian, Ubuntu"
                            ? "LINUX"
                            : appServerConfig?.appDROperatingSystem ===
                              "Ubuntu Pro"
                            ? "UBUNTU_PRO"
                            : appServerConfig?.appDROperatingSystem ===
                              "RHEL for SAP With HA & Updates Services "
                            ? "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                            : appServerConfig?.appDROperatingSystem ===
                              "SLES 12 for SAP"
                            ? "SLES_12_SAP"
                            : appServerConfig?.appDROperatingSystem ===
                              "SLES 15 for SAP"
                            ? "SLES_15_SAP"
                            : appServerConfig?.appDROperatingSystem
                          : appServerConfig?.appDROperatingSystem ===
                            "SUSE Linux Enterprise Server"
                          ? "SUSE"
                          : appServerConfig?.appDROperatingSystem,
                    };
                  }),
                },
              };
            }
          })
        );
      })
      .flat()
      .filter(Boolean);

    setDetailInput(extractedData);
  }, [detailConfig]);

  const [addSizingReportOne, { loading: loadingStep2 }] = useMutation(
    DEFAULT_CONFIGURATION,
    {
      onCompleted: async (data) => {
        // const modifiedInfrastructure = {
        //   id: 500,
        //   tierName: "Other Infrastructure",
        //   otherInfrastructure:
        //     data?.addContainerConfiguration?.additionalInfrastructure?.map(
        //       (item: any) => ({
        //         ...item, // this spreads the properties of the current item into the new object
        //       })
        //     ),
        // };

        const modifiedData = [
          ...data?.addContainerConfiguration?.landscapes,
          // modifiedInfrastructure,
        ];

        // @ts-ignore
        setDetailConfig(modifiedData);

        //@ts-ignore
        const {
          landscapes,
          additionalInfrastructure,
          ...valuesWithoutLandscapes
        } = data?.addContainerConfiguration;

        setDetailConfigs(valuesWithoutLandscapes);
        setAllowActive(true);
        setLandScape(true);
        containRefetch();
        UpdatedStep({
          variables: {
            step: 2,
            containerId: id,
          },
        });
        handleNext();
      },
      onError: async (error: any) => {
        setStep3Loader(false);
        console.log(error);
      },
    }
  );
  // const { data: fullConfigurationsData } = useQuery(GET_FULL_SERVER_CONFIG, {
  //   variables: {
  //     cid: id,
  //   },

  //   fetchPolicy: "no-cache",
  //   //@ts-ignore
  //   skip: !(detailConfigs?.isLoadTemplate === true),
  // });

  const { data: reportfullConfigurations, refetch: refetchfullConfiguration } =
    useQuery(GET_FULL_SERVER_CONFIG, {
      variables: {
        cid: id,
      },
      fetchPolicy: "no-cache",
      skip: !containerConfigVal,

      onCompleted: async (data) => {
        const {
          step,
          isLoadTemplate,
          needRecommendation,
          appOperatingSystem,
          dbOperatingSystem,
          ...newContainerConfig
        } = data?.getFullConfiguration?.containerConfig;

        if (detailConfig && detailConfig?.length > 0) {
          // Clean up the detailConfig by removing __typename
          const cleanedDetailConfig = removeTypename(detailConfig);

          const otherInfrastructureTier = cleanedDetailConfig.find(
            (config: any) => config.tierName === "Other Infrastructure"
          );

          if (
            otherInfrastructureTier &&
            otherInfrastructureTier.otherInfrastructure
          ) {
            const updatedInput = {
              ...data?.getFullConfiguration,
              containerConfig: newContainerConfig,
              additionalInfrastructure:
                otherInfrastructureTier.otherInfrastructure.map(
                  (item: any) => ({
                    ...item,
                    storageSpace: Number(item.storageSpace),
                  })
                ),
            };

            setContainerConfig(updatedInput);
          } else {
            const updatedInput = {
              ...data?.getFullConfiguration,
              containerConfig: newContainerConfig,
            };

            setContainerConfig(updatedInput);
          }
        } else {
          const updatedInput = {
            ...data?.getFullConfiguration,
            containerConfig: newContainerConfig,
          };

          setContainerConfig(updatedInput);
        }

        setContainerConfigVal(false);
        setContainerAllow(true);
      },
      onError: async (error: any) => {
        console.log(error);
      },
    });

  useEffect(() => {
    const cleanedState = removeTypename(detailValue);
    if (cleanedState) {
      setContainerData(cleanedState);
      setActiveStep(3);
      setTimeout(() => {
        setStep3Loader(false);

        setDialog(true);
        {
          getSectionComponent();
        }
      }, 2000);
    }
    setFiltervalue(false);
  }, [filtervalue]);

  useEffect(() => {
    const cleanedState = removeTypename(containerConfig);
    if (cleanedState) {
      setContainerData(cleanedState);
      setActiveStep(3);
      setTimeout(() => {
        setStep3Loader(false);

        setDialog(true);
        {
          getSectionComponent();
        }
      }, 2000);
    }
    setContainerAllow(false);
  }, [containerallow]);

  // STEP THREE API FUNCTION
  const [addReportThree, { loading: loadingStepThre }] = useMutation(
    DETAIL_INPUT,
    {
      onCompleted: async (data) => {
        if (data?.addDetailConfiguration === true) {
          setContainerConfigVal(true);
          refetchfullConfiguration();
          UpdatedStep({
            variables: {
              step: 3,
              containerId: id,
            },
          });
        } else {
          setStep3Loader(false);
          ToasterHelper.error("There is somt issue while saving the data");
        }
      },
      onError: async (error: any) => {
        setStep3Loader(false);
      },
    }
  );

  // const [addSizingReportThree, { loading: loadingStepThree }] = useMutation(
  //   ADD_SIZING_CONFIGURATION_STEP_THREE,
  //   {
  //     onCompleted: async () => {
  //       handleNext();
  //     },
  //     onError: async (error: any) => {
  //       console.log(error);
  //     },
  //   }
  // );
  const { data: reportConfigurations, refetch: refetchConfiguration } =
    useQuery(GET_REPORT_CONFIGURATIONS, {
      variables: {
        id: id,
      },
      fetchPolicy: "no-cache",
      skip: !shouldFetchReportConfigurations,
      onCompleted: async () => {
        setAllowgetConfiguration(true);
      },
      onError: async (error: any) => {
        console.log(error);
      },
    });
  useEffect(() => {
    if (reportConfigurations && allowgetConfiguration === true) {
      setPayload(reportConfigurations?.getSizingReportConfiguration);
      setShouldFetchReportConfigurations(false);
      const transformedArray =
        reportConfigurations?.getSizingReportConfiguration.map((item: any) => {
          const {
            AppServerConfigurations,
            SizingReport,
            awsConfiguration,
            azureConfiguration,
            backupDBServerInstance,
            backupRegionId,
            dbOperatingSystem,
            dbOsLicenseModel,
            includeDR,
            includeHA,
            gcpConfiguration,
            primaryDBServerInstance,
            primaryRegionId,
            vendor,
            ...rest
          } = item;
          const mappedAppServerConfigurations = AppServerConfigurations.map(
            (appConfig: any) => {
              const {
                appDRServerCount,
                appOperatingSystem,
                appOsLicenseModel,
                appServerCount,
                applicationServerSize,
                backupAppServerInstance,
                id,
                primaryAppServerInstance,
              } = appConfig;

              return {
                appDRServerCount,
                appOperatingSystem,
                appOsLicenseModel,
                appServerCount,
                applicationServerSize,
                backupAppServerInstance,
                id,
                primaryAppServerInstance,
              };
            }
          );

          // Create the new item with modified fields
          const newItem = {
            AppServerConfigurations: mappedAppServerConfigurations,
            SizingReport: {
              id: SizingReport?.id,
              memoryRequirement: SizingReport?.memoryRequirement,
              memoryRequirementAfterOptimization:
                SizingReport?.memoryRequirementAfterOptimization,
              memoryRequirementForShadowInstance:
                SizingReport?.memoryRequirementForShadowInstance,
              sapsCategory: SizingReport?.sapsCategory,
              sid: SizingReport?.sid,
              sizingReportFile: SizingReport?.sizingReportFile,
            },
            aws:
              vendor !== "AWS"
                ? null
                : {
                    paymentOption: awsConfiguration?.paymentOption,
                    purchaseOption: awsConfiguration?.purchaseOption,
                    reservationTerm: awsConfiguration?.reservationTerm,
                    tenancy: awsConfiguration?.tenancy,
                  },
            azure:
              vendor === "GCP" || vendor === "AWS"
                ? null
                : {
                    paymentOption: azureConfiguration?.paymentOption,
                    purchaseOption: azureConfiguration?.purchaseOption,
                    tier: azureConfiguration?.tier,
                  },
            gcp:
              vendor !== "GCP"
                ? null
                : {
                    paymentOption: gcpConfiguration?.paymentOption,
                    committedUsage: gcpConfiguration?.committedUsage,
                  },
            backupDBServerInstance,
            backupRegionId,
            dbOperatingSystem,
            dbOsLicenseModel,
            includeDR,
            includeHA,
            primaryDBServerInstance,
            primaryRegionId,
            vendor,
          };
          return newItem;
        });
      const input = transformedArray || [];
      setDialog(true);
      setPayloads(input);
      setAllowgetConfiguration(false);
    }
  }, [reportConfigurations]);

  function validateDbandAppsConfig(DbandAppsConfig: any) {
    if (
      DbandAppsConfig &&
      DbandAppsConfig.cpu !== undefined &&
      DbandAppsConfig.cpu !== null &&
      DbandAppsConfig.cpu !== "" &&
      DbandAppsConfig.dbHaCount !== undefined &&
      DbandAppsConfig.dbHaCount !== null &&
      DbandAppsConfig.dbHaCount !== "" &&
      DbandAppsConfig.dbOperatingSystem &&
      DbandAppsConfig.primaryDBServerInstance &&
      DbandAppsConfig.storageCode !== undefined && // Checks if storageCode is defined
      DbandAppsConfig.storageSpace !== undefined && // Checks if storageSpace is defined
      DbandAppsConfig.storageType !== undefined // Checks if storageType is defined
    ) {
      if (
        DbandAppsConfig.AppServerConfigurations &&
        Array.isArray(DbandAppsConfig.AppServerConfigurations) &&
        DbandAppsConfig.AppServerConfigurations?.length > 0
      ) {
        return DbandAppsConfig.AppServerConfigurations.every((config: any) =>
          validateAppServerConfiguration(config)
        );
      } else {
        return true;
      }
    } else {
      return false;
    }
  }

  function validateAppServerConfiguration(config: any) {
    if (!config) {
      return false;
    }
    if (config.cpu === undefined || config.cpu === null || config.cpu === "") {
      return false;
    }
    if (config.enableDR === true) {
      if (!config.backupAppServerInstance) {
        return false;
      }
      if (
        config.appDRServerCount === undefined ||
        config.appServerCount === undefined
      ) {
        return false;
      }
      if (config.appDRServerCount > config.appServerCount) {
        return false;
      }
    }
    if (!config.appOperatingSystem || !config.primaryAppServerInstance) {
      return false;
    }

    return true;
  }

  const [tierErrors, setTierErrors] = useState([]);
  function validateDetailConfig(detailConfig: any) {
    let errors: any = [];
    let appReportErrors: AppReportErrors = {};

    detailConfig.forEach((tier: any) => {
      tier.SizingReports?.forEach((report: any) => {
        let missingIndices: number[] = [];
        let missingbackupIndices: number[] = [];
        let missingAppcount: number[] = [];
        let missingcount: number[] = [];
        let missingbackupcount: number[] = [];

        if (
          !report.DbandAppsConfig ||
          !report.DbandAppsConfig.primaryDBServerInstance
        ) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.dberror")
          );

          setIsInstanceValid(false);
        }
        if (
          typeof report.DbandAppsConfig.dbHaCount !== "number" ||
          report.DbandAppsConfig.dbHaCount <= 0
        ) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.counterror")
          );

          setIsCountValid(false);
        }
        report.DbandAppsConfig.AppServerConfigurations.forEach(
          (appConfig: any, appConfigIndex: any) => {
            const appServerKey = `${report.sid}-AppServer-${appConfigIndex}`;
            appReportErrors[appServerKey] = {
              instanceError: !appConfig.primaryAppServerInstance,
              backupInstanceError: false,
              countError:
                typeof appConfig.appServerCount !== "number" ||
                appConfig.appServerCount <= 0,
              drCountError: false,
            };

            if (!appConfig.primaryAppServerInstance) {
              //@ts-ignore
              appReportErrors[appServerKey].instanceError = true;

              missingIndices.push(appConfigIndex + 1);
            }
            if (appReportErrors[appServerKey].countError) {
              missingAppcount.push(appConfigIndex + 1);
            }

            //@ts-ignore
            // prettier-ignore
            if (detailConfigs?.backupRegionId !== null && detailConfigs.includeDR !== false && tier.tierName === "Production" ) {
              if (
                "backupAppServerInstance" in appConfig &&
                appConfig.backupAppServerInstance === null
              ) {
                appReportErrors[appServerKey].backupInstanceError = true;
                missingbackupIndices.push(appConfigIndex + 1);
              }

              if (
                typeof report.DbandAppsConfig.dbHaCountDR !== "number" ||
                report.DbandAppsConfig.dbHaCountDR <= 0
              ) {
                errors.push(
                  t("errorMessages.in") + " " + report.sid +" "+ t("errorMessages.drerror")
                );
              }
              const drCount = Number(appConfig.appDRServerCount);
              if (isNaN(drCount)) {
                appReportErrors[appServerKey].drCountError = true;
                missingcount.push(appConfigIndex + 1);
                setIsAppCountDRValid(false);

              } else if (drCount > appConfig.appServerCount) {
                appReportErrors[appServerKey].drCountError = true;
                missingbackupcount.push(appConfigIndex + 1);
                setIsAppCountDRValid(false);
              }
            }
          }
        );

        if (missingIndices?.length > 0) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.primaryapp") +
              " " +
              missingIndices.join(", ")
          );
        }
        if (missingbackupIndices?.length > 0) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.drapp") +
              " " +
              missingIndices.join(", ")
          );
        }
        if (missingcount?.length > 0) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.drappcount") +
              " " +
              missingIndices.join(", ")
          );
        }
        if (missingbackupcount?.length > 0) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.drcounterror") +
              " " +
              missingIndices.join(", ")
          );
        }
        if (missingAppcount?.length > 0) {
          errors.push(
            t("errorMessages.in") +
              " " +
              report.sid +
              " " +
              t("errorMessages.appCount") +
              " " +
              missingIndices.join(", ")
          );
        }
      });
    });

    // Update the component state to reflect the new errors
    setAppReportErrors(appReportErrors);
    console.log(errors);
    // Display all collected errors together using ToasterHelper or similar
    if (errors?.length > 0) {
      setTierErrors(errors);
      return false;
    } else {
      setTierErrors([]);
      return true;
    }
  }

  const [fixRegion, { loading: fixRegionLoading }] = useMutation(FIX_RIGION);

  const [isValidRepoName, setIsValidRepoName] = useState(true);
  const [isValidPrimaryRegion, setIsValidPrimaryRegion] = useState(true);
  const [isValidBackupRegion, setIsValidBackupRegion] = useState(
    options.includeDR
  );
  const [isValidAppOperatingSystem, setIsValidAppOperatingSystem] =
    useState(true);

  const validateRepoName = () => {
    if (!RepoName || RepoName.trim() === "") {
      setIsValidRepoName(false);
      return false; // Validation failed
    } else {
      setIsValidRepoName(true);
      return true; // Validation passed
    }
  };

  const validateRegions = () => {
    if (!primaryRegion) {
      setIsValidPrimaryRegion(false);
      return false; // Validation failed
    } else {
      setIsValidPrimaryRegion(true);
      if (options.includeDR && !backupRegion) {
        setIsValidBackupRegion(false);
        return false; // Validation failed
      } else {
        setIsValidBackupRegion(true);
        return true; // Validation passed
      }
    }
  };

  const validateAppOperatingSystem = () => {
    if (!OSSystem || OSSystem === "") {
      setIsValidAppOperatingSystem(false);
      return false; // Validation failed
    } else {
      setIsValidAppOperatingSystem(true);
      return true; // Validation passed
    }
  };

  const handleSaveStep = async () => {
    if (activeStep === 0) {
      const isRepoNameValid = validateRepoName();
      const areRegionsValid = validateRegions();
      // const isAppOperatingSystemValid = validateAppOperatingSystem();

      if (!isRepoNameValid || !areRegionsValid) {
        return;
      } else {
        addSizingReportOne({
          variables: {
            containerSettingsInput: {
              containerId: id,
              vendor: cloudVendor,
              includeDR: options.includeDR,
              primaryRegionId: primaryRegion?.id,
              backupRegionId: backupRegion?.id,
              containerName: RepoName,
              selectedTiers: systemInfoTiers.map(
                ({
                  __typename,
                  ...rest
                }: {
                  __typename?: string;
                  [key: string]: any;
                }) => rest
              ),
            },
          },
        });
      }
    } else if (activeStep === 1) {
      const ValidData = validateDetailConfig(detailConfig);
      if (!ValidData) {
        return;
      }

      const isValid = detailInput?.every((data: any) =>
        validateDbandAppsConfig(data.DbandAppsConfig)
      );

      if (isValid) {
        const primaryDBServerInstances = detailInput?.map((data: any) => ({
          id: data.id,
          primaryDBServerInstance:
            data?.DbandAppsConfig?.primaryDBServerInstance,
        }));
        localStorage.setItem(
          "PrimaryDBServerInstances",
          JSON.stringify(primaryDBServerInstances)
        );

        setStep3Loader(true);
        addReportThree({
          variables: {
            detailInput: detailInput,
          },
        });
      } else {
        ToasterHelper.error(
          " Please ensure that all fields are correct and Complete before proceeding."
        );
      }
    }
  };

  useEffect(() => {
    if (reportConfigurationsData) {
      const { fullServersConfig } = reportConfigurationsData;

      if (fullServersConfig) {
        setShowLoadTemplate(
          fullServersConfig?.containerConfig?.step !== null ? false : true
        );

        const primaryRegionId = reportsData?.regions?.filter(
          (items: Region) =>
            items.id ===
            Number(fullServersConfig?.containerConfig?.primaryRegionId)
        );
        const backupRegionId = reportsData?.regions?.filter(
          (items: Region) =>
            items.id ===
            Number(fullServersConfig?.containerConfig?.backupRegionId)
        );

        setPrimaryRegion(primaryRegionId && primaryRegionId[0]);
        setBackupRegion(backupRegionId && backupRegionId[0]);
        setCloudVendor(fullServersConfig?.containerConfig?.vendor);
        setCloudVendorSave(fullServersConfig?.containerConfig?.vendor);
        setRepoName(fullServersConfig?.containerConfig?.containerName);
        setOptions({
          includeHA: fullServersConfig?.containerConfig?.includeHA,
          includeDR:
            fullServersConfig?.containerConfig?.includeDR === null
              ? true
              : fullServersConfig?.containerConfig?.includeDR,
          cleanup: fullServersConfig[0]?.cleanUp,
          shadowInstance:
            fullServersConfig?.continerConfig?.shadowInstance === null
              ? true
              : fullServersConfig?.containerConfig?.shadowInstance,
        });

        const modifiedData = [
          ...fullServersConfig?.landscapes,
        ];

        //@ts-ignore
        setDetailConfig(modifiedData);

        if (
          fullServersConfig?.landscapes &&
          fullServersConfig?.landscapes?.length > 0
        ) {
          setAllowActive(true);
          setAllowPrimary(true);
          setDetailConfig((prevLandscapes: any) => {
            const newLandscapes = prevLandscapes?.map((landscape: any) => {
              const updatedLandscape = { ...landscape };
              
              if (
                updatedLandscape?.SizingReports &&
                updatedLandscape?.SizingReports?.length > 0
              ) {
                updatedLandscape.SizingReports =
                  updatedLandscape?.SizingReports?.map((report: any) => {
                    if (report?.DbandAppsConfig === null) {
                      report.DbandAppsConfig = {
                        // primaryDBServerInstance: null,
                        // backupDBServerInstance: null,
                        // dbHaCount: dbHaCount,
                        // storageSpace: null, //1,
                        // dbOperatingSystem: "SUSE",
                        // storageCode: null, //"gp2",
                        // storageType: null, //"size",
                        // enableDR: options?.includeDR,
                        // cpu: "",
                        // ram: "",
                        // dbHaCountDR: 1,
                        AppServerConfigurations: [
                          {
                            primaryAppServerInstance: null,
                            backupAppServerInstance: null,
                            //@ts-ignore
                            appOperatingSystem:
                              fullServersConfig?.containerConfig?.vendor ===
                              "GCP"
                                ? fullServersConfig?.containerConfig
                                    ?.appOperatingSystem ===
                                  "WINDOWS_SERVER_2008"
                                  ? "Windows Server 2008"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2012"
                                  ? "Windows Server 2012"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2016"
                                  ? "Windows Server 2016"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2019"
                                  ? "Windows Server 2019"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2022"
                                  ? "Windows Server 2022"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "LINUX"
                                  ? "CentOS, CoreOS, Debian, Ubuntu"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "UBUNTU_PRO"
                                  ? "Ubuntu Pro"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                                  ? "RHEL for SAP With HA & Updates Services "
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "SLES_12_SAP"
                                  ? "SLES 12 for SAP"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "SLES_15_SAP"
                                  ? "SLES 15 for SAP"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem
                                : fullServersConfig?.containerConfig
                                    ?.appOperatingSystem === "SUSE"
                                ? "SUSE Linux Enterprise Server"
                                : fullServersConfig?.containerConfig
                                    ?.appOperatingSystem,
                            appServerCount: 1,
                            appDRServerCount: 1,
                            storageCode: null, //"gp2",
                            storageType: null, //"size",
                            enableDR: options?.includeDR,
                            cpu: "",
                            storageSpace: null, // 10,
                            ram: "",
                            //@ts-ignore
                            appDROperatingSystem:
                              fullServersConfig?.containerConfig?.vendor ===
                              "GCP"
                                ? fullServersConfig?.containerConfig
                                    ?.appOperatingSystem ===
                                  "WINDOWS_SERVER_2008"
                                  ? "Windows Server 2008"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2012"
                                  ? "Windows Server 2012"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2016"
                                  ? "Windows Server 2016"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2019"
                                  ? "Windows Server 2019"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "WINDOWS_SERVER_2022"
                                  ? "Windows Server 2022"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "LINUX"
                                  ? "CentOS, CoreOS, Debian, Ubuntu"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "UBUNTU_PRO"
                                  ? "Ubuntu Pro"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem ===
                                    "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                                  ? "RHEL for SAP With HA & Updates Services "
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "SLES_12_SAP"
                                  ? "SLES 12 for SAP"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem === "SLES_15_SAP"
                                  ? "SLES 15 for SAP"
                                  : fullServersConfig?.containerConfig
                                      ?.appOperatingSystem
                                : fullServersConfig?.containerConfig
                                    ?.appOperatingSystem === "SUSE"
                                ? "SUSE Linux Enterprise Server"
                                : fullServersConfig?.containerConfig
                                    ?.appOperatingSystem,
                            storageCodeDR: null, //"gp2",
                            storageTypeDR: null, //"size",
                            cpuDR: "",
                            storageSpaceDR: null, //10,
                            ramDR: "",
                          },
                        ],
                      };
                    } else {
                      report.DbandAppsConfig = {
                        // ...report.DbandAppsConfig,
                        AppServerConfigurations:
                          report?.DbandAppsConfig?.AppServerConfigurations?.map(
                            (appConfig: any) => {
                              return {
                                ...appConfig,
                                appOperatingSystem:
                                  fullServersConfig?.containerConfig
                                    ?.vendor === "GCP"
                                    ? appConfig?.appOperatingSystem ===
                                      "WINDOWS_SERVER_2008"
                                      ? "Windows Server 2008"
                                      : appConfig?.appOperatingSystem ===
                                        "WINDOWS_SERVER_2012"
                                      ? "Windows Server 2012"
                                      : appConfig?.appOperatingSystem ===
                                        "WINDOWS_SERVER_2016"
                                      ? "Windows Server 2016"
                                      : appConfig?.appOperatingSystem ===
                                        "WINDOWS_SERVER_2019"
                                      ? "Windows Server 2019"
                                      : appConfig?.appOperatingSystem ===
                                        "WINDOWS_SERVER_2022"
                                      ? "Windows Server 2022"
                                      : appConfig?.appOperatingSystem ===
                                        "LINUX"
                                      ? "CentOS, CoreOS, Debian, Ubuntu"
                                      : appConfig?.appOperatingSystem ===
                                        "UBUNTU_PRO"
                                      ? "Ubuntu Pro"
                                      : appConfig?.appOperatingSystem ===
                                        "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                                      ? "RHEL for SAP With HA & Updates Services "
                                      : appConfig?.appOperatingSystem ===
                                        "SLES_12_SAP"
                                      ? "SLES 12 for SAP"
                                      : appConfig?.appOperatingSystem ===
                                        "SLES_15_SAP"
                                      ? "SLES 15 for SAP"
                                      : appConfig?.appOperatingSystem
                                    : appConfig?.appOperatingSystem === "SUSE"
                                    ? "SUSE Linux Enterprise Server"
                                    : appConfig?.appOperatingSystem,
                                //  ||
                                // OperatingSystem.WINDOWS
                                appDROperatingSystem:
                                  fullServersConfig?.containerConfig
                                    ?.vendor === "GCP"
                                    ? appConfig?.appDROperatingSystem ===
                                      "WINDOWS_SERVER_2008"
                                      ? "Windows Server 2008"
                                      : appConfig?.appDROperatingSystem ===
                                        "WINDOWS_SERVER_2012"
                                      ? "Windows Server 2012"
                                      : appConfig?.appDROperatingSystem ===
                                        "WINDOWS_SERVER_2016"
                                      ? "Windows Server 2016"
                                      : appConfig?.appDROperatingSystem ===
                                        "WINDOWS_SERVER_2019"
                                      ? "Windows Server 2019"
                                      : appConfig?.appDROperatingSystem ===
                                        "WINDOWS_SERVER_2022"
                                      ? "Windows Server 2022"
                                      : appConfig?.appDROperatingSystem ===
                                        "LINUX"
                                      ? "CentOS, CoreOS, Debian, Ubuntu"
                                      : appConfig?.appDROperatingSystem ===
                                        "UBUNTU_PRO"
                                      ? "Ubuntu Pro"
                                      : appConfig?.appDROperatingSystem ===
                                        "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
                                      ? "RHEL for SAP With HA & Updates Services "
                                      : appConfig?.appDROperatingSystem ===
                                        "SLES_12_SAP"
                                      ? "SLES 12 for SAP"
                                      : appConfig?.appDROperatingSystem ===
                                        "SLES_15_SAP"
                                      ? "SLES 15 for SAP"
                                      : appConfig?.appDROperatingSystem
                                    : appConfig?.appDROperatingSystem === "SUSE"
                                    ? "SUSE Linux Enterprise Server"
                                    : appConfig?.appDROperatingSystem,
                                //  ||
                                // OperatingSystem.WINDOWS
                              };
                            }
                          ),
                      };
                    }
                    return report;
                  });
              }

              return updatedLandscape;
            });

            const primaryDBServerInstances = newLandscapes
              ? newLandscapes.flatMap(
                  (landscape: any) =>
                    landscape.SizingReports &&
                    landscape.SizingReports?.length &&
                    landscape.SizingReports?.map((report: any) => ({
                      id: report.id,
                      primaryDBServerInstance:
                        report?.DbandAppsConfig?.primaryDBServerInstance || {},
                    }
                  
                  ))
                )
              : // .filter((item: any) => item.primaryDBServerInstance)
                null;

            localStorage.setItem(
              "PrimaryDBServerInstances",
              JSON.stringify(primaryDBServerInstances)
            );
            return newLandscapes;
          });
        }

        setDetailConfigs(fullServersConfig?.containerConfig);

        if (
          containername?.reportContainer?.totalAmount !== null &&
          containername?.reportContainer?.status === "Completed"
        ) {
          if (!allowPreviousStep) {
            setContainerConfigVal(true);
            refetchfullConfiguration();
          }
        } else if (
          fullServersConfig?.containerConfig?.step !== null ||
          fullServersConfig?.containerConfig?.step !== ""
        ) {
          setActiveStep(
            fullServersConfig?.containerConfig?.step === null ||
              fullServersConfig?.containerConfig?.step === ""
              ? 0
              : fullServersConfig?.containerConfig?.step - 1
          );
        } else {
          setActiveStep(
            fullServersConfig?.containerConfig?.step === null ||
              fullServersConfig?.containerConfig?.step === ""
              ? 0
              : fullServersConfig?.containerConfig?.step - 1
          );
        }
      }
    }
    if (!reportConfigurationsData) {
      refetch();
    }
  }, [reportConfigurationsData]);

  // REFETCH CONFIGURATION API ON FIRST STEP
  useEffect(() => {
    if (activeStep === 0) {
      refetch();
    }
    if (reportDetails) {
      setApplicationServerSize(reportDetails.sapsCategory);
    }
    if (isCompleted !== null) {
      setActiveStep(4);
    }
  }, []);

  // HANDLE PRIMARY_APP_SERVER_INSTANCE AND BACKUP_APP_SERVER_INSTANCE ON REFRESH< API CALL AND STEPPER CHANGE
  useEffect(() => {
    // GET DATA FROM STORAGE
    const object = StorageHelper.get("backupAppServerInstance") || [];
    const objectprimary = StorageHelper.get("primaryAppServerInstance") || [];

    const isObjectNull = object && object.every((item: any) => item === null);
    const isObject =
      objectprimary && objectprimary.every((item: any) => item === null);
    const updatedDBServers = [...appServers]; // Create a copy of dbServers
    if (!resetApplicationServer && !isObject) {
      objectprimary.forEach((storedValue: string, index: number) => {
        const matchingInstance = instanceData?.instances?.find(
          (item: { code: any }) => item.code === storedValue
        );
        if (matchingInstance) {
          updatedDBServers.forEach((appServers, dbIndex) => {
            if (appServers.id === index + 1) {
              updatedDBServers[dbIndex] = {
                ...appServers,
                primaryAppServerInstance: {
                  ...appServers.primaryAppServerInstance,
                  code: matchingInstance?.code,
                  isCertified: matchingInstance?.isCertified,
                  memory: matchingInstance?.memory,
                  vcpu: matchingInstance?.vcpu,
                },
              };
            }
          });
        }
      });

      setAppServers(updatedDBServers);
    } else if (applicationInstanceData?.appServerRecommendation?.primary) {
      setPrimaryAppServerInstance(
        applicationInstanceData?.appServerRecommendation?.primary
      );

      setDetailConfig((prevLandscapes: any) => {
        const newLandscapes = prevLandscapes.map((landscape: any) => {
          const updatedLandscape = { ...landscape };

          if (updatedLandscape.SizingReports?.length > 0) {
            updatedLandscape.SizingReports = updatedLandscape.SizingReports.map(
              (report: any) => {
                if (
                  report.DbandAppsConfig &&
                  Array.isArray(report.DbandAppsConfig.AppServerConfigurations)
                ) {
                  const updatedConfigurations =
                    report.DbandAppsConfig.AppServerConfigurations.map(
                      (config: any) => {
                        return {
                          ...config,
                          // Update specific properties here
                          primaryAppServerInstance:
                            applicationInstanceData?.appServerRecommendation
                              ?.primary, // Change this to the desired value
                          backupAppServerInstance:
                            applicationInstanceData?.appServerRecommendation
                              ?.backup, // Change this to the desired value
                          cpu: applicationInstanceData?.appServerRecommendation
                            ?.primary?.vcpu,
                          ram: applicationInstanceData?.appServerRecommendation
                            ?.primary?.memory,
                        };
                      }
                    );

                  // Create a new SizingReportConfiguration object with updated AppServerConfigurations
                  const newSizingReportConfiguration = {
                    ...report.DbandAppsConfig,
                    AppServerConfigurations: updatedConfigurations,
                  };

                  // Create a new report object with the updated SizingReportConfiguration
                  const newReport = {
                    ...report,
                    DbandAppsConfig: newSizingReportConfiguration,
                  };

                  return newReport;
                }
                return report;
              }
            );
          }

          return updatedLandscape;
        });

        return newLandscapes;
      });
      setResetApplicationServer(false);
    }
    if (!resetApplicationServer && !isObjectNull) {
      object.forEach((storedValue: string, index: number) => {
        const matchingInstance = instanceData?.instances?.find(
          (item: { code: any }) => item.code === storedValue
        );
        if (matchingInstance) {
          updatedDBServers.forEach((appServers, dbIndex) => {
            if (appServers.id === index + 1) {
              updatedDBServers[dbIndex] = {
                ...appServers,
                ...appServers.backupAppServerInstance,
              };
            }
          });
        }
      });
      setAppServers(updatedDBServers);
    } else if (applicationInstanceData?.appServerRecommendation?.backup) {
      setBackupAppServerInstance(
        applicationInstanceData?.appServerRecommendation?.backup
      );
      {
        cloudVendor === "GCP"
          ? setAppGcpServers((prevDBServers) => {
              // Find the index of the server with matching ID
              const index = prevDBServers.findIndex(
                (server) => server.id === selectedCardId
              );
              if (index !== -1) {
                return [
                  ...prevDBServers.slice(0, index),
                  {
                    ...prevDBServers[index],
                    showLoading: false,
                    backupAppServerInstance:
                      applicationInstanceData?.appServerRecommendation?.backup,
                  },
                  ...prevDBServers.slice(index + 1),
                ];
              }

              return prevDBServers;
            })
          : setAppServers((prevDBServers) => {
              // Find the index of the server with matching ID
              const index = prevDBServers.findIndex(
                (server) => server.id === selectedCardId
              );

              // If the index is found, update the specific server
              if (index !== -1) {
                return [
                  ...prevDBServers.slice(0, index),
                  {
                    ...prevDBServers[index],
                    showLoading: false,
                    backupAppServerInstance:
                      applicationInstanceData?.appServerRecommendation?.backup,
                  },
                  ...prevDBServers.slice(index + 1),
                ];
              }

              return prevDBServers;
            });
      }
      setResetApplicationServer(false);
    }
  }, [applicationInstanceData]);

  // SET STATES TO NULL ON STEP ONE AND TWO
  useEffect(() => {
    if (activeStep === 1) {
      setPrimaryDBServerInstance(null);
      setBackupDBServerInstance(null);
    }
  }, [activeStep]);

  useEffect(() => {
    if (applicationInstanceData?.appServerRecommendation?.primary) {
      setPrimaryAppServerInstance(
        applicationInstanceData?.appServerRecommendation?.primary
      );
    }
    if (applicationInstanceData?.appServerRecommendation?.backup) {
      setBackupAppServerInstance(
        applicationInstanceData?.appServerRecommendation?.backup
      );
    }
  }, [applicationServerSize]);

  useEffect(() => {
    if (!applicationServerSize) {
      setPrimaryAppServerInstance(null);
    }
  }, [applicationServerSize]);

  const handleReportMethod = () => {
    setDialog(false);
    setBackDialog(false);
    setActiveStep(3);

    setisCompleted(true);
    return (
      <ServerInstances
        serverInstance={serverInstance}
        setServerInstance={setServerInstance}
        cloudVendor={cloudVendor}
        serverInstanceAzure={serverInstanceAzure}
        setServerInstanceAzure={setServerInstanceAzure}
        serverInstanceGcp={serverInstanceGcp}
        setServerInstanceGcp={setServerInstanceGcp}
      />
    );
  };

  const schemaa = Yup.object().shape({
    reportName: Yup.string()
      .matches(
        /^[a-zA-Z0-9]+$/,
        `${t("pages.manualInput.message.validation.sidAlphanumeric")})`
      )
      .min(3, `${t("pages.reports.quotation.reportNameMinValue")}`)
      .max(3, `${t("pages.reports.quotation.reportNameMaxValue")}`)
      .required(`${t("pages.reports.quotation.reportNameRequired")}`),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors: formErrors },
  } = useFormWithYup<FormData>({
    validationSchema: schemaa,
    onSubmit: async (data: FormData) => {},
  });

  const handleReportName = (e: any) => {
    let upperCaseValue = e.target.value.toUpperCase();
    upperCaseValue = upperCaseValue.slice(0, 20);
    
    // Allow uppercase letters, numbers, and spaces
    const isValid = /^[A-Z0-9\s]*$/.test(upperCaseValue);
  
    if (!isValid) {
      setError(t("SizingReportUploadModal.duplicatemsg") as string);
    } else if (upperCaseValue.length < 3) {
      setReportName(upperCaseValue);
      setError(t("pages.manualInput.message.validation.minimumLength") as string);
    } else if (upperCaseValue.length > 20) {
      setReportName(upperCaseValue);
      setError(t("pages.manualInput.message.validation.maximumLength") as string);
    } else {
      setReportName(upperCaseValue);
      setError("");
    }
  };
  


  const handleCloseReportName = () => {
    setError("");
    setIsQueryTriggered(false);
    reset();
    setReportName(null);
    setShowReportNamemodal(false);
  };

  const handleAddSIDStep = async (id: any, sid: any) => {
    console.log("handleAddSIDStep called with id:", id, "and sid:", sid);
    
    setDetailConfig((prevLandscapes: any) => {
      const newLandscapes = prevLandscapes.map((landscape: any) => {
        if (landscape?.tierName === copySID?.tiername) {
          const updatedLandscape = { ...landscape };
  
          let defaultStorageCode = "";
          const vendor = cloudVendor;
          if (vendor === "GCP") {
            defaultStorageCode = "Balanced provisioned";
          } else if (vendor === "AWS") {
            defaultStorageCode = "gp2";
          } else if (vendor === "AZURE") {
            defaultStorageCode = "P4 LRS";
          }
  
          if (updatedLandscape.serversLabels?.length > 0) {
            updatedLandscape.serversLabels = [
              ...updatedLandscape.serversLabels,
              {
                id: id,
                label: sid,
                serverInstances: [
                  {
                    purpose: "Instance",
                    instanceCode: null,
                    cpu: "",
                    ram: "",
                    os: "", // Default value, adjust as needed
                    licenseModel: "", // Default value, adjust as needed
                    enableDR: options?.includeDR,
                    storageType: null,
                    storageCode: defaultStorageCode,
                    storageSpace: null,
                    storageCost: null,
                    instanceCost: null,
                    totalCost: null,
                  }
                ]
              }
            ];
          } else {
            updatedLandscape.serversLabels = [
              {
                id: id,
                label: sid,
                serverInstances: [
                  {
                    purpose: "Instance",
                    instanceCode: null,
                    cpu: "",
                    ram: "",
                    os: "", // Default value, adjust as needed
                    licenseModel: "", // Default value, adjust as needed
                    enableDR: options?.includeDR,
                    storageType: null,
                    storageCode: defaultStorageCode,
                    storageSpace: null,
                    storageCost: null,
                    instanceCost: null,
                    totalCost: null,
                    
                  }
                ]
              }
            ];
          }
  
          if (updatedLandscape.serversLabels?.length > 0) {
            setActiveTab(updatedLandscape.tierName);
            setActiveInnerTab(updatedLandscape.serversLabels[updatedLandscape.serversLabels.length - 1]);
          }
  
          return updatedLandscape;
        }
        return landscape;
      });
  
      return newLandscapes;
    });
  
    setShowManualInputModal(false);
  };


  //   debugger
  //   setDetailConfig((prevLandscapes: any) => {
  //     const newLandscapes = prevLandscapes.map((landscape: any) => {
  //       if (landscape?.tierName === copySID?.tiername) {
  //         const updatedLandscape = { ...landscape };
  //         if (updatedLandscape?.serversLabels?.length > 0) {
  //           const sidMatches = updatedLandscape.serversLabels.some(
  //             (report: any) => report?.sid === copySID?.sid
  //           );
  //           debugger
  //           if (sidMatches) {
  //             const newReport = {
  //               sid: sid,
  //               id: id,
  //               DbandAppsConfig: {
  //                 primaryDBServerInstance: null,
  //                 backupDBServerInstance: null,
  //                 dbHaCount: 1,
  //                 storageSpace: null, // 1,
  //                 dbOperatingSystem: "SUSE",
  //                 storageCode: null, //"gp2",
  //                 storageType: null, //"size",
  //                 enableDR: options?.includeDR,
  //                 cpu: "",
  //                 ram: "",
  //                 dbHaCountDR: 1,
  //                 AppServerConfigurations: [
  //                   {
  //                     primaryAppServerInstance: null,
  //                     backupAppServerInstance: null,
  //                     //@ts-ignore
  //                     appOperatingSystem:
  //                       cloudVendor === "GCP"
  //                         ? //@ts-ignore
  //                           detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2008"
  //                           ? "Windows Server 2008" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2012"
  //                           ? "Windows Server 2012" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2016"
  //                           ? "Windows Server 2016" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2019"
  //                           ? "Windows Server 2019" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2022"
  //                           ? "Windows Server 2022" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem === "LINUX"
  //                           ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
  //                           ? "Ubuntu Pro" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
  //                           ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "SLES_12_SAP"
  //                           ? "SLES 12 for SAP" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "SLES_15_SAP"
  //                           ? "SLES 15 for SAP" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem
  //                         : //@ts-ignore
  //                         detailConfigs?.appOperatingSystem === "SUSE"
  //                         ? "SUSE Linux Enterprise Server" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem,

  //                     appServerCount: 1,
  //                     appDRServerCount: 1,
  //                     storageCode: null, //"gp2",
  //                     storageType: null, //"size",
  //                     enableDR: options?.includeDR,
  //                     cpu: "",
  //                     storageSpace: null, // 10,
  //                     ram: "",
  //                     //@ts-ignore
  //                     appDROperatingSystem:
  //                       cloudVendor === "GCP"
  //                         ? //@ts-ignore
  //                           detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2008"
  //                           ? "Windows Server 2008" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2012"
  //                           ? "Windows Server 2012" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2016"
  //                           ? "Windows Server 2016" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2019"
  //                           ? "Windows Server 2019" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "WINDOWS_SERVER_2022"
  //                           ? "Windows Server 2022" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem === "LINUX"
  //                           ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
  //                           ? "Ubuntu Pro" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
  //                           ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "SLES_12_SAP"
  //                           ? "SLES 12 for SAP" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem ===
  //                             "SLES_15_SAP"
  //                           ? "SLES 15 for SAP" //@ts-ignore
  //                           : detailConfigs?.appOperatingSystem
  //                         : //@ts-ignore
  //                         detailConfigs?.appOperatingSystem === "SUSE"
  //                         ? "SUSE Linux Enterprise Server" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem,

  //                     storageCodeDR: null, //"gp2",
  //                     storageTypeDR: null, //"size",
  //                     cpuDR: "",
  //                     storageSpaceDR: null, // 10,
  //                     ramDR: "",
  //                   },
  //                 ],
  //               },
  //             };
  //             updatedLandscape.serversLabels = [
  //               ...updatedLandscape.serversLabels,
  //               newReport,
  //             ];
  //           }
  //         } else if (updatedLandscape.serversLabels?.length === 0) {
  //           const newReport = {
  //             sid: sid,
  //             id: id,
  //             DbandAppsConfig: {
  //               primaryDBServerInstance: null,
  //               backupDBServerInstance: null,
  //               dbHaCount: 1,
  //               storageSpace: null, //1,
  //               dbOperatingSystem: "SUSE",
  //               storageCode: null, // "gp2",
  //               storageType: null, //"size",
  //               enableDR: options?.includeDR,
  //               cpu: "",
  //               ram: "",
  //               dbHaCountDR: 1,
  //               AppServerConfigurations: [
  //                 {
  //                   primaryAppServerInstance: null,
  //                   backupAppServerInstance: null,
  //                   //@ts-ignore
  //                   appOperatingSystem:
  //                     cloudVendor === "GCP"
  //                       ? //@ts-ignore
  //                         detailConfigs?.appOperatingSystem ===
  //                         "WINDOWS_SERVER_2008"
  //                         ? "Windows Server 2008" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2012"
  //                         ? "Windows Server 2012" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2016"
  //                         ? "Windows Server 2016" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2019"
  //                         ? "Windows Server 2019" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2022"
  //                         ? "Windows Server 2022" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "LINUX"
  //                         ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
  //                         ? "Ubuntu Pro" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
  //                         ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "SLES_12_SAP"
  //                         ? "SLES 12 for SAP" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "SLES_15_SAP"
  //                         ? "SLES 15 for SAP" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem
  //                       : //@ts-ignore
  //                       detailConfigs?.appOperatingSystem === "SUSE"
  //                       ? "SUSE Linux Enterprise Server" //@ts-ignore
  //                       : detailConfigs?.appOperatingSystem,

  //                   appServerCount: 1,
  //                   appDRServerCount: 1,
  //                   storageCode: null, //"gp2",
  //                   storageType: null, // "size",
  //                   enableDR: options?.includeDR,
  //                   cpu: "",
  //                   storageSpace: null, //10,
  //                   ram: "",
  //                   //@ts-ignore
  //                   appDROperatingSystem:
  //                     cloudVendor === "GCP"
  //                       ? //@ts-ignore
  //                         detailConfigs?.appOperatingSystem ===
  //                         "WINDOWS_SERVER_2008"
  //                         ? "Windows Server 2008" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2012"
  //                         ? "Windows Server 2012" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2016"
  //                         ? "Windows Server 2016" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2019"
  //                         ? "Windows Server 2019" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "WINDOWS_SERVER_2022"
  //                         ? "Windows Server 2022" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "LINUX"
  //                         ? "CentOS, CoreOS, Debian, Ubuntu" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "UBUNTU_PRO"
  //                         ? "Ubuntu Pro" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem ===
  //                           "RHEL_SAP_WITH_HA_UPDATE_SERVICES"
  //                         ? "RHEL for SAP With HA & Updates Services " //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "SLES_12_SAP"
  //                         ? "SLES 12 for SAP" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem === "SLES_15_SAP"
  //                         ? "SLES 15 for SAP" //@ts-ignore
  //                         : detailConfigs?.appOperatingSystem
  //                       : //@ts-ignore
  //                       detailConfigs?.appOperatingSystem === "SUSE"
  //                       ? "SUSE Linux Enterprise Server" //@ts-ignore
  //                       : detailConfigs?.appOperatingSystem,

  //                   storageCodeDR: null, // "gp2",
  //                   storageTypeDR: null, // "size",
  //                   cpuDR: "",
  //                   storageSpaceDR: null, //10,
  //                   ramDR: "",
  //                 },
  //               ],
  //             },
  //           };
  //           updatedLandscape.serversLabels = [
  //             ...updatedLandscape.serversLabels,
  //             newReport,
  //           ];
  //           if (updatedLandscape?.serversLabels?.length > 0) {
  //             setActiveTab(updatedLandscape.tierName);
  //             // setActiveInnerTab(newReport);
  //           }
  //         }
  //         return updatedLandscape;
  //       }

  //       return landscape;
  //     });
  //     return newLandscapes;
  //   });
  //   setShowManualInputModal(false);
  // };

  // const [addCopySID, { loading: copysid }] = useMutation(COPY_SID, {
  //   onCompleted: async (data) => {
  //     setDetailConfig((prevLandscapes: any) => {
  //       const newLandscapes = prevLandscapes.map((landscape: any) => {
  //         if (landscape?.tierName === copysSID?.tiername) {
  //           const updatedLandscape = { ...landscape };

  //           if (updatedLandscape?.SizingReports?.length > 0) {
  //             const sidMatchess = updatedLandscape.SizingReports.findIndex(
  //               (report: any) => report?.sid === copysSID?.sid
  //             );
  //             const sidMatches = updatedLandscape.SizingReports.some(
  //               (report: any) => report?.sid === copysSID?.sid
  //             );
  //             if (sidMatches) {
  //               setFetchedRecommendations((prevList: any) => [
  //                 ...prevList,
  //                 data?.copySid?.id,
  //               ]);
  //               const newReport = {
  //                 ...updatedLandscape.SizingReports[sidMatchess],
  //                 sid: reportName,
  //                 id: data?.copySid?.id,
  //               };
  //               updatedLandscape.SizingReports = [
  //                 ...updatedLandscape.SizingReports,
  //                 newReport,
  //               ];
  //             }
  //           }

  //           return updatedLandscape;
  //         }

  //         return landscape;
  //       });

  //       return newLandscapes;
  //     });
  //     reset();
  //     setReportName(null);
  //     setShowReportNamemodal(false);
  //   },
  //   onError: async (error: any) => {
  //     console.log(error);
  //   },
  // });
  const {
    loading: errLoading,
    error: err,
    data: sidValidateData,
    refetch: refetchSID,
  } = useQuery(SID_VALIDATION, {
    variables: {
      sid: reportName,
      containerId: id,
    },
    skip:
      isQueryTriggered === false && (reportName !== null || reportName !== ""),
  });

  const [addCopySID, { loading: copysid }] = useMutation(COPY_SID, {
    onCompleted: async (data) => {
      setDetailConfig((prevLandscapes: any) => {
        const newLandscapes = prevLandscapes.map((landscape: any) => {
          if (landscape?.tierName === copysSID?.tiername) {
            const updatedLandscape = { ...landscape };
  
            if (updatedLandscape.serversLabels?.length > 0) {
              const existingLabel = updatedLandscape.serversLabels.find(
                (label: any) => label.id === copysSID?.id
              );
  
              if (existingLabel) {
                const newLabel = {
                  ...existingLabel,
                  id: data.copyServersLabel,
                  label: reportName,
                };
  
                updatedLandscape.serversLabels = [
                  ...updatedLandscape.serversLabels,
                  newLabel,
                ];
  
                setFetchedRecommendations((prevList: any) => [
                  ...prevList,
                  data.copyServersLabel,
                ]);
              }
            }
  
            return updatedLandscape;
          }
  
          return landscape;
        });
  
        return newLandscapes;
      });
      reset();
      setReportName(null);
      setShowReportNamemodal(false);
    },
    onError: async (error: any) => {
      console.log(error);
    },
  });
  
  // Usage of the mutation
  const onDBServerCopy = async () => {
    if (reportName === null || reportName === "") {
      setError(t("delete-modals.repoName") as string);
    } else {
      setAllowCopySID(true);
      const { data: refetchedData } = await refetchSID({ sid: reportName });
  
      if (refetchedData?.checkUniqueSid === true) {
        setIsQueryTriggered(false);
        addCopySID({
          variables: {
            existingLabelId: copysSID?.id,
            newLabelName: reportName,
          },
        });
        setAllowCopySID(false);
      } else {
        setAllowCopySID(false);
        setIsQueryTriggered(false);
        setError(t("SizingReportUploadModal.duplicatemsg") as string);
      }
    }
  };


  const hasValues = () => {
    //@ts-ignore
    return detailConfig?.some((item) => item?.SizingReports?.length > 0);
  };

  return (
    <div style={{ display: "flex", flexDirection: "row" }}>
      <div className="col-1">
        <Sidebar />
      </div>
      <div className="p-3 container-fluid col-11 edit-report-wrapper">
        <ManualAddSID
          title={""}
          handleDelete={() => {}}
          showModal={showManualInputModal}
          closeModal={() => {
            setShowManualInputModal(false);
          }}
          loading={false}
          tierId={copySID}
          handleAddSIDStep={(id, sid) => handleAddSIDStep(id, sid)}
          ContainerId={id}
          setManualNeedRecommendation={setManualNeedRecommendation}
        />
        <div className="report-name-modal-container">
          <Modal
            centered
            show={showReportNamemodal}
            onHide={handleCloseReportName}
            onBackdropClick={handleCloseReportName}
            backdrop={false}
          >
            <Modal.Header closeButton style={{ borderBottom: "none" }}>
              <div className="quotation-title">
                <Modal.Title>{t("pages.reports.quotation.sid")}</Modal.Title>
              </div>
            </Modal.Header>
            <Modal.Body>
              <Form noValidate onSubmit={handleSubmit}>
                {showReportNamemodal && (
                  <>
                    <CustomInput
                      controlId="reportName"
                      placeholder={`${t("pages.reports.quotation.entersid")}`}
                      formGroupClassName="mb-1"
                      type="text"
                      onChange={handleReportName}
                      name="SID"
                      isInvalid={!!error}
                      errorMessage={error}
                      value={reportName}
                    />

                    <div className="report-name-buttons">
                      <CustomButton
                        variant="outline-primary"
                        className="button-spacing"
                        type="button"
                        onClick={handleCloseReportName}
                        style={{
                          marginRight: "10px",
                        }}
                      >
                        {t("pages.reports.quotation.close")}
                      </CustomButton>

                      <CustomButton
                        isLoading={
                          cloneReportLoading ||
                          loading ||
                          copysid ||
                          errLoading ||
                          allowcopysid
                        }
                        variant="primary"
                        style={{ background: "rgb(13, 97, 187)" }}
                        type="submit"
                        disabled={!!error}
                        onClick={onDBServerCopy}
                      >
                        {" "}
                        {t("pages.reports.stepper.submit")}
                      </CustomButton>
                    </div>
                  </>
                )}
              </Form>
            </Modal.Body>
          </Modal>
        </div>
        {containername?.reportContainer?.totalAmount !== null &&
        containername?.reportContainer?.status === "Completed" &&
        dialog === false ? (
          <div className={`d-flex justify-content-center align-items-center`}>
            <Spinner
              as="span"
              animation="grow"
              size="sm"
              role="status"
              aria-hidden="true"
              variant="primary"
            />
            {t("loadTemplate.loading")}
          </div>
        ) : (
          <>
            <Stepper steps={steps} activeStep={activeStep} />

            <div style={{ paddingTop: "20px" }}>
              {getSectionComponent()}
              <>
                {activeStep === steps?.length - 2 && (
                  <>
                    {cloudVendor !== "GCP"
                      ? appServers.every(
                          (server) =>
                            server.appserverInstance &&
                            server.appserverInstance.operatingSystem &&
                            server.appserverInstance.osLicenseModel &&
                            server.primaryAppServerInstance &&
                            server.applicationServerSize
                        ) && (
                          <>
                            <div
                              className={`plus-icon-container`}
                              onClick={toggleOptionsapplication}
                            >
                              <FontAwesomeIcon
                                icon={faPlus}
                                size="2x"
                                className="plus-icon"
                                color="white"
                              />
                            </div>
                            {showAdditionalButtonsapplication && (
                              <MultipleApplicationServer
                                ContainerId={id}
                                handleCopyappServer={onAppServerCopy}
                                handleUploadServerSIDCopy={(id, configId) =>
                                  onAppServerSIDCopy(id, configId)
                                }
                                setIdFromMutation={setIdFromMutation}
                              />
                            )}
                          </>
                        )
                      : appgcpServers.every(
                          (server) =>
                            server.gcpappserverInstance &&
                            server.gcpappserverInstance.operatingSystem &&
                            server.gcpappserverInstance.osLicenseModel &&
                            server.primaryAppServerInstance &&
                            server.applicationServerSize
                        ) && (
                          <>
                            <div
                              className={`plus-icon-container`}
                              onClick={toggleOptionsapplication}
                            >
                              <FontAwesomeIcon
                                icon={faPlus}
                                size="2x"
                                className="plus-icon"
                                color="white"
                              />
                            </div>
                            {showAdditionalButtonsapplication && (
                              <MultipleApplicationServer
                                ContainerId={id}
                                handleCopyappServer={onAppServerCopy}
                                handleUploadServerSIDCopy={(id, configId) =>
                                  onAppServerSIDCopy(id, configId)
                                }
                                setIdFromMutation={setIdFromMutation}
                              />
                            )}
                          </>
                        )}
                  </>
                )}
                <div
                  className="stepper-button-container"
                  //   style={{ opacity: showLoadTemplate ? "0" : "1" }}
                >
                  {activeStep !== 0 && activeStep !== steps?.length && (
                    <Button
                      className="fw-semibold px-4 rounded-1 outline-btn pricing-report-button"
                      onClick={() => {
                        setActiveStep(activeStep - 1);
                      }}
                      style={{
                        marginTop:
                          activeStep === steps?.length - 3 ||
                          activeStep === steps?.length - 2
                            ? "10px"
                            : "0",
                        backgroundColor: "white",
                        color: "#0D61BB",
                        border: "1px solid #0D61BB",
                      }}
                    >
                      {t("pages.reports.stepper.previous")}
                    </Button>
                  )}

                  {activeStep !== steps?.length - 1 && (
                    <div
                      style={{
                        marginTop:
                          activeStep === steps?.length - 3 ||
                          activeStep === steps?.length - 2
                            ? "10px"
                            : "0",
                      }}
                    >
                      <CustomButton
                        style={{ backgroundColor: "#0D61BB" }}
                        className="fw-semibold px-4 rounded-1 pricing-report-button"
                        isLoading={
                          (loading as unknown as boolean) ||
                          loadingStepTwo ||
                          loadingStep2 ||
                          // loadingStepThree ||
                          loadingStepThre ||
                          step3loader ||
                          update
                        }
                        // disabled={activeStep === 0 && systemInfo?.length === 0}
                        variant="primary"
                        onClick={handleSaveStep}
                      >
                        {t("pages.reports.stepper.Next")}
                      </CustomButton>
                    </div>
                  )}

                  {activeStep === 2 && (
                    <div
                      style={{
                        marginTop:
                          activeStep === steps?.length - 3 ||
                          activeStep === steps?.length - 2
                            ? "10px"
                            : "0",
                      }}
                    >
                      <CustomButton
                        style={{ backgroundColor: "#0D61BB" }}
                        className="fw-semibold px-4 rounded-1 pricing-report-button"
                        isLoading={
                          (loading as unknown as boolean) ||
                          loadingStepTwo ||
                          loadingStep2 ||
                          // loadingStepThree ||
                          loadingStepThre ||
                          step3loader
                        }
                        disabled={!hasValues()}
                        variant="primary"
                        onClick={handleSaveStep}
                      >
                        {t("pages.reports.stepper.reportgeneration")}
                      </CustomButton>
                    </div>
                  )}
                </div>
              </>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default EditReportPage;
