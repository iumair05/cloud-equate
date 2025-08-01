import { Col, Container, Row, Spinner } from "react-bootstrap";
import { useTranslate } from "hooks/useTranslate";
import { SetStateAction, useEffect, useState } from "react";
import { CloudVendor } from "entities/enums";
import CloudVendorCard from "./cloud-vendor-card";
import {
  CHECK_EMPTY_CONTAINER,
  GET_FULL_CONFIG,
  TEMPLATE_PACKAGE,
} from "graphql/queries";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import UploadReports from "pages/edit-report/Upload-reports";
import { useParams } from "react-router-dom";
import {
  DELETE_CONTAINER_DATA,
  Load_Template,
} from "graphql/mutations/report.mutations";
import { toast } from "react-toastify";
import LoadTempDeleteModal from "components/modal/delete-modal/load-temp-delete-modal";
import PackageCard from "./package-card";
import ArchitectureCard from "./architecture-card";
import { RegionSelect } from "components";
import { Region } from "entities/models/report";
import { StorageHelper, StorageKeys, UserHelper } from "utils";

interface loadTemplateProps {
  systemInfo: any;
  setSystemInfo: React.Dispatch<React.SetStateAction<any>>;
  repoLoading: boolean;
  handleReportGenration: (d: any) => void;
  getFullConfigLoadTemp: any;
  setShowLoadTemplate: React.Dispatch<SetStateAction<boolean>>;
}

