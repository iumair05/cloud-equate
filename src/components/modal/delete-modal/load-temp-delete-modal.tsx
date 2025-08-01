import { Modal, Button } from 'react-bootstrap';
import CustomButton from '../../ui-elements/custom-button';
import { useTranslate } from 'hooks';

interface DeleteModalProps {
  title: string;
  handleDeleteLoadTemp: () => void;
  showModal: boolean;
  closeModal: () => void;
  loading: boolean;
}

export default function LoadTempDeleteModal({ title, handleDeleteLoadTemp, showModal, closeModal, loading }: DeleteModalProps) {
  const t = useTranslate()
  if (!showModal) {
    return <></>
  }

  return (
    <>
      <Modal show={showModal} onHide={closeModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {t("LoadTempDeleteModal.delete")} {title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{t("LoadTempDeleteModal.para")}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={closeModal}>
          {t("delete-modals.no")}
          </Button>
          <CustomButton
            isLoading={loading}
            variant="outline-primary"
            onClick={handleDeleteLoadTemp}
          >
            {t("LoadTempDeleteModal.continue")}
          </CustomButton>
        </Modal.Footer>
      </Modal>
    </>
  );
}
