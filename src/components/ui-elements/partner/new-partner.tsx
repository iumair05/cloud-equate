import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import Aws from 'assets/images/aws.png';
import Azure from 'assets/images/azure.png';
import Gcp from 'assets/images/gcp.png'
import { useNavigation, useTranslate } from 'hooks';


const Partner = () => {
  const t = useTranslate();

  return (
    <>
     <Container className='py-5' style={{marginTop:'2%'}}>
     <Row className='d-flex justify-content-center'>
     <Col xs={12} className='text-center mb-4 '>
          <h2 className='partner-available' >{t('pages.home.Available')}</h2>
        </Col>
      </Row>
      <Row className='justify-content-center'>
        <Col md='auto' className='text-center mb-4 ' >
          <img src={Aws} alt='AWS' className='img-fluid equal-height-image' />
        </Col>
     
      </Row>
      <Row className='d-flex justify-content-center'>
     <Col xs={12} className='text-center mb-4 '>
          <h2 className='partner-available' >{t('pages.home.ComingSoon')}</h2>
        </Col>
      </Row>
      <Row className='justify-content-center' >
        <div className='commingSoon' style={{border:'1px solid #0D61BB',borderRadius:'16px',marginTop:'2%'}}>
        <Row className='justify-content-center' style={{marginTop:'18px'}}>
      <Col md='auto' className='text-center mb-4 ml-3'>
          <img src={Azure} alt='Azure' className='img-fluid equal-height-image-azure1' />
        </Col>
        <Col md='auto' className='text-center mb-4 ml-3 margin--left' >
          <img src={Gcp} alt='GCP' className='img-fluid equal-height-image-gcp1' />
        </Col>
        </Row>
        </div>
       
      </Row>
      
    </Container>

    </>
  );
};

export default Partner;
