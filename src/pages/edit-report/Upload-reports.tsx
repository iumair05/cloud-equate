import { faTimesCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useMutation, useQuery } from "@apollo/client";

import { toast } from "react-toastify";
import { UPLOAD_SIZING_MUTATION_Array } from "graphql/mutations";
import React, {
  useState,
  useCallback,
  useEffect,
  Dispatch,
  SetStateAction,
} from "react";
import { useDropzone } from "react-dropzone";
import { useTranslate } from "hooks";
import ManualReportUpload from "./manual-report-upload";
import { CustomButton } from "components";
import SystemTable from "./system-table";
import { StorageHelper, StorageKeys } from "utils";
import { GET_TIER } from "graphql/queries";
import { Alert, Button, Col, Modal, Row } from "react-bootstrap";
import alertIcon from "../../assets/images/alert-icon.png";
import uploadFile from "../../assets/images/upload-file.png";
import { useLocation, useParams } from "react-router-dom";

interface UploadedFileProps {
  systemInfo?: any;
  setSystemInfo: React.Dispatch<React.SetStateAction<any>>;
  repoLoading: boolean;
  onResetFlow?: () => void;
  handleReportGenration: (d: any) => void;
  setShowLoadTemplate: Dispatch<SetStateAction<boolean>>;
}
const UploadReports = ({
  setShowLoadTemplate,
  handleReportGenration,
  systemInfo,
  setSystemInfo,
  repoLoading,
}: UploadedFileProps) => {

  const { id } = useParams();
  const t = useTranslate();
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  
  const [getTier, setGetTier] = useState(false);

  const location = useLocation();
  const IsDashboard = location.pathname === "/dashboard";

  const { data: tierData, refetch } = useQuery(GET_TIER, {
    fetchPolicy: "no-cache",
  });
  useEffect(() => {
    // Set showLoadTemplate to true when the component mounts
    setShowLoadTemplate(false);
  }, []);

  StorageHelper.set(StorageKeys.tier, tierData);
  useEffect(() => {
    handleReportGenration(true);
  }, []);

  useEffect(() => {
    if (getTier === true) {
      refetch();
      setGetTier(false);
    }
  }, [getTier]);
  const [uploadSizingMutation, { loading }] = useMutation(
    UPLOAD_SIZING_MUTATION_Array,
    {
      onCompleted: async ({ uploadSizing }) => {
        if (uploadSizing?.uploadData.length > 0) {
          const newDataArray = uploadSizing.uploadData.map((item: any) => {
            // const { __typename, ...rest } = item;
            const { ...rest } = item;
            return { ...rest, tierId: null, isnew: true };
          });
          setSystemInfo((prevSystemInfo: any) => [
            ...prevSystemInfo,
            ...newDataArray,
          ]); // Update the state
        }
        const errorMessages = uploadSizing?.error?.join(", ");
        if (errorMessages) {
          toast.error(
            `Files with SID   ${errorMessages} are not uploaded  as they are already present in the system.`
          );
        }
        setUploadedFiles([]);
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((currentFiles) =>
      currentFiles.filter((_, i) => i !== index)
    );
  };
  const thumbs = uploadedFiles?.map((file: any, index: number) => (
    <div key={file.name} className="uploadFile">
      <img src={uploadFile} width={50} className="me-2" />
      <div className="me-2" style={{ textAlign: "center" }}>
        {file.name}

        <FontAwesomeIcon
          icon={faTimesCircle}
          className="iconTime"
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering any parent onClick events
            handleRemoveFile(index); // Remove the file from the state
          }}
        />
      </div>
      <div className="dz-preview dz-processing dz-image-preview dz-error dz-complete">
        <div
          className="dz-error-mark"
          style={{ cursor: "pointer" }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        ></div>
      </div>
    </div>
  ));

  const onDrop = useCallback((acceptedFiles: any) => {
    // setUploadedFiles(acceptedFiles);
    setUploadedFiles((prevFiles: any) => [
      ...prevFiles,
      ...acceptedFiles.map((file: any) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file),
        })
      ),
    ]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      const txtFiles = acceptedFiles.filter(
        (file) => file.type === "text/plain" || file.name.endsWith(".txt")
      );
      onDrop(txtFiles);
    },
    multiple: true,
  });
  const onSubmit = async () => {
    if (uploadedFiles.length > 0) {
      const inputObject = {
        containerId: id,
        files: uploadedFiles,
      };
      try {
        await uploadSizingMutation({
          variables: { input: inputObject },
        });
      } catch (error) {
        // Handle error
        console.error("Error uploading files:", error);
      }
    }
  };

  return (
    <div>
      <button
        className="load-btn"
        style={{ marginBottom: "20px", fontWeight: 600 }}
        onClick={() => handleReportGenration(false)}
      >
        {t("pages.loadTemplate.loadTempBtn")}
      </button>
      <Alert variant="warning" className="d-flex gap-2 align-items-start p-2">
        <img src={alertIcon} alt="" />

        <p style={{ fontSize: "12px" }}>{t("pages.home.uploadTitle")}</p>
      </Alert>

      <div className="border rounded-2" style={{ backgroundColor: "white" }}>
        <form action="">
          <Row className="p-3 justify-content-between">
            <Col md={5} style={{ padding: "7px" }}>
              <label className="heading-label">
                {t("pages.home.step1Title")}
              </label>
              <div
                className="dz-default dz-message"
                {...getRootProps()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#F7FAFC",
                  border: "2px dotted #e4e4e4",

                  borderRadius: "0.4rem",
                  marginTop: "25px",
                  position: "relative",
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  {uploadedFiles?.length <= 0 ? (
                    <>
                      <img src={uploadFile} width={50} className="me-2" />
                      <span style={{ fontSize: "13px" }}>
                        {t("pages.home.dragDrop")}
                      </span>
                    </>
                  ) : null}
                  <input {...getInputProps()} />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      flexWrap: "wrap",
                      width: "85%",
                    }}
                  >
                    {thumbs}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      right: 10,
                      bottom: 10,
                    }}
                  >
                    <Button
                      variant="outline-primary"
                      className={`ms-5 ${
                        uploadedFiles.length >= 1
                          ? "multipleFilesClass"
                          : "singleFileClass"
                      }`}
                      style={{
                        fontSize: "12px",
                        justifyContent: "flex-end !important",
                      }}
                    >
                      {uploadedFiles.length >= 1
                        ? t("pages.home.addMore")
                        : t("pages.home.step1")}
                    </Button>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: "10px" }}>
                <CustomButton
                  style={{ backgroundColor: "#0D61BB" }}
                  className="mx-1 float-end px-4"
                  type="submit"
                  disabled={uploadedFiles.length === 0}
                  isLoading={loading}
                  onClick={(event) => {
                    event.preventDefault();
                    onSubmit();
                  }}
                >
                  {t("common.button.upload")}
                </CustomButton>
              </div>
            </Col>
            <Col
              md={2}
              className="d-flex flex-column gap-2 align-items-center py-3 justify-content-center text-secondary fw-normal"
            >
              <div
                style={{ borderLeft: "1px solid #ccc", height: "100%" }}
              ></div>
              <p>{t("pages.home.or")}</p>
              <div
                style={{ borderRight: "1px solid #ccc", height: "100%" }}
              ></div>
            </Col>
            <Col md={5}>
              <div>
                <label className="heading-label">
                  {t("pages.home.createSystems")}
                </label>
              </div>
              <ManualReportUpload
                systemInfo={systemInfo}
                setSystemInfo={setSystemInfo}
                tier={tierData}
                setGetTier={setGetTier}
              />
            </Col>
          </Row>
        </form>
      </div>

      <SystemTable
        systemInfo={systemInfo}
        tier={tierData}
        setSystemInfo={setSystemInfo}
        repoLoading={repoLoading}
      />

      <Modal show={showLeaveModal} onHide={() => setShowLeaveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Warning</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          You have unsaved changes. If you leave this page, your changes will
          not be saved. Are you sure you want to leave?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLeaveModal(false)}>
            Stay on Page
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setShowLeaveModal(false);
              // Add your logic to navigate away
            }}
          >
            Leave Page
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UploadReports;
