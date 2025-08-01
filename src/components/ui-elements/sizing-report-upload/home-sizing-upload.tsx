import { useMutation } from '@apollo/client';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import React, { useState } from 'react';
import { CustomButton } from 'components';
import { UPLOAD_SIZING_MUTATION } from 'graphql/mutations';
import { useNavigation, useTranslate } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';
// import Configure from './configure';

type FormData = {
  file: File[];
};

const HomeSizingReportUpload = () => {
  const t = useTranslate();
  const goto = useNavigation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
  if (files && files.length > 0) {
    const file = files[0];
    setSelectedFile(file);
  } else {
    setSelectedFile(null); 
  }
  };
  const [uploadSizingMutation, { loading }] = useMutation(UPLOAD_SIZING_MUTATION, {
    onCompleted: async ({ uploadSizing: { id } }) => {
      UserHelper.storeSizingReportId(id);

      // Show message
      toast.success(t('pages.home.message.success.fileUpload'));

      // Navigate to register page
      goto(APP_ROUTES.REGISTER);
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const onSubmit = handleSubmit(async () => {
    if(selectedFile)
    {
    const file = selectedFile;
    // API Call
    uploadSizingMutation({ variables: { input: { file: file } } });
    }
  });
  
  const handleFileButtonClick = () => {
    const fileInput = document.getElementById('fileInput');

  if (fileInput) {
    fileInput.click();
  }
  };
  return (
    <>
      <Row className="justify-content-center row" style={{position:'relative'}}>
      <div className='choose-file-background'></div>
        <div className='Input-Box' style={{position:'absolute'}}>
          <Form onSubmit={onSubmit}>
            <div style={{ width: '100%', marginTop: '40px' }}>
              <Row >
                <Col xs={24} md={12} className="mb-2">
                  <Form.Control
                    type="file"
                    id="fileInput"
                    accept=".txt,text/plain"
                    aria-label="file-upload"
                    onChange={handleFileChange}
                    isInvalid={!!errors.file}
                    // {...register('file', { required: true })}
style={{display:'none'}}
                  />
             
<Row>
  <div 
    className='mar-le'
    style={{
      // boxShadow: '0px 4px 4px 0px rgba(0, 0, 0, 0.25)',
      display: 'flex',
      flexDirection: 'row',
      marginRight: '-30px',
      borderRadius: '5px',
    }}
  >
    <Col xs={8} md={8} >
      <div
        style={{
          border: '1px solid #505050',
          height: '55px',
          color: '#8E8B8B',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          borderRadius: '5px',
          borderRightWidth:'0px'
        }}
        className='widthapply'
      >
        <span style={{ marginLeft: '10px' }}>{selectedFile ? selectedFile.name : 'Choose file to upload'}</span>
      </div>
    </Col>
    <Col xs={4} md={4}>
      <div style={{marginRight:'-9px'}}>
      <button
        className="mx-1 justify-content-end button-color choose-file button-content"
        style={{
          borderRadius: '5px',
          height: '55px',
          borderTopLeftRadius: '0px',
          borderBottomLeftRadius: '0px',
          borderLeftWidth: '0px',
          fontWeight:"600"
        }}
        type="button"
        onClick={handleFileButtonClick}
      >
      <span > Choose File</span> 
      </button>
      </div>
    </Col>
  </div>
</Row>

                </Col>
              </Row>
              <Row >
                <Col xs={24} md={12} className="mb-2">
                {selectedFile? <div className='justify-Cont ' >
                    <CustomButton  className="mx-1 button-color button-upload button-content" type="submit" isLoading={loading}>
                      {t('common.button.upload')}
                    </CustomButton>
                  </div>:null}
                  
                  <div className='justify-Cont text--color '>OR</div>
                  <div className='justify-Cont ' >

                    <div style={{ marginTop: '10px',marginBottom:'8px' }}>
                      <Link to={APP_ROUTES.MANUAL_INPUT}>
                        <Button className='button-color button-pa button-content ' type="button">
                          {t('pages.home.button.continueWithoutSizing')}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </Form>
        </div>
      </Row>
      {/* <Configure /> */}
    </>
  );
};

export default HomeSizingReportUpload;
