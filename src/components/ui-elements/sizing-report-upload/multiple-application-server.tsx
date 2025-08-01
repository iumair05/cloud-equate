import { useMutation, useQuery } from '@apollo/client';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { CustomButton } from 'components';
import { UPLOAD_SIZING_MUTATION } from 'graphql/mutations';
import { useNavigation, useTranslate } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';
import { useState } from "react";
import ManualInputModal from "components/modal/manual-Input";
import { GET_Container_SID } from 'graphql/queries';

type FormData = {
  file: File[];
};
interface IMultipleReportUploadProps {
  handleCopyappServer: () => void;
  // handleUploadServerCopy: ()=> void;
  // handleUploadServerSIDCopy: (id: any) => void;
  handleUploadServerSIDCopy: (id: any, configId: any) => void;
  ContainerId: any;
  setIdFromMutation: React.Dispatch<React.SetStateAction<any>>
}

const MultipleApplicationServer = ({ handleCopyappServer, handleUploadServerSIDCopy, setIdFromMutation, ContainerId }: IMultipleReportUploadProps) => {
  const t = useTranslate();
  const { loading: pageloading, data: containerdata } = useQuery(GET_Container_SID, {
    variables: { cid: ContainerId },
    fetchPolicy: "no-cache",
  });
  const [showManualInputModal, setShowManualInputModal] = useState(false);
  const goto = useNavigation();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({});
  const [uploadSizingMutation, { loading }] = useMutation(UPLOAD_SIZING_MUTATION, {
    onCompleted: async ({ uploadSizing: { id } }) => {
      // Set id in local storage

      UserHelper.storeSizingReportId(id);
      // setIdFromMutation (id)
      // Show message
      toast.success(t('pages.home.message.success.fileUpload'));
      reset();
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const onSubmit = handleSubmit(async (data: any) => {
    const file = data.file;
    // API Call
    uploadSizingMutation({ variables: { input: { file: file[0], containerId: ContainerId } } });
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
    // handleUploadServerCopy(Id);
  }
  return (
    <>
      <Form onSubmit={onSubmit}>
        <Container>
          <Row>
            <Col xs={12} md={6} className="mb-2">
              <Form.Group className="mb-3">
                <div className="options-container">
                  {/* <Form.Label as="strong">{t('pages.reports.applicationServerSelection.applicationServerCapacity')}</Form.Label> */}
                  {/* <OverlayTrigger
                                 trigger={['hover', 'focus']}
                                 overlay={<Popover>
                                    <Popover.Header as='h3'></Popover.Header>
                                    <Popover.Body>
                                       Cloud Pricing
                                    </Popover.Body>
                                 </Popover>}
                              >
                                 <span>
                                    <FontAwesomeIcon
                                       icon={faInfoCircle}
                                       style={{
                                          cursor: "pointer",
                                          marginLeft: "4px",
                                          color: "#236ee8"
                                       }} />
                                 </span>
                              </OverlayTrigger> */}
                </div>
                <Form.Select
                  value={""}
                  className="form-select border border-secondary"
                  onChange={(e) =>
                    handleUploadServerSIDCopy(
                      e.target.value,
                      e.target.options[e.target.selectedIndex].getAttribute(
                        "data-configue"
                      ) ?? ""
                    )
                  }
                >
                  <option value="">
                    {t("MultipleApplicationServer.option")}
                  </option>{" "}
                  {t("MultipleApplicationServer.empty")}
                  {containerdata?.getContainerReports.map((report: any) => (
                    <option
                      key={report.id}
                      value={report.id}
                      data-configue={report.sizingReportConfigId}
                    >
                      {report.sid}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col xs={12} md={6} className="mb-2">
              <Button
                variant="outline-secondary"
                type="button"
                className="mx-1"
                onClick={handleCopyappServer}
              >
                {t("MultipleApplicationServer.button")}
              </Button>
            </Col>
          </Row>
        </Container>
      </Form>
      {/* <ManualInputModal
        title={""}
        handleDelete={() => {
          // Implement your delete logic here
        }}
        showModal={showManualInputModal}
        closeModal={handleCloseModal}
        loading={false}
        savemodal={(id) => handleCreateNew(id)}
        ContainerId={ContainerId}
      /> */}
    </>
  );
};

export default MultipleApplicationServer;
