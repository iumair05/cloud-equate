import { SizingReportUpload } from 'components/ui-elements';
import { Modal } from 'react-bootstrap';
import { useTranslate } from 'hooks';
interface SizingReportUploadModalProps {
  showModal: boolean;
  closeModal: () => void;
}

export default function SizingReportUploadModal({ showModal, closeModal }: SizingReportUploadModalProps) {
  const t = useTranslate()
  if(!showModal){
    return <></>
  }
  return (
    <>
      <Modal show={showModal} onHide={closeModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{t("SizingReportUploadModal.create-new")}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <SizingReportUpload />
        </Modal.Body>
      </Modal>
    </>
  );
}
