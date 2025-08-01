import { useMutation } from '@apollo/client';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import { CustomButton } from 'components';
import { UPLOAD_SIZING_MUTATION } from 'graphql/mutations';
import { useNavigation, useTranslate } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';


const Content = () => {
  const t = useTranslate();
  return (
    <>
      <Row className="justify-content-center row">
       
         <div>
                        <div className='cloud-way'>
                            <div className='justify-Cont directionn'>

                                <h3 className='cloud-way-text'>
                                {t('pages.home.cloudway')}
                                </h3>
                                <div>
                                <h3 className='cloud-way-text fw-bold'>
                                {t('pages.home.edge')}
                                </h3>
                                </div>

                            </div>
                             
                        </div>

                    </div>
      </Row>
    </>
  );
};

export default Content;
