import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import Aws from 'assets/images/aws.png';
import Azure from 'assets/images/azure.png';
import Gcp from 'assets/images/gcp.png'
import { useNavigation, useTranslate } from 'hooks';


const VerifiedContent = () => {
  const t = useTranslate();

  return (
    <>
      <Row className="justify-content-center row">
        <div className='justify-Cont directionn text_color TopStyling'>
          <h3 className='fw-bold content-par'>{t('pages.home.partner')}</h3>
          <p className='content-para'>{t("pages.home.partnerdescription")}</p>
        </div>
      </Row>
  

    </>
  );
};

export default VerifiedContent;
