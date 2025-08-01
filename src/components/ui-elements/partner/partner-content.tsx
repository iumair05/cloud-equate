import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import Aws from 'assets/images/aws.png';
import Azure from 'assets/images/azure.png';
import Gcp from 'assets/images/gcp.png'
import { useNavigation, useTranslate } from 'hooks';


const Partner = () => {
  const t = useTranslate();

  return (
    <>
      {/* <Row className="justify-content-center row">
        <div className='justify-Cont directionn text_color '>
          <h3 className='fw-bold'>{t('pages.home.partner')}</h3>
          <p className='content-para'>{t("pages.home.sizeReportContenttext")}</p>
        </div>
      </Row> */}
     <Container className='py-5' style={{marginTop:'2%'}}>
     <Row className='d-flex justify-content-center'>
     <Col xs={12} className='text-center mb-4 content_section'>
          <h2>{t('pages.home.ourPartner')}</h2>
          <div><h2>{t('pages.home.platformvendors')}</h2></div>
        </Col>
      </Row>
      <Row className='justify-content-center'>
        <Col md='auto' className='text-center mb-4 ' >
          <img src={Aws} alt='AWS' className='img-fluid equal-height-image' />
        </Col>
        <Col md='auto' className='text-center mb-4 ml-3 margin--le'>
          <img src={Azure} alt='Azure' className='img-fluid equal-height-image-azure' />
        </Col>
        <Col md='auto' className='text-center mb-4 ml-3 margin--le' >
          <img src={Gcp} alt='GCP' className='img-fluid equal-height-image-gcp' />
        </Col>
      </Row>
    </Container>

    </>
  );
};

export default Partner;
