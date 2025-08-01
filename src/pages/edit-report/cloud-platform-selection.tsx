import RegionSelect from "components/ui-elements/region-select/region-select";
import VendorSelect from "components/ui-elements/vendor-select/vendor-select";
import { CloudVendor } from "entities/enums";
import { CloudOptionsModel, InstanceModel } from "entities/models";
import { Region } from "entities/models/report";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import {
  Button,
  Col,
  Form,
  Modal,
  OverlayTrigger,
  Row,
  Tooltip,
} from "react-bootstrap";
import { UserHelper } from "utils";
import { OperatingSystem, GcpOperatingSystem } from "entities/enums";
import CustomInput from "components/ui-elements/custom-input";
import { Typeahead } from "react-bootstrap-typeahead";
import SystemInfoStep from "./system-Info-step";
import {
  CHECK_EMPTY_CONTAINER,
  CONTAINER_REPORT,
  GET_DISTANCE_QUERY,
  GET_FULL_SERVER_CONFIG,
  SELECTEDREGION,
  GET_TIER
} from "graphql/queries";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { Option } from "entities/models/edit-report.model";
import { faAngleDown, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "react-toastify";
import ButtonLoader from "components/ui-elements/loader/buttonLoader";
import {
  DELETE_CONTAINER_DATA,
  FIX_RIGION,
} from "graphql/mutations/report.mutations";
import { CustomButton } from "components/ui-elements";

export interface ICloudPlatFormProps {
  id: any;
  activeStep: number;
  primaryRegion: Region | null;
  backupRegion: Region | null;
  options: CloudOptionsModel;
  setOptions: React.Dispatch<React.SetStateAction<CloudOptionsModel>>;
  cloudVendor: CloudVendor | null;
  region: any;
  setRegion: React.Dispatch<React.SetStateAction<any>>;
  RepoName: any;
  setRepoName: React.Dispatch<React.SetStateAction<any>>;
  setRecoveryRegion: React.Dispatch<React.SetStateAction<any>>;
  setPrimaryDBServerInstance: React.Dispatch<
    React.SetStateAction<InstanceModel | null>
  >;
  setCloudVendor: React.Dispatch<React.SetStateAction<CloudVendor | null>>;
  setPrimaryRegion: React.Dispatch<React.SetStateAction<Region | null>>;
  setBackupRegion: React.Dispatch<React.SetStateAction<Region | null>>;
  OSSystem: any;
  // setOSSystem: React.Dispatch<React.SetStateAction<Option | any>>;
  dbOSSystem: any;
  // setDBOSSystem: React.Dispatch<React.SetStateAction<any>>;
  inclLincense: any;
  setInclLincense: React.Dispatch<React.SetStateAction<any>>;
  inclappLincense: any;
  setInclAppLincense: React.Dispatch<React.SetStateAction<any>>;
  setFetchedRecommendations: React.Dispatch<React.SetStateAction<any>>;
  isValidRepoName: boolean;
  isValidPrimaryRegion: boolean;
  isValidBackupRegion: boolean;
  isValidAppOperatingSystem: boolean;
  setIsValidRepoName: React.Dispatch<React.SetStateAction<any>>;
  setIsValidPrimaryRegion: React.Dispatch<React.SetStateAction<any>>;
  setIsValidAppOperatingSystem: React.Dispatch<React.SetStateAction<any>>;
  setIsValidBackupRegion: React.Dispatch<React.SetStateAction<any>>;
  systemInfo?: any;
  setSystemInfo?: any;
  systemInfoTiers: { id: number; tierName: string }[];
  setSystemInfoTiers: React.Dispatch<React.SetStateAction<{ id: number; tierName: string }[]>>;
}
type Options = {
  label: string;
  value: string;
};

const CloudPlatformSelection = ({
  isValidBackupRegion,
  isValidPrimaryRegion,
  isValidRepoName,
  isValidAppOperatingSystem,
  primaryRegion,
  backupRegion,
  options,
  RepoName,
  cloudVendor,
  region,
  id,
  OSSystem,
  inclLincense,
  inclappLincense,
  setCloudVendor,
  setPrimaryRegion,
  setBackupRegion,
  setIsValidPrimaryRegion,
  setIsValidAppOperatingSystem,
  setIsValidBackupRegion,
  setIsValidRepoName,
  setFetchedRecommendations,
  setRepoName,
  setOptions,
  setRegion,
  setRecoveryRegion,
  setPrimaryDBServerInstance,
  // setOSSystem,
  setInclLincense,
  setInclAppLincense,
  systemInfo,
  setSystemInfo,
  systemInfoTiers,
  setSystemInfoTiers,
}: ICloudPlatFormProps) => {


  const [allowinclude, setAllowInclude] = useState(false);
  const [OSoptions, setOSoptions] = useState<Options[]>([]);
  const [showTooltip, setShowTooltip] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [pendingVendor, setPendingVendor] = useState<CloudVendor | null>(null);
  const [tierRecord, setTierRecord] = useState();
  const [touchedRepoName, setTouchedRepoName] = useState(false);
  const [touchedPrimaryRegion, setTouchedPrimaryRegion] = useState(false);
  const [touchedBackupRegion, setTouchedBackupRegion] = useState(false);
  const [touchedAppOperatingSystem, setTouchedAppOperatingSystem] =
    useState(false);

    const [getTier, setGetTier] = useState(false);

    
  // GET REGIONS DATA FROM LOCAL STORAGE
  const reportsData = UserHelper.getRegions();

  const [checkContainer] = useLazyQuery(CHECK_EMPTY_CONTAINER, {
    variables: { cid: id },
  });
  
  const { data: tierData } = useQuery(GET_TIER, {
    fetchPolicy: "no-cache",
  });

  const { data: reportData, refetch: refetchReport } = useQuery(GET_FULL_SERVER_CONFIG, {
    variables: {
      cid: id,
    },
    fetchPolicy: 'no-cache',
  });

  const [fixRegion, { loading: fixRegionLoading }] = useMutation(FIX_RIGION);
  const [deleteContainerData] = useMutation(DELETE_CONTAINER_DATA);


  const onChangeCloudVendor = async (vendor: CloudVendor) => {
    if (cloudVendor !== null && cloudVendor !== vendor) {
      const { data: containerData } = await checkContainer({
        variables: { cid: id },
        fetchPolicy: "network-only",
      });

      if (!containerData?.checkIsContainerEmpty) {
        setShowDeleteModal(true);
        setPendingVendor(vendor); // Temporarily store the vendor
        return;
      }
    }

    applyVendorChange(vendor);
  };

  const applyVendorChange = (vendor: CloudVendor) => {
    setCloudVendor(vendor);
    setPrimaryRegion(null);
    setBackupRegion(null);
    // setOSSystem(null);
    setIsValidPrimaryRegion(true);
    setIsValidBackupRegion(true);
    setIsValidAppOperatingSystem(true);
    setInclLincense(false);
    setInclAppLincense(false);
    // Remove previous vendor prefix if any and update repo name
    const vendorPattern = /^(AWS|GCP|AZURE)\s*/;
    let updatedRepo = RepoName.replace(vendorPattern, "");
    const updatedRepoName = `${vendor} ${updatedRepo.trim()}`;
    setRepoName(updatedRepoName);
    setIsValidRepoName(true);
    setOptions((prevOptions) => ({
      ...prevOptions,
      includeDR: false,
    }));
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    setFetchedRecommendations([]);
  }, []);

  const areRegionsIdsEqual = primaryRegion?.id === backupRegion?.id;

  useEffect(() => {
    if (areRegionsIdsEqual && primaryRegion && backupRegion) {
      console.error("Primary and backup regions must have different ids.");
    }
  }, [primaryRegion, backupRegion]);

  // FUNCTION TO HANDLE REGION DATA
  const handleAppServerBlur = () => {
    setTouchedAppOperatingSystem(true);

    setIsValidAppOperatingSystem(!!OSSystem);
  };

  const handleChangeRegion = (e: any) => {
    setPrimaryDBServerInstance(null);

    const selectedOption = e[0] === undefined ? null : e[0];
    setPrimaryRegion(selectedOption);
    setBackupRegion(null);
    setTouchedPrimaryRegion(true);
    setIsValidPrimaryRegion(
      selectedOption !== null && selectedOption.id !== null
    );
  };

  // FUNCTION TO HANDLE RECOVERY DATA

  // SET THE DATA IN THE REGION AND RECOVERY REGION STATES ON CHANGE OF REGIONS
  useEffect(() => {
    if (cloudVendor === CloudVendor.AWS) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AWS
      );
      setRegion(data);
      setRecoveryRegion(data);
    }
    if (cloudVendor === CloudVendor.GCP) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.GCP
      );
      setRegion(data);
      setRecoveryRegion(data);
    }
    if (cloudVendor === CloudVendor.AZURE) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AZURE
      );
      setRegion(data);
      setRecoveryRegion(data);
    }
    const updatedOptions =
      cloudVendor === "GCP"
        ? Object.entries(GcpOperatingSystem).map(([key, val]) => ({
            label: val,
            value: val,
          }))
        : Object.entries(OperatingSystem).map(([key, val]) => ({
            label: val,
            value: val,
          }));
    setOSoptions(updatedOptions);
  }, [cloudVendor]);

  console.log("selected cloudVendor--",cloudVendor)

  const handleChangeRecovery = (e: any) => {
    setPrimaryDBServerInstance(null);
    const selectedOption = e[0] === undefined ? null : e[0];
    setBackupRegion(selectedOption);
    setTouchedBackupRegion(true);
    setIsValidBackupRegion(
      selectedOption !== null && selectedOption.id !== null
    );
  };

  useEffect(() => {
    if (primaryRegion?.id && backupRegion?.id) {
      distanceRefetch({
        variables: {
          region1: primaryRegion.id,
          region2: backupRegion.id,
        },
      });
    }
  }, [primaryRegion?.id, backupRegion?.id]);

  const [backupRegionOptions, setBackupRegionOptions] = useState<Region[]>([]);

  const {
    data: regionsData,
    loading: regionsLoading,
    refetch: refetchRegionsselected,
  } = useQuery(SELECTEDREGION, {
    variables: {
      vendor: cloudVendor,
      regionSelectId: primaryRegion?.id,
    },
    skip: !cloudVendor || !primaryRegion || !options.includeDR,
    onCompleted: (regionsData: { regionSelect: Region[] }) => {
      // Ensure regionsData has the correct type

      if (regionsData) {
        const regions: Region[] = regionsData.regionSelect; // Ensure regions have the correct type
        const locationOptions = regions.map((region) => ({
          location: region.location,
          id: region.id, // Ensure id is of type number
          code: region.code,
          vendor: region.vendor,
        }));

        setBackupRegionOptions(locationOptions);
      }
    },
  });

  useEffect(() => {
    setBackupRegionOptions([]);
    // Check if primaryRegion is not null or undefined
    if (primaryRegion) {
      // Refetch the query with updated primaryRegion value
      refetchRegionsselected({
        vendor: cloudVendor,
        regionSelectId: primaryRegion.id,
      });
    }
  }, [primaryRegion, cloudVendor, refetchRegionsselected]);

  useEffect(() => {
    if (cloudVendor && primaryRegion && options.includeDR) {
      refetchRegionsselected({
        vendor: cloudVendor,
        id: primaryRegion.id,
      });
    }
  }, [cloudVendor, primaryRegion, options.includeDR]);

  const {
    loading,
    data: responseData,
    refetch: distanceRefetch,
  } = useQuery(GET_DISTANCE_QUERY, {
    variables: {
      region1: primaryRegion?.id,
      region2: backupRegion?.id,
    },
    fetchPolicy: "no-cache",
    skip:
      !primaryRegion?.id ||
      !backupRegion?.id ||
      !setBackupRegion ||
      !backupRegionOptions
      // !tierRecord, // Ensures that the query runs only when both IDs are present
  });

  const handleOptionChange = (option: object) => {
    setOptions((prevOptions: CloudOptionsModel) => {
      const newOptions = {
        ...prevOptions,
        ...option,
      };

      if (newOptions.includeDR && !prevOptions.includeDR) {
        setSystemInfoTiers((prevRecords) => {
          const disasterRecoveryTier = tierData?.getTiers.find(
            (tier: any) => tier.tierName === "Disaster Recovery"
          );
          if (disasterRecoveryTier && !prevRecords.some(record => record.id === disasterRecoveryTier.id)) {
            return [...prevRecords, { id: disasterRecoveryTier.id, tierName: disasterRecoveryTier.tierName }];
          }
          return prevRecords;
        });
      } else if (!newOptions.includeDR && prevOptions.includeDR) {
        setSystemInfoTiers((prevRecords) => prevRecords.filter(record => record.tierName !== "Disaster Recovery"));
      }

      return newOptions;
    });
  };

  const {
    loading: tableLoading,
    data,
    refetch,
  } = useQuery(CONTAINER_REPORT, {
    variables: { cid: id },
    fetchPolicy: "no-cache",
  });

  const distance = responseData?.getDistance?.distance.toFixed(2);
  useEffect(() => {
    const tierData = data?.getContainerReports?.find(
      (item: any) => item.tierName === "Production"
    );
    if (tierData) {
      setTierRecord(tierData.tierId);
      setAllowInclude(true);
    } else {
      //setTierRecord();
      setAllowInclude(true);
    }
  }, [data]);

  console.log(data?.getContainerReports);
  const handleSearch = (text: string) => {
    const lowercasedText = text.toLowerCase();
    const matchingOptions: Options[] = OSoptions.filter((option: Options) =>
      option.label.toLowerCase().includes(lowercasedText)
    );
    const nonMatchingOptions: Options[] = OSoptions.filter(
      (option: Options) => !option.label.toLowerCase().includes(lowercasedText)
    );
    const filteredOptions: Options[] = [
      ...matchingOptions,
      ...nonMatchingOptions,
    ];
    setOSoptions(filteredOptions);
  };
  const primaryRegionNotSelected = !primaryRegion;
  const handlesCheckboxChange = (e: any) => {
    if (primaryRegionNotSelected) {
      e.preventDefault();
      setShowTooltip(true);
    } else {
      setShowTooltip(false);
    }
  };

  const handleConfirmChange = async () => {
    setDeleteLoading(true);

    try {
      const response = await deleteContainerData({
        variables: {
          containerId: id,
          reset: false,
        },
      });

      if (
        response &&
        response.data &&
        response.data.deleteContainerData.success
      ) {
        toast.success(t("pages.reports.cloudVendor.message.dataDeleted"));

        // Refetch the full configuration to update UI
        await refetchReport();

        if (pendingVendor) {
          applyVendorChange(pendingVendor);
          setPendingVendor(null);
        } else {
          toast.error("Vendor is not specified.");
        }
        setShowDeleteModal(false);
      } else {
        throw new Error("Deletion was not successful.");
      }
    } catch (error) {
      toast.error("Failed to delete data.");
    } finally {
      setDeleteLoading(false);
    }
  };
  useEffect(() => {
    setTouchedBackupRegion(true);
    setIsValidBackupRegion(true);
  }, [regionsLoading, options.includeDR]);
  const handleCancelChange = () => {
    setShowDeleteModal(false);
  };

  useEffect(() => {
    if (primaryRegion && backupRegion && primaryRegion.id === backupRegion.id) {
      toast.error(t("The primary and backup regions cannot be the same."));
    }
  }, [primaryRegion, backupRegion]);

  // const [systemInfoTiers, setSystemInfoTiers] = useState<{ id: number; tierName: string }[]>([]);

  return (
    <>
      <Row style={{ padding: "10px"}}>
        <Col
          md={8}
          className=" rounded border py-4 px-4"
          style={{ backgroundColor: "white" }}
          >
          <p className="fw-bolder">
            {t("pages.reports.cloudVendor.cloudPlatformSelection")}
          </p>
          <Row className="align-items-center">
            <Col md={6} sm={12}>
              <Form.Group className="mb-3">

                <CustomInput
                  style={{
                    backgroundColor: "#F7FAFC",
                    borderColor: !isValidRepoName ? "red" : undefined,
                  }}
                  className="reportname-style"
                  name="report"
                  controlId="report"
                  label={`${t("pages.manualInput.form.reportname")}`}
                  formGroupClassName="mb-3 fw-semibold"
                  type="report"
                  isInvalid={!isValidRepoName && touchedRepoName}
                  value={RepoName}
                  onBlur={() => {
                    setTouchedRepoName(true);
                  }}
                  onChange={(e: any) => {
                    const value = e?.target?.value;
                    setRepoName(value);
                    // Check if the input value is not empty and update isValidRepoName
                    setIsValidRepoName(!!value.trim());
                    //setIsValidRepoName(true);
                  }}
                />

                {!isValidRepoName && touchedRepoName && (
                  <div
                    style={{
                      color: "red",
                      marginTop: "-17px",
                      fontSize: "12px",
                    }}
                  >
                    {t(
                      "pages.reports.cloudVendor.cloudPlatformSelectionLabel.reportError"
                    )}
                  </div>
                )}
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3">
            <VendorSelect
              value={cloudVendor}
              onChange={onChangeCloudVendor}
              label={t("pages.reports.editReport.vendor")}
            />
          </Form.Group>
          <Row className="align-items-center">
            <Col sm={12} md={6} className="mb-2 ">

              <RegionSelect
                id="primaryRegion"
                label={t(
                  "pages.reports.cloudVendor.cloudPlatformSelectionLabel.primaryRegion"
                )}
                style={{
                  borderColor:
                    touchedPrimaryRegion && !isValidPrimaryRegion ? "red" : "",
                }}
                isInvalid={!isValidPrimaryRegion}
                onBlur={() => setTouchedPrimaryRegion(true)}
                value={primaryRegion}
                onChange={handleChangeRegion}
                option={region}
                vendor={cloudVendor}
                // disabled={!cloudVendor}
                disabled={cloudVendor === null}
                setRegion={setRegion}
              />

              {!isValidPrimaryRegion && touchedPrimaryRegion && (
                <div
                  style={{ color: "red", marginTop: "1px", fontSize: "12px" }}
                >
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.primaryError"
                  )}
                </div>
              )}
              {!isValidPrimaryRegion && !touchedPrimaryRegion && (
                <div
                  style={{ color: "red", marginTop: "1px", fontSize: "12px" }}
                >
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.primaryError"
                  )}
                </div>
              )}
            </Col>

            <Col sm={12} md={6} className="mt-4">
              {allowinclude && (
                <OverlayTrigger
                  placement="bottom"
                  show={showTooltip}
                  overlay={
                    <Tooltip id="button-tooltip" className="custom-tooltip">
                      {t(
                        "pages.reports.cloudVendor.cloudPlatformSelectionLabel.regionerror"
                      )}
                    </Tooltip>
                  }
                  onExited={() => setShowTooltip(false)}
                >
                  <Form.Check
                    label={t(
                      "pages.reports.cloudVendor.optionsLabel.includeDR"
                    )}
                    checked={options.includeDR}
                    onClick={handlesCheckboxChange}
                    onMouseLeave={() => setShowTooltip(false)}
                    onChange={(e) => {
                      if (primaryRegion) {
                        handleOptionChange({
                          includeDR: e.target.checked,
                        });
                      } else {
                        e.target.checked = false;
                        e.preventDefault();
                      }
                    }}
                  />
                </OverlayTrigger>
              )}
            </Col>
          </Row>
          <Row className="align-items-center">
            <Col sm={12} md={6} className="mb-2">
              <Form.Group className="mb-3">
                {allowinclude &&
                  options.includeDR &&
                  (regionsLoading ? (
                    <ButtonLoader />
                  ) : (
                    <RegionSelect
                      id="backupRegion"
                      label={t(
                        "pages.reports.cloudVendor.cloudPlatformSelectionLabel.disasterRecoveryRegion"
                      )}
                      value={backupRegion}
                      onChange={handleChangeRecovery}
                      style={{
                        borderColor:
                          touchedBackupRegion || !isValidBackupRegion
                            ? "red"
                            : undefined,
                      }}
                      isInvalid={!isValidBackupRegion}
                      onBlur={() => setTouchedBackupRegion(true)}
                      option={backupRegionOptions}
                      vendor={cloudVendor}
                      disabled={!cloudVendor || !options.includeDR}
                      setRegion={setRegion}
                    />
                  ))}
                {!isValidBackupRegion &&
                  touchedBackupRegion &&
                  !regionsLoading && (
                    <div
                      style={{
                        color: "red",
                        marginTop: "5px",
                        fontSize: "12px",
                      }}
                    >
                      {t(
                        "pages.reports.cloudVendor.cloudPlatformSelectionLabel.backupregionError"
                      )}
                    </div>
                  )}
                {!isValidBackupRegion &&
                  !touchedBackupRegion &&
                  !regionsLoading && (
                    <div
                      style={{
                        color: "red",
                        marginTop: "5px",
                        fontSize: "12px",
                      }}
                    >
                      {t(
                        "pages.reports.cloudVendor.cloudPlatformSelectionLabel.backupregionError"
                      )}
                    </div>
                  )}
              </Form.Group>
            </Col>
          </Row>
          {!regionsLoading &&
            distance !== undefined &&
            (distance !== null && distance !== undefined ? (
              distance == 0 ? (
                <p style={{ color: "#de404a", marginTop: "-17px" }}>
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.locationinfo"
                  )}
                </p>
              ) : distance > 100 ? (
                <p style={{ color: "#ff9800", marginTop: "-17px" }}>
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.drRegion"
                  )}{" "}
                  {distance}{" "}
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.km"
                  )}
                </p>
              ) : (
                <p style={{ color: "green", marginTop: "-17px" }}>
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.drRegion"
                  )}{" "}
                  {distance}{" "}
                  {t(
                    "pages.reports.cloudVendor.cloudPlatformSelectionLabel.km"
                  )}
                </p>
              )
            ) : (
              ""
            ))}
        </Col>
        <Col md={4} className="system-infos">
          <SystemInfoStep
          data={data} 
          tableLoading={tableLoading} 
          systemInfoTiers={systemInfoTiers} 
          setSystemInfoTiers={setSystemInfoTiers}
          systemInfo={systemInfo}
          setSystemInfo={setSystemInfo}
          getTier={getTier}
          setGetTier={setGetTier}
          />
        </Col>
      </Row>

      <Modal show={showDeleteModal} onHide={handleCancelChange}>
        <Modal.Header closeButton>
          <Modal.Title>
            {" "}
            {t(
              "pages.reports.cloudVendor.cloudPlatformSelectionLabel.DeleteRecord"
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            {t(
              "pages.reports.cloudVendor.cloudPlatformSelectionLabel.DeleteRecordTitle"
            )}
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={handleCancelChange}>
            {t("CustomButton.Cancel")}
          </Button>
          <CustomButton
            isLoading={deleteLoading}
            variant="outline-primary"
            onClick={handleConfirmChange}
          >
            {t("CustomButton.Continue")}
          </CustomButton>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default CloudPlatformSelection;
