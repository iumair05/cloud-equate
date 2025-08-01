
import { useMutation } from "@apollo/client";
import { Button, Col, Container, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import { CustomButton } from "components";
import { UPLOAD_SIZING_MUTATION } from "graphql/mutations";
import { useNavigation, useTranslate } from "hooks";
import { APP_ROUTES } from "router/routes";
import { UserHelper } from "utils";
import { useState } from "react";
import ManualInputModal from "components/modal/manual-Input";

type FormData = {
  file: File[];
};
interface IMultipleReportUploadProps {
  handleCopyDbServer: () => void;
  // handleUploadServerCopy: ()=> void;
  handleUploadServerCopy: (id: any) => void;
  ContainerId: any;
  setIdFromMutation: React.Dispatch<React.SetStateAction<any>>;
}
const MultipleReportUpload = ({
  handleCopyDbServer,
  handleUploadServerCopy,
  setIdFromMutation,
  ContainerId,
}: IMultipleReportUploadProps) => {
  const t = useTranslate();

  const [showManualInputModal, setShowManualInputModal] = useState(false);
  const goto = useNavigation();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({});

  const [uploadSizingMutation, { loading }] = useMutation(
    UPLOAD_SIZING_MUTATION,
    {
      onCompleted: async ({ uploadSizing: { id } }) => {
        // Set id in local storage

        UserHelper.storeSizingReportId(id);
        // setIdFromMutation (id)
        // Show message
        toast.success(t("pages.home.message.success.fileUpload"));
        reset();
        handleUploadServerCopy(id);

        // Navigate to register page
        // goto(APP_ROUTES.REGISTER);
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const onSubmit = handleSubmit(async (data: any) => {
    const file = data.file;
    // API Call
    uploadSizingMutation({
      variables: { input: { file: file[0], containerId: ContainerId } },
    });
  });
  const handleClick = () => {
    setShowManualInputModal(true);
  };
  const handleCloseModal = () => {
    setShowManualInputModal(false);
    // handleUploadServerCopy();
  };
  const handleCreateNew = (Id: string) => {
    setShowManualInputModal(false);
    handleUploadServerCopy(Id);
  };
  return (
    <>
      <Form onSubmit={onSubmit}>
        <Container>
          <Row>
            <Col xs={12} md={4} className="mb-2">
              <Form.Control
                type="file"
                accept=".txt,text/plain"
                aria-label="file-upload"
                isInvalid={!!errors.file}
                {...register("file", { required: true })}
              />
            </Col>
            <Col
              xs={12}
              md={6}
              className="mb-2 d-flex align-items-center"

             
            >
              <CustomButton
                variant="primary"
                className="mx-1"
                type="submit"
                isLoading={loading}
                style={{ minWidth: "120px" ,height: "38px"}}
              >
                {t("common.button.upload")}
              </CustomButton>
              {/* <Link to={APP_ROUTES.MANUAL_INPUT}> */}
              <Button
                variant="outline-secondary"
                type="button"
                style={{ minWidth: "240px" ,height: "38px"}}
                onClick={handleClick}
              >
                {t("pages.home.button.continueWithoutSizing")}
              </Button>
              {/* </Link> */}
              <Button
                variant="outline-secondary"
                type="button"
                className="mx-1"
                onClick={handleCopyDbServer}
                style={{ minWidth: "180px" ,height: "38px"}}
              >
                Copy the DB Server
              </Button>
            </Col>
          </Row>
        </Container>
      </Form>
      <ManualInputModal
        title={""}
        handleDelete={() => {
          // Implement your delete logic here
        }}
        showModal={showManualInputModal}
        closeModal={handleCloseModal}
        loading={false}
        savemodal={(id) => handleCreateNew(id)}
        ContainerId={ContainerId}
      />
    </>
  );
};

export default MultipleReportUpload;