const LoadTemplate = ({
  setShowLoadTemplate,
  getFullConfigLoadTemp,
  handleReportGenration,
  systemInfo,
  setSystemInfo,
  repoLoading,
}: loadTemplateProps) => {
  const t = useTranslate();
  const { id } = useParams();
  const reportsData = UserHelper.getRegions();
  const [selectedVendor, setSelectedVendor] = useState("GCP");
  const [selectedSystem, setSelectedSystem] = useState("SAP_RISE");
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [showManualSelection, setShowManualSelection] = useState(false);
  const [packageData, setPackageData] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [primaryRegion, setPrimaryRegion] = useState<Region | null>(null);
  const [backupRegion, setBackupRegion] = useState<Region | null>(null);
  const [primaryRegionData, setPrimaryRegionData] = useState<[] | null>([]);
  const [backupRegionData, setBackupRegionData] = useState<[] | null>([]);
  const [cloudVendor, setCloudVendor] = useState<CloudVendor>(CloudVendor.GCP);

  const [checkContainer] = useLazyQuery(CHECK_EMPTY_CONTAINER, {
    variables: { cid: id },
  });

  useEffect(() => {
    // Set showLoadTemplate to true when the component mounts
    setShowLoadTemplate(true);
    const data = reportsData?.regions?.filter(
      (regions: { vendor: CloudVendor }) => regions?.vendor === selectedVendor
    );
    setPrimaryRegionData(data);
  }, []);

  const [loadTemplate, { data: templateData, loading: loadingTemplate }] =
    useMutation(Load_Template);
  // Setup the mutation with useMutation hook
  const [deleteContainerData] = useMutation(DELETE_CONTAINER_DATA);

  // Correctly execute the mutation within your function
  const handleDeleteLoadTemp = async () => {
    setDeleteLoading(true);

    const response = await deleteContainerData({
      variables: {
        containerId: id,
        reset: true,
      },
    });

    if (response.data.deleteContainerData.success) {
      setShowDeleteModal(false);
      handleLoadTemplateClick();
    }
  };

  const handleLoadTemplateClick = async () => {
    if (!selectedPackageId) {
      toast.error(t("pages.loadTemplate.error"));
      return;
    }

    if (!primaryRegion) {
      toast.error(t("pages.loadTemplate.primaryregion_error"));
      return;
    }

    if (!backupRegion) {
      toast.error(t("pages.loadTemplate.backupregion_error"));
      return;
    }

    try {
      const { data: containerData } = await checkContainer({
        variables: { cid: id },
        fetchPolicy: "network-only",
      });
      if (!containerData?.checkIsContainerEmpty) {
        setShowDeleteModal(true);

        return;
      }

      await loadTemplate({
        variables: {
          input: {
            templateId: selectedPackageId,
            containerId: id,
            primaryRegionId: primaryRegion?.id,
            backupRegionId: backupRegion?.id,
          },
        },
      });
      const { data: fullConfigData } = await getFullConfigLoadTemp({
        variables: { cid: id },
      });

      handleReportGenration(true);
    } catch (error) {
      console.error("Error during template loading process:", error);
      toast.error("An error occurred.");
    }
    window.location.reload();
  };

  const { loading, error } = useQuery(TEMPLATE_PACKAGE, {
    variables: {
      input: {
        vendor: selectedVendor,
        architectureType: selectedSystem,
      },
    },
    onCompleted: (data) => {
      setPackageData(data);
    },
  });

  const handlePackageSelect = (packageId: any) => {
    setSelectedPackageId(packageId);
  };

  const handleSkipToManualSelection = () => {
    setShowManualSelection(true);
  };

  const handleVendorSelect = (vendor: string) => {
    setSelectedVendor(vendor);
    if (vendor === CloudVendor.GCP) {
      setCloudVendor(CloudVendor.GCP);
    } else if (vendor === CloudVendor.AWS) {
      setCloudVendor(CloudVendor.AWS);
    } else {
      setCloudVendor(CloudVendor.AZURE);
    }

    const data = reportsData?.regions?.filter(
      (regions: { vendor: CloudVendor }) => regions?.vendor === vendor
    );
    setPrimaryRegionData(data);
    setPrimaryRegion(null);
    setBackupRegion(null);
  };

  const handleSystemSelect = (system: string) => {
    setSelectedSystem(system);
  };

  const handleChangePrimaryRegion = (e: any) => {
    const selectedOption = e[0] === undefined ? null : e[0];
    console.log(selectedOption);
    setPrimaryRegion(selectedOption);
  };

  const handleChangeBackupRegion = (e: any) => {
    const selectedOption = e[0] === undefined ? null : e[0];
    console.log(selectedOption);
    setBackupRegion(selectedOption);
  };

  useEffect(() => {
    const data = reportsData?.regions?.filter(
      (regions: any) =>
        regions?.id !== primaryRegion?.id && regions?.vendor === selectedVendor
    );
    setBackupRegionData(data);
    setBackupRegion(null);
  }, [primaryRegion]);

  const loadTempBtnText = t("pages.loadTemplate.loadTempBtn");

  if (!showManualSelection) {
    return (
      <div>
        <Container fluid>
          <Row style={{ padding: "10px" }}>
            <Col
              md={12}
              className="rounded border py-4 px-4 mt-5"
              style={{ backgroundColor: "white" }}
            >
              <h2 className="load-heading">
                {t("pages.loadTemplate.LoadTemplateHeading")}
              </h2>
              <p>{t("pages.loadTemplate.loadtitle")}</p>

              <Row>
                <Col>
                  <h6 className="loadtemplet-heading py-2">
                    <strong>{t("pages.loadTemplate.vendor")}</strong>
                  </h6>
                  <CloudVendorCard
                    onVendorSelect={handleVendorSelect}
                    selectedVendor={selectedVendor}
                  />
                </Col>
              </Row>

              <Row className="mt-3">
                <h6 className="loadtemplet-heading py-2">
                  <strong>{t("pages.loadTemplate.select-region")}</strong>
                </h6>
                <Col className="">
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.loadTemplate.primaryRegion")}
                    value={primaryRegion}
                    onChange={handleChangePrimaryRegion}
                    option={primaryRegionData}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setPrimaryRegionData}
                    className="compare-region"
                    style={{
                      marginTop: "10px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      width: "300px",
                    }}
                  />
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.loadTemplate.backupRegion")}
                    value={backupRegion}
                    onChange={handleChangeBackupRegion}
                    option={backupRegionData}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setBackupRegionData}
                    className="compare-region mt-2"
                    style={{
                      marginTop: "10px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      width: "300px",
                    }}
                  />
                </Col>
              </Row>

              <Row>
                <h6 className="loadtemplet-heading py-3 mt-3">
                  <strong>{t("pages.loadTemplate.archi")}</strong>
                </h6>
                <ArchitectureCard
                  onSystemSelect={handleSystemSelect}
                  selectedSystem={selectedSystem}
                />
              </Row>

              <Row>
                <h6 className="loadtemplet-heading py-3 mt-3">
                  <strong>{t("pages.loadTemplate.package")}</strong>
                </h6>
                <PackageCard
                  data={packageData}
                  onPackageSelect={handlePackageSelect}
                  selectedPackageId={selectedPackageId}
                  selectedVendor={selectedVendor}
                />
              </Row>

              <Row className="load-t-btn py-3 mt-3">
                <Col>
                  <button
                    className="manual-btn"
                    onClick={handleSkipToManualSelection}
                  >
                    {t("pages.loadTemplate.button")}
                  </button>
                </Col>
                <Col>
                  <button
                    className="load-btn"
                    onClick={handleLoadTemplateClick}
                    disabled={loadingTemplate}
                  >
                    {loadingTemplate ? (
                      <div
                        className={`d-flex justify-content-center align-items-center`}
                      >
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
                      loadTempBtnText
                    )}
                  </button>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
        <LoadTempDeleteModal
          title={t("loadTemplate.containerData")}
          handleDeleteLoadTemp={handleDeleteLoadTemp}
          showModal={showDeleteModal}
          closeModal={() => setShowDeleteModal(false)}
          loading={deleteLoading}
        />
      </div>
    );
  } else {
    return (
      <UploadReports
        setShowLoadTemplate={setShowLoadTemplate}
        systemInfo={systemInfo}
        setSystemInfo={setSystemInfo}
        repoLoading={repoLoading}
        handleReportGenration={handleReportGenration}
      />
    );
  }
};

export default LoadTemplate;
