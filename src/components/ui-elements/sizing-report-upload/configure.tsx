
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { CustomButton } from 'components';
import { UPLOAD_SIZING_MUTATION } from 'graphql/mutations';
import { useNavigation, useTranslate } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';
import Group from 'assets/images/amazon.png';
import cloud from 'assets/images/cloud.png';
import Azure from 'assets/images/microsoft.png';
// import amazon from 'assert/images/amazon.png'

const Configure = () => {
    const t = useTranslate();
  return (
    <div style={{background:'#F7F7F7'}}>
    <Container>
     <div className=' vendor-image-wrapper'>
     <img className='google-cloud' src={cloud}/>
     <img className='microsoft-azure' src={Azure}/>
        <img className='amazon' src={Group}/>
        
        
          {/* <h3 className='fw-bold content-par' >{t("pages.home.sizeReportContent")}</h3>
          <p className='content-para-config'>{t("pages.home.sizeReportContenttext")}</p> */}
        </div>
    {/* <div className='main_wrapper_flex_chex'> */}
     {/* <div className='inner_section_wrapper_ride reverse_ride_flex'>
                        <div className='content_wrapper_ride'>
                            <div className='reverse_content'>
                                <div >
                                    <div className='Digital_record_content'>
                                <h2  className='content_section_head'>
                                  {t('pages.home.configure')}
                                </h2>
                                <p className='content_section_desc'>
                                    {t('pages.home.configdescrition')}
                                </p>
                                    </div>
                                </div>
                                <div className='btn_landing_wrapper'>
                                <a href="" className='landing_button'>
                                    Read More
                                </a>
                            </div>
                            </div>

                        </div>

                        <div className='Image_wrapper_ride'>
                            <img src={Group} alt=""/>

                        </div>
                    </div> */}
    </Container>
    </div>
    
  );
};

export default Configure;
